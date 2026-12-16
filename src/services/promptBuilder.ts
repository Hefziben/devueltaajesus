import type { FocusOption, ReadingPlanEntry, SessionDuration } from '../types/devotional';

export const SYSTEM_PROMPT = `Eres el guía editorial y pastoral de "Casa (5 Minutos)", una devocional diaria minimalista de 365 días para alguien que está regresando a Jesús (enfoque hijo pródigo).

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
}

SI LA DURACIÓN ES 15, 30 O 60 MINUTOS, agrega también la clave opcional "deepening" con los complementos solicitados en el mensaje del usuario.`;

function buildDurationInstructions(duration: SessionDuration): string {
  if (duration === 5) {
    return '- Duración elegida: 5 minutos (dosis esencial). Mantén minute4_reflection entre 120 y 160 palabras y omite la clave "deepening".';
  }

  if (duration === 15) {
    return [
      '- Duración elegida: 15 minutos (Profundizar sin prisa).',
      '- Incluye la clave "deepening" con:',
      '  - "quietPause": breve invitación de 1 a 2 frases para respirar y aquietar el corazón antes de orar.',
      '  - "contextInsight": 2 a 3 frases explicando el contexto histórico o cultural del pasaje y por qué ilumina el texto hoy.',
      '  - "journalingPrompts": arreglo con exactamente 2 preguntas honestas y concretas para examen personal (sin culpa).',
      '  - "intercessionGuide": 1 a 2 frases guiando una oración breve por alguien concreto del entorno del usuario.',
      '  - "worshipSongQuery": búsqueda breve en YouTube de una canción de adoración tranquila acorde al tema (ej. Hillsong UNITED, Marcos Witt, Miel San Marcos, Elevation Worship en español).',
    ].join('\n');
  }

  if (duration === 30) {
    return [
      '- Duración elegida: 30 minutos (Estudio y diario). Puedes ampliar minute4_reflection a 180–220 palabras.',
      '- Incluye la clave "deepening" con:',
      '  - "quietPause": invitación de 2 frases para 2 minutos de silencio y gratitud antes de orar.',
      '  - "contextInsight": 3 frases sobre el trasfondo histórico-cultural del pasaje bíblico.',
      '  - "wordStudy": objeto { "term": "palabra original transliterada", "language": "Griego" o "Hebreo", "meaning": "explicación cálida y cotidiana en 2 frases" }.',
      '  - "crossReferences": arreglo con 1 objeto { "reference": "cita complementaria", "connection": "cómo dialoga con el pasaje de hoy en 1-2 frases" }.',
      '  - "journalingPrompts": arreglo con exactamente 3 preguntas abiertas para escribir en el diario personal.',
      '  - "intercessionGuide": 2 frases para interceder por familia, trabajo o personas vulnerables cercanas.',
      '  - "worshipSongQuery": búsqueda breve en YouTube de una canción de adoración acorde al tema.',
    ].join('\n');
  }

  return [
    '- Duración elegida: 60 minutos (Retiro breve / Lectio Divina). Puedes ampliar minute4_reflection a 200–250 palabras con mayor hondura pastoral y teológica.',
    '- Incluye la clave "deepening" con:',
    '  - "quietPause": guía breve de 2-3 frases para entrar en quietud, soltar prisa y escuchar a Dios.',
    '  - "contextInsight": 3-4 frases ricas sobre el contexto histórico, literario y humano del pasaje.',
    '  - "wordStudy": objeto { "term": "palabra clave transliterada", "language": "Griego" o "Hebreo", "meaning": "explicación clara y profunda en 2-3 frases" }.',
    '  - "crossReferences": arreglo con exactamente 2 objetos { "reference": "cita complementaria", "connection": "cómo profundiza la verdad de hoy en 1-2 frases" }.',
    '  - "journalingPrompts": arreglo con exactamente 3 preguntas profundas para diario y una invitación a escribir una oración propia.',
    '  - "intercessionGuide": 3 frases guiando una oración de intercesión por justicia social, familia, comunidad y personas vulnerables.',
    '  - "worshipSongQuery": búsqueda breve en YouTube de una sesión de adoración acústica o en vivo acorde al tema.',
  ].join('\n');
}

export function buildUserPrompt(params: {
  dayNumber: number;
  date: string;
  focus: FocusOption;
  duration?: SessionDuration;
  planEntry: ReadingPlanEntry;
  variationSeed?: string;
  recentReferences?: string[];
  recentTitles?: string[];
  allowAlternatePassage?: boolean;
}): string {
  const {
    dayNumber,
    date,
    focus,
    duration = 5,
    planEntry,
    variationSeed,
    recentReferences = [],
    recentTitles = [],
    allowAlternatePassage = false,
  } = params;

  const recentRefsText = recentReferences.slice(0, 25).join(', ');
  const recentTitlesText = recentTitles.slice(0, 15).join(' | ');

  return [
    `Genera la sesión devocional diaria de ${duration} minutos para:`,
    `- Día del plan anual: ${dayNumber} de 365`,
    `- Fecha: ${date}`,
    `- Enfoque elegido por el usuario hoy: "${focus}"`,
    allowAlternatePassage
      ? `- El usuario pidió una dosis NUEVA y distinta hoy (semilla: ${variationSeed ?? date}). Elige un pasaje bíblico DIFERENTE (de Evangelios, Salmos, Proverbios, Santiago o Cartas) acorde al enfoque "${focus}" que NO esté en la lista de pasajes ya leídos.`
      : `- Pasaje del recorrido anual (${planEntry.section}): ${planEntry.reference} (tema base: ${planEntry.theme})`,
    buildDurationInstructions(duration),
    recentRefsText
      ? `- REGLA ANTI-REPETICIÓN (pasajes ya leídos recientemente, NO los repitas${allowAlternatePassage ? '' : ' ni recicles las mismas metáforas'}): ${recentRefsText}`
      : '',
    recentTitlesText
      ? `- Títulos recientes (crea un título y una acción diaria completamente distintos): ${recentTitlesText}`
      : '',
    `Devuelve exclusivamente el objeto JSON válido cumpliendo el esquema exacto.`,
  ]
    .filter(Boolean)
    .join('\n');
}
