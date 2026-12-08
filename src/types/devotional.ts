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

export interface ScriptureBlock {
  reference: string;
  text: string;
  coreIdea: string;
}

export interface ActionBlock {
  task: string;
  socialJusticeAngle: string;
}

/**
 * Strict JSON schema returned by the AI devotional generator and stored locally.
 */
export interface DevotionalSession {
  dayNumber: number;
  date: string; // YYYY-MM-DD
  focus: FocusOption;
  title: string;
  minute1_prayer: string;
  minutes2_3_scripture: ScriptureBlock;
  minute4_reflection: string;
  minute5_action: ActionBlock;
  youtubeSearchQuery: string;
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
