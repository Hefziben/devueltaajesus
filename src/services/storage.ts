import {
  DEFAULT_FOCUS,
  FONT_SIZE_LEVELS,
  type CachedDevotional,
  type DailyProgressRecord,
  type DevotionalSession,
  type FocusOption,
  type FontSizeLevel,
  type SessionSource,
  type ThemeMode,
} from '../types/devotional';

const KEYS = {
  START_DATE: 'casa_plan_start_date',
  THEME: 'casa_theme',
  FONT_SIZE: 'casa_font_size',
  READ_HISTORY: 'casa_read_history',
  SESSIONS_PREFIX: 'casa_session_',
  PROGRESS_PREFIX: 'casa_progress_',
} as const;

export interface ReadHistoryEntry {
  reference: string;
  title: string;
  date: string;
}

export function getLocalDateString(dateObj: Date = new Date()): string {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToDateString(dateStr: string, offsetDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + offsetDays);
  return getLocalDateString(dt);
}

export function formatSpanishDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const formatted = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(dt);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

/**
 * Computes which day (1..365) of the annual plan corresponds to `targetDate`,
 * anchored to the user's first day using the app.
 */
export function getPlanStartDate(): string {
  try {
    const existing = localStorage.getItem(KEYS.START_DATE);
    if (existing && /^\d{4}-\d{2}-\d{2}$/.test(existing)) {
      return existing;
    }
    const today = getLocalDateString();
    localStorage.setItem(KEYS.START_DATE, today);
    return today;
  } catch {
    return getLocalDateString();
  }
}

export function getDayNumberForDate(targetDate: string): number {
  const startDate = getPlanStartDate();
  const [sy, sm, sd] = startDate.split('-').map(Number);
  const [ty, tm, td] = targetDate.split('-').map(Number);

  const startMs = Date.UTC(sy, sm - 1, sd);
  const targetMs = Date.UTC(ty, tm - 1, td);
  const diffDays = Math.floor((targetMs - startMs) / (1000 * 60 * 60 * 24));

  // Wrap cleanly within 1..365
  const wrapped = ((diffDays % 365) + 365) % 365;
  return wrapped + 1;
}

function sessionStorageKey(
  date: string,
  focus: FocusOption,
  duration: number = 5
): string {
  return `${KEYS.SESSIONS_PREFIX}${date}__${focus}__${duration}m`;
}

export function getCachedSession(
  date: string,
  focus: FocusOption,
  duration: number = 5
): CachedDevotional | null {
  try {
    const raw = localStorage.getItem(sessionStorageKey(date, focus, duration));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedDevotional;
    if (!parsed?.session?.title || !parsed?.session?.minutes2_3_scripture) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveCachedSession(
  session: DevotionalSession,
  source: SessionSource
): void {
  try {
    const payload: CachedDevotional = {
      session,
      source,
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem(
      sessionStorageKey(session.date, session.focus, session.duration ?? 5),
      JSON.stringify(payload)
    );
  } catch {
    // Ignore quota errors gracefully
  }
}

export function getDailyProgress(date: string): DailyProgressRecord {
  try {
    const raw = localStorage.getItem(`${KEYS.PROGRESS_PREFIX}${date}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DailyProgressRecord>;
      return {
        date,
        completed: Boolean(parsed.completed),
        note: typeof parsed.note === 'string' ? parsed.note : '',
        focus: parsed.focus ?? DEFAULT_FOCUS,
        updatedAt: parsed.updatedAt ?? new Date().toISOString(),
      };
    }
  } catch {
    // Fallback to clean state
  }
  return {
    date,
    completed: false,
    note: '',
    focus: DEFAULT_FOCUS,
    updatedAt: new Date().toISOString(),
  };
}

export function saveDailyProgress(record: DailyProgressRecord): void {
  try {
    localStorage.setItem(
      `${KEYS.PROGRESS_PREFIX}${record.date}`,
      JSON.stringify({
        ...record,
        updatedAt: new Date().toISOString(),
      })
    );
  } catch {
    // Ignore quota errors gracefully
  }
}

export function getSavedTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(KEYS.THEME);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(KEYS.THEME, theme);
  } catch {
    // Ignore storage errors
  }
}

export function getSavedFontSize(): FontSizeLevel {
  try {
    const saved = localStorage.getItem(KEYS.FONT_SIZE);
    if (saved && (FONT_SIZE_LEVELS as readonly string[]).includes(saved)) {
      return saved as FontSizeLevel;
    }
    return 'normal';
  } catch {
    return 'normal';
  }
}

export function saveFontSize(level: FontSizeLevel): void {
  try {
    localStorage.setItem(KEYS.FONT_SIZE, level);
  } catch {
    // Ignore storage errors
  }
}

export function getReadHistory(): ReadHistoryEntry[] {
  try {
    const raw = localStorage.getItem(KEYS.READ_HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ReadHistoryEntry =>
        !!item &&
        typeof item.reference === 'string' &&
        typeof item.title === 'string' &&
        typeof item.date === 'string'
    );
  } catch {
    return [];
  }
}

export function recordReadDevotional(session: DevotionalSession): void {
  try {
    const ref = session.minutes2_3_scripture?.reference?.trim();
    const title = session.title?.trim();
    if (!ref || !title) return;

    const existing = getReadHistory().filter(
      (item) => item.reference !== ref || item.title !== title
    );
    const updated: ReadHistoryEntry[] = [
      { reference: ref, title, date: session.date },
      ...existing,
    ].slice(0, 40);

    localStorage.setItem(KEYS.READ_HISTORY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
}
