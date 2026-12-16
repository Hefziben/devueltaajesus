export const config = {
  runtime: 'edge',
};

const GROQ_MODELS = [
  'openai/gpt-oss-120b',
  'qwen/qwen3.8-27b',
  'openai/gpt-oss-20b',
  'llama-3.3-70b-versatile',
];
const CEREBRAS_MODELS = ['gpt-oss-120b', 'qwen-3.8-27b'];
const GEMINI_MODEL = 'gemini-2.5-flash';

const FOCUS_OPTIONS = [
  'Gracia y regreso',
  'Dirección y enfoque',
  'Fuerzas en medio del cansancio',
  'Servir y justicia social',
] as const;

type FocusOption = (typeof FOCUS_OPTIONS)[number];
type SessionDuration = 5 | 15 | 30 | 60;

interface PlanEntry {
  reference: string;
  section: string;
  theme: string;
}

const CORE_PASSAGES: PlanEntry[] = [
  { reference: 'Lucas 15:20-24', section: 'Evangelios', theme: 'El abrazo del Padre antes de cualquier explicación' },
  { reference: 'Salmo 23:1-6', section: 'Salmos', theme: 'Descanso, dirección y compañía en medio del valle' },
  { reference: 'Santiago 2:14-17', section: 'Santiago', theme: 'La fe viva que se traduce en compasión concreta' },
  { reference: 'Mateo 11:28-30', section: 'Evangelios', theme: 'Cambiar la carga pesada por el yugo ligero de Jesús' },
  { reference: 'Proverbios 3:5-6', section: 'Proverbios', theme: 'Confiar con todo el corazón cuando el camino no está claro' },
  { reference: 'Romanos 8:1-2, 38-39', section: 'Cartas', theme: 'Cero condenación y un amor del que nada nos separa' },
  { reference: 'Juan 15:4-9', section: 'Evangelios', theme: 'Permanecer en Jesús para dar fruto que beneficie a otros' },
  { reference: 'Salmo 139:1-6', section: 'Salmos', theme: 'Totalmente conocidos y aun así completamente amados' },
  { reference: 'Efesios 2:8-10', section: 'Cartas', theme: 'Salvados por gracia, creados para buenas obras reales' },
  { reference: 'Marcos 10:42-45', section: 'Evangelios', theme: 'La grandeza invertida: liderar sirviendo' },
  { reference: 'Proverbios 4:23-27', section: 'Proverbios', theme: 'Cuidar el corazón porque de él brota la vida' },
  { reference: 'Santiago 1:19-22', section: 'Santiago', theme: 'Prontos para escuchar, lentos para hablar, hacedores de la palabra' },
  { reference: 'Salmo 51:10-12', section: 'Salmos', theme: 'Pedir un corazón nuevo y el gozo de volver a empezar' },
  { reference: 'Filipenses 4:4-7', section: 'Cartas', theme: 'La paz que guarda la mente en medio de la ansiedad' },
  { reference: 'Lucas 10:30-37', section: 'Evangelios', theme: 'Detenerse por el herido en el camino cotidiano' },
  { reference: 'Proverbios 31:8-9', section: 'Proverbios', theme: 'Abrir la boca por los que no tienen voz' },
  { reference: '1 Juan 3:16-18', section: 'Cartas', theme: 'No amar solo de palabra, sino con hechos y verdad' },
  { reference: 'Salmo 34:17-19', section: 'Salmos', theme: 'Dios cerca de los quebrantados de corazón' },
  { reference: 'Santiago 1:26-27', section: 'Santiago', theme: 'La religión pura que cuida al vulnerable' },
  { reference: 'Mateo 5:13-16', section: 'Evangelios', theme: 'Ser sal y luz sin arrogancia en tu entorno diario' },
  { reference: 'Colosenses 3:12-15', section: 'Cartas', theme: 'Vestirse de compasión, bondad, humildad y paciencia' },
  { reference: 'Salmo 46:1-3, 10', section: 'Salmos', theme: 'Quedarse quietos y recordar quién sostiene el mundo' },
  { reference: 'Juan 21:15-17', section: 'Evangelios', theme: 'Restauración después del fallo: apacienta mis ovejas' },
  { reference: 'Proverbios 11:24-25', section: 'Proverbios', theme: 'El alma generosa será prosperada y refrescada' },
  { reference: 'Gálatas 6:2, 9-10', section: 'Cartas', theme: 'Llevar las cargas unos de otros sin cansarse de hacer el bien' },
  { reference: 'Santiago 3:17-18', section: 'Santiago', theme: 'La sabiduría de lo alto siembra paz y justicia' },
  { reference: 'Salmo 103:8-14', section: 'Salmos', theme: 'Un Padre que recuerda nuestra fragilidad con ternura' },
  { reference: 'Mateo 6:25-34', section: 'Evangelios', theme: 'Buscar primero el Reino y soltar el afán de mañana' },
  { reference: 'Romanos 12:9-16', section: 'Cartas', theme: 'Amor sincero, hospitalidad y empatía radical' },
  { reference: 'Proverbios 15:1-4', section: 'Proverbios', theme: 'La respuesta amable que desarma el conflicto' },
  { reference: 'Salmo 16:7-11', section: 'Salmos', theme: 'Plenitud de alegría en la presencia de Dios' },
  { reference: 'Juan 8:3-11', section: 'Evangelios', theme: 'Ni yo te condeno: gracia que transforma la dirección' },
  { reference: 'Santiago 2:1-5', section: 'Santiago', theme: 'Fe sin favoritismos ni acepción de personas' },
  { reference: '2 Corintios 12:9-10', section: 'Cartas', theme: 'La gracia que basta cuando se acaban nuestras fuerzas' },
  { reference: 'Proverbios 16:3, 9', section: 'Proverbios', theme: 'Poner los planes en manos de Dios paso a paso' },
  { reference: 'Lucas 4:18-19', section: 'Evangelios', theme: 'Buenas nuevas para los pobres y libertad para los oprimidos' },
  { reference: 'Salmo 121:1-8', section: 'Salmos', theme: 'Alzar los ojos hacia quien guarda tu entrada y tu salida' },
  { reference: '1 Pedro 4:8-11', section: 'Cartas', theme: 'Usar los dones cotidianos como buenos administradores de gracia' },
  { reference: 'Santiago 4:6-10', section: 'Santiago', theme: 'Acercarse con humildad a un Dios que da mayor gracia' },
  { reference: 'Proverbios 19:17', section: 'Proverbios', theme: 'Servir al necesitado como acto directo hacia Dios' },
  { reference: 'Mateo 25:35-40', section: 'Evangelios', theme: 'Encontrar a Jesús en el hambriento, el forastero y el olvidado' },
  { reference: 'Hebreos 4:14-16', section: 'Cartas', theme: 'Acercarse confiadamente al trono de la gracia' },
  { reference: 'Salmo 90:12, 14', section: 'Salmos', theme: 'Contar bien nuestros días y saciarnos de su misericordia cada mañana' },
  { reference: 'Juan 13:12-17', section: 'Evangelios', theme: 'Lavar los pies: el ejemplo práctico de Jesús' },
  { reference: 'Proverbios 27:17', section: 'Proverbios', theme: 'Caminar con otros para afilar el carácter con amor' },
  { reference: 'Santiago 5:13-16', section: 'Santiago', theme: 'Oración honesta y confesión que trae sanidad en comunidad' },
  { reference: 'Efesios 4:29-32', section: 'Cartas', theme: 'Palabras que edifican y perdón que imita a Cristo' },
  { reference: 'Salmo 37:3-7', section: 'Salmos', theme: 'Confiar, hacer el bien y deleitarse en el Señor' },
  { reference: 'Lucas 19:1-10', section: 'Evangelios', theme: 'Zaqueo: cuando la gracia de Jesús reordena la generosidad y la justicia' },
];

