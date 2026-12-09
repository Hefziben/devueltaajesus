import { getReadingPlanEntry } from '../src/data/readingPlan';
import { buildUserPrompt, SYSTEM_PROMPT } from '../src/services/promptBuilder';
import {
  DEFAULT_DURATION,
  DEFAULT_FOCUS,
  FOCUS_OPTIONS,
  isValidDuration,
  type DevotionalSession,
  type FocusOption,
  type SessionDuration,
} from '../src/types/devotional';

export const config = {
  runtime: 'edge',
};

const CEREBRAS_MODEL = 'gpt-oss-120b';
const GROQ_MODEL = 'openai/gpt-oss-120b';
const GEMINI_MODEL = 'gemini-2.5-flash';

function isValidFocus(value: unknown): value is FocusOption {
  return typeof value === 'string' && (FOCUS_OPTIONS as readonly string[]).includes(value);
}

function isValidDevotional(data: unknown): data is DevotionalSession {
  if (!data || typeof data !== 'object') return false;
  const d = data as Record<string, unknown>;
  const scripture = d.minutes2_3_scripture as Record<string, unknown> | undefined;
  const action = d.minute5_action as Record<string, unknown> | undefined;

  return (
    typeof d.dayNumber === 'number' &&
    typeof d.date === 'string' &&
    typeof d.focus === 'string' &&
    typeof d.title === 'string' &&
    typeof d.minute1_prayer === 'string' &&
    !!scripture &&
    typeof scripture.reference === 'string' &&
    typeof scripture.text === 'string' &&
    typeof scripture.coreIdea === 'string' &&
    typeof d.minute4_reflection === 'string' &&
    !!action &&
    typeof action.task === 'string' &&
    typeof action.socialJusticeAngle === 'string' &&
    typeof d.youtubeSearchQuery === 'string'
  );
}

function stripJsonFences(text: string): string {
  const trimmed = text.trim();
  if (trimmed.startsWith('```')) {
    return trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  return trimmed;
}

async function generateWithOpenAICompatible(
  endpoint: string,
  model: string,
  apiKey: string,
  userPrompt: string
): Promise<string | null> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.75,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!response.ok) return null;

  const payload = (await response.json()) as {
    choices?: Array<{
      message?: { content?: string };
    }>;
  };

  return payload.choices?.[0]?.message?.content?.trim() ?? null;
}

async function generateWithGemini(
  apiKey: string,
  userPrompt: string
): Promise<string | null> {
  const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(geminiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: {
        parts: [{ text: SYSTEM_PROMPT }],
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        temperature: 0.75,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) return null;

  const payload = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  return payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? null;
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const cerebrasKey = process.env.CEREBRAS_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  if (!cerebrasKey && !groqKey && !geminiKey) {
    return new Response(
      JSON.stringify({
        error:
          'No AI API key configured (CEREBRAS_API_KEY, GROQ_API_KEY, or GEMINI_API_KEY)',
      }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  try {
    const body = (await req.json()) as {
      dayNumber?: number;
      date?: string;
      focus?: string;
      duration?: number;
      variationSeed?: string;
    };

    const dayNumber = Math.max(1, Math.min(365, Math.floor(body.dayNumber ?? 1)));
    const date =
      typeof body.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.date)
        ? body.date
        : new Date().toISOString().slice(0, 10);
    const focus: FocusOption = isValidFocus(body.focus) ? body.focus : DEFAULT_FOCUS;
    const duration: SessionDuration = isValidDuration(body.duration)
      ? body.duration
      : DEFAULT_DURATION;
    const planEntry = getReadingPlanEntry(dayNumber);

    const userPrompt = buildUserPrompt({
      dayNumber,
      date,
      focus,
      duration,
      planEntry,
      variationSeed: body.variationSeed,
    });

    let rawText: string | null = null;
    if (groqKey) {
      rawText = await generateWithOpenAICompatible(
        'https://api.groq.com/openai/v1/chat/completions',
        GROQ_MODEL,
        groqKey,
        userPrompt
      );
    } else if (cerebrasKey) {
      rawText = await generateWithOpenAICompatible(
        'https://api.cerebras.ai/v1/chat/completions',
        CEREBRAS_MODEL,
        cerebrasKey,
        userPrompt
      );
    } else if (geminiKey) {
      rawText = await generateWithGemini(geminiKey, userPrompt);
    }

    if (!rawText) {
      return new Response(JSON.stringify({ error: 'Empty or failed AI response' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const parsed: unknown = JSON.parse(stripJsonFences(rawText));
    if (!isValidDevotional(parsed)) {
      return new Response(JSON.stringify({ error: 'Invalid devotional JSON schema' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const normalized: DevotionalSession = {
      ...parsed,
      dayNumber,
      date,
      focus,
      duration,
    };

    return new Response(JSON.stringify(normalized), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
