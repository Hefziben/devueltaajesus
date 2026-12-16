import { getFallbackDevotional } from '../data/fallbackDevotionals';
import { getReadingPlanEntry } from '../data/readingPlan';
import type {
  DevotionalSession,
  FocusOption,
  SessionDuration,
  SessionSource,
} from '../types/devotional';
import { buildUserPrompt, SYSTEM_PROMPT } from './promptBuilder';

const GROQ_MODELS = [
  'openai/gpt-oss-120b',
  'qwen/qwen3.8-27b',
  'openai/gpt-oss-20b',
  'llama-3.3-70b-versatile',
];
const CEREBRAS_MODELS = ['gpt-oss-120b', 'qwen-3.8-27b'];
const GEMINI_MODEL = 'gemini-2.5-flash';

export interface GenerateResult {
  session: DevotionalSession;
  source: SessionSource;
}

interface RequestParams {
  dayNumber: number;
  date: string;
  focus: FocusOption;
  duration: SessionDuration;
  variationSeed?: string;
  recentReferences?: string[];
  recentTitles?: string[];
  allowAlternatePassage?: boolean;
}

function extractJsonObject(raw: string): string {
  const trimmed = raw.trim();
  const unfenced = trimmed.startsWith('```')
    ? trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()
    : trimmed;
  const start = unfenced.indexOf('{');
  const end = unfenced.lastIndexOf('}');
  if (start !== -1 && end > start) {
    return unfenced.slice(start, end + 1);
  }
  return unfenced;
}

function normalizeDevotionalSession(
  data: unknown,
  params: RequestParams
): DevotionalSession | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  const scripture = d.minutes2_3_scripture as Record<string, unknown> | undefined;
  const action = d.minute5_action as Record<string, unknown> | undefined;

  if (
    typeof d.title !== 'string' ||
    !d.title.trim() ||
    typeof d.minute1_prayer !== 'string' ||
    !d.minute1_prayer.trim() ||
    !scripture ||
    typeof scripture.reference !== 'string' ||
    typeof scripture.text !== 'string' ||
    typeof scripture.coreIdea !== 'string' ||
    typeof d.minute4_reflection !== 'string' ||
    !d.minute4_reflection.trim() ||
    !action ||
    typeof action.task !== 'string' ||
    typeof action.socialJusticeAngle !== 'string'
  ) {
    return null;
  }

  return {
    ...(d as unknown as DevotionalSession),
    dayNumber: params.dayNumber,
    date: params.date,
    focus: params.focus,
    duration: params.duration,
    youtubeSearchQuery:
      typeof d.youtubeSearchQuery === 'string' && d.youtubeSearchQuery.trim()
        ? d.youtubeSearchQuery.trim()
        : `${scripture.reference} devocional cristiano`,
  };
}

async function fetchFromEdgeFunction(
  params: RequestParams
): Promise<DevotionalSession | null> {
  try {
    const planEntry = getReadingPlanEntry(params.dayNumber);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 18000);

    const response = await fetch('/api/daily-devotional', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...params, planEntry }),
      signal: controller.signal,
    });

    window.clearTimeout(timeout);

    if (!response.ok) {
      console.warn(`[Casa AI] /api/daily-devotional responded ${response.status}`);
      return null;
    }

    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) return null;

    const data: unknown = await response.json();
    return normalizeDevotionalSession(data, params);
  } catch (err) {
    console.warn('[Casa AI] Edge function unreachable, trying direct client fallback', err);
    return null;
  }
}

async function fetchFromOpenAICompatibleClient(
  endpoint: string,
  models: string[],
  apiKey: string | undefined,
  params: RequestParams
): Promise<DevotionalSession | null> {
  if (!apiKey || apiKey.trim().length === 0) return null;

  const planEntry = getReadingPlanEntry(params.dayNumber);
  const userPrompt = buildUserPrompt({
    dayNumber: params.dayNumber,
    date: params.date,
    focus: params.focus,
    duration: params.duration,
    planEntry,
    variationSeed: params.variationSeed,
    recentReferences: params.recentReferences,
    recentTitles: params.recentTitles,
    allowAlternatePassage: params.allowAlternatePassage,
  });

  for (const model of models) {
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 18000);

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

      if (!response.ok) continue;

      const payload = (await response.json()) as {
        choices?: Array<{
          message?: { content?: string };
        }>;
      };

      const rawText = payload.choices?.[0]?.message?.content;
      if (!rawText) continue;

      const parsed: unknown = JSON.parse(extractJsonObject(rawText));
      const normalized = normalizeDevotionalSession(parsed, params);
      if (normalized) return normalized;
    } catch {
      continue;
    }
  }
  return null;
}

async function fetchFromGeminiClient(
  params: RequestParams
): Promise<DevotionalSession | null> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  if (!apiKey || apiKey.trim().length === 0) return null;

  try {
    const planEntry = getReadingPlanEntry(params.dayNumber);
    const userPrompt = buildUserPrompt({
      dayNumber: params.dayNumber,
      date: params.date,
      focus: params.focus,
      duration: params.duration,
      planEntry,
      variationSeed: params.variationSeed,
      recentReferences: params.recentReferences,
      recentTitles: params.recentTitles,
      allowAlternatePassage: params.allowAlternatePassage,
    });

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 18000);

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

    const parsed: unknown = JSON.parse(extractJsonObject(rawText));
    return normalizeDevotionalSession(parsed, params);
  } catch {
    return null;
  }
}

/**
 * Generates today's devotional session for the chosen duration (5, 15, 30, or 60 min).
 */
export async function generateDailyDevotional(params: {
  dayNumber: number;
  date: string;
  focus: FocusOption;
  duration?: SessionDuration;
  regenerateCount?: number;
  recentReferences?: string[];
  recentTitles?: string[];
  allowAlternatePassage?: boolean;
}): Promise<GenerateResult> {
  const {
    dayNumber,
    date,
    focus,
    duration = 5,
    regenerateCount = 0,
    recentReferences,
    recentTitles,
    allowAlternatePassage,
  } = params;
  const variationSeed =
    regenerateCount > 0 ? `${date}-${focus}-${duration}-${regenerateCount}` : undefined;
  const requestParams: RequestParams = {
    dayNumber,
    date,
    focus,
    duration,
    variationSeed,
    recentReferences,
    recentTitles,
    allowAlternatePassage,
  };

  if (typeof navigator !== 'undefined' && navigator.onLine) {
    const fromEdge = await fetchFromEdgeFunction(requestParams);
    if (fromEdge) {
      return { session: fromEdge, source: 'ai' };
    }

    const fromGroq = await fetchFromOpenAICompatibleClient(
      'https://api.groq.com/openai/v1/chat/completions',
      GROQ_MODELS,
      import.meta.env.VITE_GROQ_API_KEY,
      requestParams
    );
    if (fromGroq) {
      return { session: fromGroq, source: 'ai' };
    }

    const fromCerebras = await fetchFromOpenAICompatibleClient(
      'https://api.cerebras.ai/v1/chat/completions',
      CEREBRAS_MODELS,
      import.meta.env.VITE_CEREBRAS_API_KEY,
      requestParams
    );
    if (fromCerebras) {
      return { session: fromCerebras, source: 'ai' };
    }

    const fromGemini = await fetchFromGeminiClient(requestParams);
    if (fromGemini) {
      return { session: fromGemini, source: 'ai' };
    }
  }

  return {
    session: getFallbackDevotional(dayNumber, date, focus, regenerateCount, duration),
    source: 'fallback',
  };
}