const SYSTEM_PROMPT = `Eres el guía editorial y pastoral de "Casa (5 Minutos)", una devocional diaria minimalista de 365 días para alguien que está regresando a Jesús (enfoque hijo pródigo).

REGLAS ESTRICTAS DE CONTENIDO Y ESTILO:
1. Responde ÚNICAMENTE con un objeto JSON válido, sin markdown, sin bloques \`\`\`json, sin texto antes ni después.
2. Español claro, contemporáneo, cálido y honesto. Cero lenguaje religioso acartonado, cero culpa paralizante, cero clichés motivacionales vacíos.
3. Estructura base en 4 bloques:
   - minute1_prayer: Oración honesta, directa y breve (2 a 3 oraciones) de alguien que vuelve a casa buscando dirección y gracia.
   - minutes2_3_scripture:
     - reference: Cita bíblica exacta del pasaje.
     - text: Texto completo del pasaje en español claro y fiel al sentido bíblico.
     - coreIdea: Una sola frase clara y memorable que resume la verdad central del pasaje.
   - minute4_reflection: Reflexión pastoral y teológica (120 a 160 palabras en modo 5 min; hasta 240 palabras si el usuario expande a 30 o 60 min) que integre orgánicamente:
     (a) Gracia y cercanía pastoral (estilo Dante Gebel: el abrazo del Padre al hijo que vuelve, sin culpa paralizante).
     (b) Profundidad y propósito centrado en Dios (estilo John Piper: encontrar gozo y sentido profundo en conocer a Jesús).
     (c) Fe encarnada y justicia social (enfoque Hillsong UNITED / Santiago 2: la fe sin obras está muerta; amar a Dios implica ver y servir al prójimo).
   - minute5_action:
     - task: UNA única acción concreta, tangible, medible y realizable hoy mismo en el entorno real del usuario (familia, trabajo, comunidad, generosidad, escucha activa o defensa de alguien vulnerable).
     - socialJusticeAngle: Una sola frase explicando por qué esta pequeña obra hace visible la fe en el mundo real.
   - youtubeSearchQuery: Consulta breve y natural para buscar en YouTube una prédica o enseñanza relevante (Dante Gebel, John Piper, Tim Keller o Hillsong UNITED) acorde al tema del día.

ESQUEMA JSON OBLIGATORIO:
{
  "dayNumber": 1,
  "date": "YYYY-MM-DD",
  "focus": "Gracia y regreso",
  "duration": 5,
  "title": "Título breve y directo de 4 a 6 palabras",
  "minute1_prayer": "...",
  "minutes2_3_scripture": {
    "reference": "...",
    "text": "...",
    "coreIdea": "..."
  },
  "minute4_reflection": "...",
  "minute5_action": {
    "task": "...",
    "socialJusticeAngle": "..."
  },
  "youtubeSearchQuery": "..."
}`;

