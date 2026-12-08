import { getReadingPlanEntry } from '../src/data/readingPlan';
import { buildUserPrompt, SYSTEM_PROMPT } from '../src/services/promptBuilder';
import {
  DEFAULT_FOCUS,
  FOCUS_OPTIONS,
  type DevotionalSession,
  type FocusOption,
} from '../src/types/devotional';

export const config = {
  runtime: 'edge',
};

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

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'GEMINI_API_KEY not configured' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = (await req.json()) as {
      dayNumber?: number;
      date?: string;
      focus?: string;
      variationSeed?: string;
    };

    const dayNumber = Math.max(1, Math.min(365, Math.floor(body.dayNumber ?? 1)));
    const date =
      typeof body.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.date)
        ? body.date
        : new Date().toISOString().slice(0, 10);
    const focus: FocusOption = isValidFocus(body.focus) ? body.focus : DEFAULT_FOCUS;
    const planEntry = getReadingPlanEntry(dayNumber);

    const userPrompt = buildUserPrompt({
      dayNumber,
      date,
      focus,
      planEntry,
      variationSeed: body.variationSeed,
    });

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

    if (!response.ok) {
      return new Response(
        JSON.stringify({ error: `Gemini API error (${response.status})` }),
        {
          status: 502,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    const payload = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!rawText) {
      return new Response(JSON.stringify({ error: 'Empty AI response' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const parsed: unknown = JSON.parse(rawText);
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
