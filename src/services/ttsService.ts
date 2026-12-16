import type { DevotionalSession } from '../types/devotional';

export type PanamaVoiceChoice = 'roberto' | 'margarita';

export type AudioPlaybackState = 'idle' | 'loading' | 'playing' | 'paused';

export type AudioEngineSource = 'neural' | 'device' | null;

const VOICE_STORAGE_KEY = 'casa_voice_choice';

export function getSavedVoiceChoice(): PanamaVoiceChoice {
  try {
    return localStorage.getItem(VOICE_STORAGE_KEY) === 'margarita'
      ? 'margarita'
      : 'roberto';
  } catch {
    return 'roberto';
  }
}

export function saveVoiceChoice(choice: PanamaVoiceChoice): void {
  try {
    localStorage.setItem(VOICE_STORAGE_KEY, choice);
  } catch {
    // Ignore storage errors
  }
}

export function buildSpokenSegments(session: DevotionalSession): string[] {
  const segments: string[] = [
    `${session.title}.`,
    `Pausa y oración. ${session.minute1_prayer}`,
    `Lectura bíblica, ${session.minutes2_3_scripture.reference}. ${session.minutes2_3_scripture.text}`,
    `Una sola idea central. ${session.minutes2_3_scripture.coreIdea}`,
    `Reflexión. ${session.minute4_reflection}`,
    `Acción de hoy. ${session.minute5_action.task} ${session.minute5_action.socialJusticeAngle}`,
  ];

  if (session.deepening?.intercessionGuide) {
    segments.push(`Oración por tu prójimo. ${session.deepening.intercessionGuide}`);
  }

  return segments;
}

/**
 * Selects the most natural Spanish voice available on the user's device,
 * prioritizing Panamanian Spanish (es-PA) and Natural/Neural/Google Latin American voices.
 */
function pickBestDeviceVoice(
  voices: SpeechSynthesisVoice[],
  choice: PanamaVoiceChoice
): SpeechSynthesisVoice | null {
  const spanishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('es'));
  if (spanishVoices.length === 0) return null;

  const scoreVoice = (v: SpeechSynthesisVoice): number => {
    const lang = v.lang.toLowerCase();
    const name = v.name.toLowerCase();
    let score = 0;

    // Locale preference: Panama first, then Latin America
    if (lang === 'es-pa') score += 120;
    else if (lang === 'es-419' || lang === 'es-co' || lang === 'es-cr') score += 70;
    else if (lang === 'es-mx' || lang === 'es-us' || lang === 'es-ve') score += 55;
    else if (lang.startsWith('es-')) score += 30;

    // Quality preference: Neural / Natural / Online / Google voices sound far less robotic
    if (name.includes('natural') || name.includes('neural')) score += 90;
    if (name.includes('online')) score += 35;
    if (name.includes('google')) score += 45;
    if (name.includes('microsoft')) score += 25;
    if (name.includes('enhanced') || name.includes('premium') || name.includes('siri')) {
      score += 50;
    }

    // Gender/name hint matching Roberto (male) or Margarita (female)
    if (choice === 'roberto') {
      if (
        name.includes('roberto') ||
        name.includes('jorge') ||
        name.includes('diego') ||
        name.includes('gonzalo') ||
        name.includes('alonso') ||
        name.includes('male')
      ) {
        score += 20;
      }
    } else if (
      name.includes('margarita') ||
      name.includes('salome') ||
      name.includes('dalia') ||
      name.includes('paloma') ||
      name.includes('paulina') ||
      name.includes('female')
    ) {
      score += 20;
    }

    return score;
  };

  return [...spanishVoices].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] ?? null;
}

const audioBlobUrlCache = new Map<string, string>();

export async function fetchNeuralAudioUrl(
  session: DevotionalSession,
  voice: PanamaVoiceChoice
): Promise<string | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;

  const cacheKey = `${session.date}__${session.focus}__${session.duration ?? 5}__${session.title}__${voice}`;
  const cached = audioBlobUrlCache.get(cacheKey);
  if (cached) return cached;

  try {
    const segments = buildSpokenSegments(session);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 16000);

    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ segments, voice }),
      signal: controller.signal,
    });

    window.clearTimeout(timeout);

    if (!response.ok) return null;
    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('audio')) return null;

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    audioBlobUrlCache.set(cacheKey, url);
    return url;
  } catch {
    return null;
  }
}

export function speakWithDeviceVoices(
  session: DevotionalSession,
  voiceChoice: PanamaVoiceChoice,
  callbacks: {
    onStart: () => void;
    onEnd: () => void;
    onError: () => void;
  }
): () => void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    callbacks.onError();
    return () => {};
  }

  window.speechSynthesis.cancel();
  const segments = buildSpokenSegments(session);
  let cancelled = false;
  let currentIndex = 0;

  const speakNext = () => {
    if (cancelled) return;
    if (currentIndex >= segments.length) {
      callbacks.onEnd();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(segments[currentIndex]);
    const voices = window.speechSynthesis.getVoices();
    const selected = pickBestDeviceVoice(voices, voiceChoice);

    if (selected) {
      utterance.voice = selected;
      utterance.lang = selected.lang;
    } else {
      utterance.lang = 'es-PA';
    }

    // Calmer, warmer devotional pacing
    utterance.rate = 0.94;
    utterance.pitch = 0.98;

    utterance.onend = () => {
      if (cancelled) return;
      currentIndex += 1;
      window.setTimeout(speakNext, 350);
    };

    utterance.onerror = () => {
      if (!cancelled) callbacks.onError();
    };

    window.speechSynthesis.speak(utterance);
  };

  callbacks.onStart();

  // Some browsers populate getVoices() asynchronously
  if (window.speechSynthesis.getVoices().length === 0) {
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.onvoiceschanged = null;
      speakNext();
    };
    window.setTimeout(() => {
      if (!cancelled && currentIndex === 0 && !window.speechSynthesis.speaking) {
        speakNext();
      }
    }, 250);
  } else {
    speakNext();
  }

  return () => {
    cancelled = true;
    window.speechSynthesis.cancel();
  };
}