function buildDurationInstructions(duration: SessionDuration): string {
  if (duration === 5) {
    return '- Duración elegida: 5 minutos (dosis esencial). Mantén minute4_reflection entre 120 y 160 palabras y omite la clave "deepening".';
  }
  if (duration === 15) {
    return [
      '- Duración elegida: 15 minutos (Profundizar sin prisa).',
      '- Incluye la clave "deepening" con: "quietPause" (1-2 frases), "contextInsight" (2-3 frases), "journalingPrompts" (arreglo con 2 preguntas), "intercessionGuide" (1-2 frases) y "worshipSongQuery" (búsqueda en YouTube).',
    ].join('\n');
  }
  if (duration === 30) {
    return [
      '- Duración elegida: 30 minutos (Estudio y diario). Puedes ampliar minute4_reflection a 180–220 palabras.',
      '- Incluye la clave "deepening" con: "quietPause", "contextInsight", "wordStudy" ({ "term", "language", "meaning" }), "crossReferences" (1 objeto { "reference", "connection" }), "journalingPrompts" (3 preguntas), "intercessionGuide" y "worshipSongQuery".',
    ].join('\n');
  }
  return [
    '- Duración elegida: 60 minutos (Retiro breve / Lectio Divina). Puedes ampliar minute4_reflection a 200–250 palabras.',
    '- Incluye la clave "deepening" con: "quietPause", "contextInsight", "wordStudy" ({ "term", "language", "meaning" }), "crossReferences" (2 objetos { "reference", "connection" }), "journalingPrompts" (3 preguntas profundas), "intercessionGuide" (3 frases) y "worshipSongQuery".',
  ].join('\n');
}

function isValidFocus(value: unknown): value is FocusOption {
  return typeof value === 'string' && (FOCUS_OPTIONS as readonly string[]).includes(value);
}

function isValidDuration(value: unknown): value is SessionDuration {
  return value === 5 || value === 15 || value === 30 || value === 60;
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

function normalizeDevotional(
  data: unknown,
  meta: { dayNumber: number; date: string; focus: FocusOption; duration: SessionDuration }
): Record<string, unknown> | null {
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
    ...d,
    dayNumber: meta.dayNumber,
    date: meta.date,
    focus: meta.focus,
    duration: meta.duration,
    youtubeSearchQuery:
      typeof d.youtubeSearchQuery === 'string' && d.youtubeSearchQuery.trim()
        ? d.youtubeSearchQuery.trim()
        : `${scripture.reference} devocional cristiano`,
  };
}

