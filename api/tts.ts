export const config = {
  runtime: 'edge',
};

const PANAMA_VOICES = {
  roberto: 'es-PA-RobertoNeural',
  margarita: 'es-PA-MargaritaNeural',
} as const;

type PanamaVoiceKey = keyof typeof PANAMA_VOICES;

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildSsml(segments: string[], voiceName: string): string {
  const body = segments
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => `<p>${escapeXml(s)}</p><break time="650ms"/>`)
    .join('\n');

  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="es-PA">
  <voice name="${voiceName}">
    <prosody rate="-5%" pitch="-1%">
      ${body}
    </prosody>
  </voice>
</speak>`;
}

async function synthesizeWithAzure(
  segments: string[],
  voiceKey: PanamaVoiceKey,
  apiKey: string,
  region: string
): Promise<Response | null> {
  const voiceName = PANAMA_VOICES[voiceKey];
  const ssml = buildSsml(segments, voiceName);
  const endpoint = `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': apiKey,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-96kbitrate-mono-mp3',
      'User-Agent': 'CasaDevocionalPWA',
    },
    body: ssml,
  });

  if (!response.ok) return null;

  const audioBuffer = await response.arrayBuffer();
  return new Response(audioBuffer, {
    status: 200,
    headers: {
      'Content-Type': 'audio/mpeg',
      'Cache-Control': 'public, max-age=86400',
      'X-TTS-Provider': `azure-${voiceName}`,
    },
  });
}

async function synthesizeWithElevenLabs(
  segments: string[],
  apiKey: string,
  voiceId: string
): Promise<Response | null> {
  const text = segments.map((s) => s.trim()).filter(Boolean).join('\n\n');
  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`,
    {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.55,
          similarity_boost: 0.78,
        },
      }),
    }
  );

  if (!response.ok) return null;

  const audioBuffer = await response.arrayBuffer();
  return new Response(audioBuffer, {
    status: 200,
    headers: {
      'Content-Type': 'audio/mpeg',
      'Cache-Control': 'public, max-age=86400',
      'X-TTS-Provider': 'elevenlabs',
    },
  });
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const azureKey = process.env.AZURE_SPEECH_KEY;
  const azureRegion = process.env.AZURE_SPEECH_REGION || 'eastus';
  const elevenKey = process.env.ELEVENLABS_API_KEY;
  const elevenVoice = process.env.ELEVENLABS_VOICE_ID || 'EXAVITQu4vr4xnSDxMaL';

  if (!azureKey && !elevenKey) {
    return new Response(
      JSON.stringify({
        error: 'No neural TTS API key configured (AZURE_SPEECH_KEY or ELEVENLABS_API_KEY)',
      }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  try {
    const body = (await req.json()) as {
      segments?: unknown;
      voice?: string;
    };

    const segments = Array.isArray(body.segments)
      ? body.segments
          .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
          .slice(0, 12)
      : [];

    if (segments.length === 0) {
      return new Response(JSON.stringify({ error: 'Missing text segments' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const voiceKey: PanamaVoiceKey =
      body.voice === 'margarita' ? 'margarita' : 'roberto';

    if (azureKey) {
      const azureRes = await synthesizeWithAzure(
        segments,
        voiceKey,
        azureKey,
        azureRegion
      );
      if (azureRes) return azureRes;
    }

    if (elevenKey) {
      const elevenRes = await synthesizeWithElevenLabs(segments, elevenKey, elevenVoice);
      if (elevenRes) return elevenRes;
    }

    return new Response(JSON.stringify({ error: 'TTS provider failed' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected TTS error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
