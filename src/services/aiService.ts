import { getFallbackDevotional } from '../data/fallbackDevotionals';
import { getReadingPlanEntry } from '../data/readingPlan';
import type { DevotionalSession, FocusOption, SessionSource } from '../types/devotional';
import { buildUserPrompt, SYSTEM_PROMPT } from './promptBuilder';

const CEREBRAS_MODEL = 'llama-3.3-70b';
const GROQ_MODEL = 'llama-3.3-70b-versatile';
const GEMINI_MODEL = 'gemini-2.5-flash';

export interface GenerateResult {
  session: DevotionalSession;
  source: SessionSource;
}

function isValidDevotionalSession(data: unknown): data is DevotionalSession {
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

async function fetchFromEdgeFunction(params: {
  dayNumber: number;
  date: string;
  focus: FocusOption;
  variationSeed?: string;
}): Promise<DevotionalSession | null> {
  try {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 14000);

    const response = await fetch('/api/daily-devotional', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal: controller.signal,
    });

    window.clearTimeout(timeout);

    if (!response.ok) return null;

    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) return null;

    const data: unknown = await response.json();
    if (!isValidDevotionalSession(data)) return null;

    return {
      ...data,
      dayNumber: params.dayNumber,
      date: params.date,
      focus: params.focus,
    };
  } catch {
    return null;
  }
}

async function fetchFromOpenAICompatibleClient(
  endpoint: string,
  model: string,
  apiKey: string | undefined,
  params: {
    dayNumber: number;
    date: string;
    focus: FocusOption;
    variationSeed?: string;
  }
): Promise<DevotionalSession | null> {
  if (!apiKey || apiKey.trim().length === 0) return null;

  try {
    const planEntry = getReadingPlanEntry(params.dayNumber);
    const userPrompt = buildUserPrompt({
      dayNumber: params.dayNumber,
      date: params.date,
      focus: params.focus,
      planEntry,
      variationSeed: params.variationSeed,
    });

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 16000);

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey.trim()}`,
      },
      signal: controller.signal,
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

    window.clearTimeout(timeout);

    if (!response.ok) return null;

    const payload = (await response.json()) as {
      choices?: Array<{
        message?: { content?: string };
      }>;
    };

    const rawText = payload.choices?.[0]?.message?.content;
    if (!rawText) return null;

    const parsed: unknown = JSON.parse(stripJsonFences(rawText));
    if (!isValidDevotionalSession(parsed)) return null;

    return {
      ...parsed,
      dayNumber: params.dayNumber,
      date: params.date,
      focus: params.focus,
    };
  } catch {
    return null;
  }
}

async function fetchFromGeminiClient(params: {
  dayNumber: number;
  date: string;
  focus: FocusOption;
  variationSeed?: string;
}): Promise<DevotionalSession | null> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  if (!apiKey || apiKey.trim().length === 0) return null;

  try {
    const planEntry = getReadingPlanEntry(params.dayNumber);
    const userPrompt = buildUserPrompt({
      dayNumber: params.dayNumber,
      date: params.date,
      focus: params.focus,
      planEntry,
      variationSeed: params.variationSeed,
    });

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 16000);

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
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

    window.clearTimeout(timeout);

    if (!response.ok) return null;

    const payload = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;

    const parsed: unknown = JSON.parse(stripJsonFences(rawText));
    if (!isValidDevotionalSession(parsed)) return null;

    return {
      ...parsed,
      dayNumber: params.dayNumber,
      date: params.date,
      focus: params.focus,
    };
  } catch {
    return null;
  }
}

/**
 * Generates today's 5-minute devotional session.
 * Priority:
 * 1. Serverless Edge Function (/api/daily-devotional)
 * 2. Direct Cerebras Cloud API via VITE_CEREBRAS_API_KEY (llama-3.3-70b)
 * 3. Optional Groq / Gemini client fallback
 * 4. Instant local offline fallback (first 7 days preloaded + focus variations)
 */
export async function generateDailyDevotional(params: {
  dayNumber: number;
  date: string;
  focus: FocusOption;
  regenerateCount?: number;
}): Promise<GenerateResult> {
  const { dayNumber, date, focus, regenerateCount = 0 } = params;
  const variationSeed =
    regenerateCount > 0 ? `${date}-${focus}-${regenerateCount}` : undefined;
  const requestParams = { dayNumber, date, focus, variationSeed };

  if (typeof navigator !== 'undefined' && navigator.onLine) {
    const fromEdge = await fetchFromEdgeFunction(requestParams);
    if (fromEdge) {
      return { session: fromEdge, source: 'ai' };
    }

    const fromCerebras = await fetchFromOpenAICompatibleClient(
      'https://api.cerebras.ai/v1/chat/completions',
      CEREBRAS_MODEL,
      import.meta.env.VITE_CEREBRAS_API_KEY,
      requestParams
    );
    if (fromCerebras) {
      return { session: fromCerebras, source: 'ai' };
    }

    const fromGroq = await fetchFromOpenAICompatibleClient(
      'https://api.groq.com/openai/v1/chat/completions',
      GROQ_MODEL,
      import.meta.env.VITE_GROQ_API_KEY,
      requestParams
    );
    if (fromGroq) {
      return { session: fromGroq, source: 'ai' };
    }

    const fromGemini = await fetchFromGeminiClient(requestParams);
    if (fromGemini) {
      return { session: fromGemini, source: 'ai' };
    }
  }

  return {
    session: getFallbackDevotional(dayNumber, date, focus, regenerateCount),
    source: 'fallback',
  };
}
