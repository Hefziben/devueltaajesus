export type FocusOption =
  | 'Gracia y regreso'
  | 'Dirección y enfoque'
  | 'Fuerzas en medio del cansancio'
  | 'Servir y justicia social';

export const FOCUS_OPTIONS: readonly FocusOption[] = [
  'Gracia y regreso',
  'Dirección y enfoque',
  'Fuerzas en medio del cansancio',
  'Servir y justicia social',
] as const;

export const DEFAULT_FOCUS: FocusOption = 'Gracia y regreso';

export type SessionDuration = 5 | 15 | 30 | 60;

export const SESSION_DURATIONS: readonly SessionDuration[] = [5, 15, 30, 60] as const;

export const DEFAULT_DURATION: SessionDuration = 5;

export interface DurationBreakdown {
  total: SessionDuration;
  prayer: number;
  scripture: number;
  reflection: number;
  action: number;
  label: string;
}

export const DURATION_BREAKDOWNS: Record<SessionDuration, DurationBreakdown> = {
  5: {
    total: 5,
    prayer: 1,
    scripture: 2,
    reflection: 1,
    action: 1,
    label: 'Dosis esencial',
  },
  15: {
    total: 15,
    prayer: 2,
    scripture: 5,
    reflection: 4,
    action: 4,
    label: 'Profundizar sin prisa',
  },
  30: {
    total: 30,
    prayer: 4,
    scripture: 10,
    reflection: 8,
    action: 8,
    label: 'Estudio y diario',
  },
  60: {
    total: 60,
    prayer: 8,
    scripture: 18,
    reflection: 16,
    action: 18,
    label: 'Retiro breve',
  },
};

export function isValidDuration(value: unknown): value is SessionDuration {
  return value === 5 || value === 15 || value === 30 || value === 60;
}

export interface ScriptureBlock {
  reference: string;
  text: string;
  coreIdea: string;
}

export interface ActionBlock {
  task: string;
  socialJusticeAngle: string;
}

export interface WordStudyInsight {
  term: string;
  language: string;
  meaning: string;
}

export interface CrossReferenceInsight {
  reference: string;
  connection: string;
}

/**
 * Optional deepening complements generated for 15, 30, and 60 minute sessions.
 */
export interface DeepeningBlock {
  quietPause?: string;
  contextInsight?: string;
  wordStudy?: WordStudyInsight;
  crossReferences?: CrossReferenceInsight[];
  journalingPrompts?: string[];
  intercessionGuide?: string;
  worshipSongQuery?: string;
}

/**
 * Strict JSON schema returned by the AI devotional generator and stored locally.
 */
export interface DevotionalSession {
  dayNumber: number;
  date: string; // YYYY-MM-DD
  focus: FocusOption;
  duration?: SessionDuration;
  title: string;
  minute1_prayer: string;
  minutes2_3_scripture: ScriptureBlock;
  minute4_reflection: string;
  minute5_action: ActionBlock;
  youtubeSearchQuery: string;
  deepening?: DeepeningBlock;
}

export type SessionSource = 'ai' | 'fallback';

export interface CachedDevotional {
  session: DevotionalSession;
  source: SessionSource;
  savedAt: string;
}

export interface DailyProgressRecord {
  date: string; // YYYY-MM-DD
  completed: boolean;
  note: string;
  focus: FocusOption;
  updatedAt: string;
}

export interface ReadingPlanEntry {
  dayNumber: number;
  reference: string;
  section: 'Evangelios' | 'Salmos' | 'Proverbios' | 'Santiago' | 'Cartas';
  theme: string;
}

export type ThemeMode = 'dark' | 'light';

export type FontSizeLevel = 'normal' | 'large' | 'xlarge' | 'xxlarge';

export const FONT_SIZE_LEVELS: readonly FontSizeLevel[] = [
  'normal',
  'large',
  'xlarge',
  'xxlarge',
] as const;