async function generateWithOpenAICompatible(
  endpoint: string,
  models: string[],
  apiKey: string,
  userPrompt: string
): Promise<string | null> {
  for (const model of models) {
    try {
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

      if (!response.ok) continue;

      const payload = (await response.json()) as {
        choices?: Array<{
          message?: { content?: string };
        }>;
      };

      const content = payload.choices?.[0]?.message?.content?.trim();
      if (content) return content;
    } catch {
      continue;
    }
  }
  return null;
}

async function generateWithGemini(
  apiKey: string,
  userPrompt: string
): Promise<string | null> {
  try {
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
  } catch {
    return null;
  }
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const groqKey = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;
  const cerebrasKey = process.env.CEREBRAS_API_KEY || process.env.VITE_CEREBRAS_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;

  if (!groqKey && !cerebrasKey && !geminiKey) {
    return new Response(
      JSON.stringify({
        error:
          'No AI API key configured (GROQ_API_KEY, CEREBRAS_API_KEY, or GEMINI_API_KEY)',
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
      planEntry?: PlanEntry;
      recentReferences?: string[];
      recentTitles?: string[];
      allowAlternatePassage?: boolean;
    };

    const dayNumber = Math.max(1, Math.min(365, Math.floor(body.dayNumber ?? 1)));
    const date =
      typeof body.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.date)
        ? body.date
        : new Date().toISOString().slice(0, 10);
    const focus: FocusOption = isValidFocus(body.focus) ? body.focus : 'Gracia y regreso';
    const duration: SessionDuration = isValidDuration(body.duration) ? body.duration : 5;
    const planEntry: PlanEntry =
      body.planEntry &&
      typeof body.planEntry.reference === 'string' &&
      typeof body.planEntry.theme === 'string'
        ? body.planEntry
        : CORE_PASSAGES[(dayNumber - 1) % CORE_PASSAGES.length];

    const recentReferences = Array.isArray(body.recentReferences)
      ? body.recentReferences.filter((s): s is string => typeof s === 'string').slice(0, 25)
      : [];
    const recentTitles = Array.isArray(body.recentTitles)
      ? body.recentTitles.filter((s): s is string => typeof s === 'string').slice(0, 15)
      : [];
    const allowAlternatePassage = Boolean(body.allowAlternatePassage);

    const userPrompt = [
      `Genera la sesión devocional diaria de ${duration} minutos para:`,
      `- Día del plan anual: ${dayNumber} de 365`,
      `- Fecha: ${date}`,
      `- Enfoque elegido por el usuario hoy: "${focus}"`,
      allowAlternatePassage
        ? `- El usuario pidió una dosis NUEVA y distinta hoy (semilla: ${body.variationSeed ?? date}). Elige un pasaje bíblico DIFERENTE (de Evangelios, Salmos, Proverbios, Santiago o Cartas) acorde al enfoque "${focus}" que NO esté en la lista de pasajes ya leídos.`
        : `- Pasaje del recorrido anual (${planEntry.section}): ${planEntry.reference} (tema base: ${planEntry.theme})`,
      buildDurationInstructions(duration),
      recentReferences.length > 0
        ? `- REGLA ANTI-REPETICIÓN (pasajes ya leídos recientemente, NO los repitas${allowAlternatePassage ? '' : ' ni recicles las mismas metáforas'}): ${recentReferences.join(', ')}`
        : '',
      recentTitles.length > 0
        ? `- Títulos recientes (crea un título y una acción diaria completamente distintos): ${recentTitles.join(' | ')}`
        : '',
      `Devuelve exclusivamente el objeto JSON válido cumpliendo el esquema exacto.`,
    ]
      .filter(Boolean)
      .join('\n');

    let rawText: string | null = null;

    if (!rawText && groqKey) {
      rawText = await generateWithOpenAICompatible(
        'https://api.groq.com/openai/v1/chat/completions',
        GROQ_MODELS,
        groqKey,
        userPrompt
      );
    }
    if (!rawText && cerebrasKey) {
      rawText = await generateWithOpenAICompatible(
        'https://api.cerebras.ai/v1/chat/completions',
        CEREBRAS_MODELS,
        cerebrasKey,
        userPrompt
      );
    }
    if (!rawText && geminiKey) {
      rawText = await generateWithGemini(geminiKey, userPrompt);
    }

    if (!rawText) {
      return new Response(JSON.stringify({ error: 'All configured AI providers failed' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const parsed: unknown = JSON.parse(extractJsonObject(rawText));
    const normalized = normalizeDevotional(parsed, { dayNumber, date, focus, duration });
    if (!normalized) {
      return new Response(JSON.stringify({ error: 'Invalid devotional JSON schema' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      });
    }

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
