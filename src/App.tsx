import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DevotionalView } from './components/DevotionalView';
import { FocusBar } from './components/FocusBar';
import { TopBar } from './components/TopBar';
import { getFallbackDevotional } from './data/fallbackDevotionals';
import { usePwaInstall } from './hooks/usePwaInstall';
import { generateDailyDevotional } from './services/aiService';
import { initPwaAutoUpdate } from './services/pwaUpdater';
import {
  addDaysToDateString,
  formatSpanishDate,
  getCachedSession,
  getDailyProgress,
  getDayNumberForDate,
  getLocalDateString,
  getReadHistory,
  getSavedFontSize,
  getSavedTheme,
  recordReadDevotional,
  saveCachedSession,
  saveDailyProgress,
  saveFontSize,
  saveTheme,
} from './services/storage';
import {
  DEFAULT_DURATION,
  DEFAULT_FOCUS,
  FONT_SIZE_LEVELS,
  type DevotionalSession,
  type FocusOption,
  type FontSizeLevel,
  type SessionDuration,
  type SessionSource,
  type ThemeMode,
} from './types/devotional';

export function App() {
  const [todayDate, setTodayDate] = useState<string>(() => getLocalDateString());

  const [theme, setTheme] = useState<ThemeMode>(() => getSavedTheme());
  const [fontSize, setFontSize] = useState<FontSizeLevel>(() => getSavedFontSize());
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  const [activeDate, setActiveDate] = useState<string>(todayDate);
  const dayNumber = getDayNumberForDate(activeDate);

  // Always opens directly into the 5-minute default session; user may expand to 15/30/60
  const [duration, setDuration] = useState<SessionDuration>(DEFAULT_DURATION);

  const [focus, setFocus] = useState<FocusOption>(
    () => getDailyProgress(todayDate).focus ?? DEFAULT_FOCUS
  );
  const [completed, setCompleted] = useState<boolean>(
    () => getDailyProgress(todayDate).completed
  );
  const [note, setNote] = useState<string>(() => getDailyProgress(todayDate).note);

  const [session, setSession] = useState<DevotionalSession>(() => {
    const initialFocus = getDailyProgress(todayDate).focus ?? DEFAULT_FOCUS;
    const cached = getCachedSession(todayDate, initialFocus, DEFAULT_DURATION);
    if (cached) return cached.session;
    return getFallbackDevotional(
      getDayNumberForDate(todayDate),
      todayDate,
      initialFocus,
      0,
      DEFAULT_DURATION
    );
  });
  const [source, setSource] = useState<SessionSource>(() => {
    const initialFocus = getDailyProgress(todayDate).focus ?? DEFAULT_FOCUS;
    return getCachedSession(todayDate, initialFocus, DEFAULT_DURATION)?.source ?? 'fallback';
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [regenerateCounter, setRegenerateCounter] = useState<number>(0);
  const [isUpdatingApp, setIsUpdatingApp] = useState<boolean>(false);
  const { canInstall, install } = usePwaInstall();

  const activeDateRef = useRef(activeDate);
  const todayDateRef = useRef(todayDate);
  const durationRef = useRef(duration);

  useEffect(() => {
    activeDateRef.current = activeDate;
    todayDateRef.current = todayDate;
    durationRef.current = duration;
  }, [activeDate, todayDate, duration]);

  // Check for PWA updates on every open, resume (visibilitychange), focus, and reconnect
  useEffect(() => {
    initPwaAutoUpdate(() => setIsUpdatingApp(true));
  }, []);

  // Sync theme to <html> class & <meta name="theme-color">
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'light' ? '#F7F4EE' : '#11100F');
    }
    saveTheme(theme);
  }, [theme]);

  // Sync font size to <html> data-font-size & localStorage
  useEffect(() => {
    document.documentElement.setAttribute('data-font-size', fontSize);
    saveFontSize(fontSize);
  }, [fontSize]);

  // Listen for online/offline changes
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadSession = useCallback(
    async (
      targetDate: string,
      targetFocus: FocusOption,
      targetDuration: SessionDuration,
      options: { forceRegenerate?: boolean; regenCount?: number } = {}
    ) => {
      const targetDayNumber = getDayNumberForDate(targetDate);
      const { forceRegenerate = false, regenCount = 0 } = options;
      const online = typeof navigator === 'undefined' ? true : navigator.onLine;

      if (!forceRegenerate) {
        const cached = getCachedSession(targetDate, targetFocus, targetDuration);
        // Only treat cache as final if it was generated by AI, or if we are offline.
        // Never stay stuck on a cached fallback when online!
        if (cached && (cached.source === 'ai' || !online)) {
          setSession(cached.session);
          setSource(cached.source);
          return;
        }
      }

      setIsLoading(true);
      try {
        const history = getReadHistory();
        const result = await generateDailyDevotional({
          dayNumber: targetDayNumber,
          date: targetDate,
          focus: targetFocus,
          duration: targetDuration,
          regenerateCount: regenCount,
          recentReferences: history.map((h) => h.reference),
          recentTitles: history.map((h) => h.title),
          allowAlternatePassage: forceRegenerate,
        });
        setSession(result.session);
        setSource(result.source);
        // Only cache AI-generated sessions permanently so a transient error never locks a day to fallback
        if (result.source === 'ai') {
          saveCachedSession(result.session, 'ai');
          recordReadDevotional(result.session);
        }
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Initial load for today (hydrates AI cache or fetches fresh AI content)
  useEffect(() => {
    void loadSession(activeDate, focus, duration);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const switchToDate = useCallback(
    (nextDate: string) => {
      const progress = getDailyProgress(nextDate);
      setActiveDate(nextDate);
      setCompleted(progress.completed);
      setNote(progress.note);
      setFocus(progress.focus);
      setRegenerateCounter(0);
      void loadSession(nextDate, progress.focus, durationRef.current);
    },
    [loadSession]
  );

  // Automatically roll over to the new calendar day when resuming a backgrounded PWA
  useEffect(() => {
    const syncCalendarDay = () => {
      const nowDate = getLocalDateString();
      if (nowDate !== todayDateRef.current) {
        const wasOnPreviousToday = activeDateRef.current === todayDateRef.current;
        setTodayDate(nowDate);
        if (wasOnPreviousToday) {
          switchToDate(nowDate);
        }
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncCalendarDay();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', syncCalendarDay);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', syncCalendarDay);
    };
  }, [switchToDate]);

  const handleSelectFocus = (nextFocus: FocusOption) => {
    if (nextFocus === focus) return;
    setFocus(nextFocus);
    saveDailyProgress({
      date: activeDate,
      completed,
      note,
      focus: nextFocus,
      updatedAt: new Date().toISOString(),
    });
    void loadSession(activeDate, nextFocus, duration);
  };

  const handleSelectDuration = (nextDuration: SessionDuration) => {
    if (nextDuration === duration) return;
    setDuration(nextDuration);
    setRegenerateCounter(0);
    void loadSession(activeDate, focus, nextDuration);
  };

  const handleRegenerate = () => {
    const nextCount = regenerateCounter + 1;
    setRegenerateCounter(nextCount);
    void loadSession(activeDate, focus, duration, {
      forceRegenerate: true,
      regenCount: nextCount,
    });
  };

  const handleToggleCompleted = () => {
    const nextCompleted = !completed;
    setCompleted(nextCompleted);
    saveDailyProgress({
      date: activeDate,
      completed: nextCompleted,
      note,
      focus,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleChangeNote = (nextNote: string) => {
    setNote(nextNote);
    saveDailyProgress({
      date: activeDate,
      completed,
      note: nextNote,
      focus,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleStepDay = (offset: number) => {
    switchToDate(addDaysToDateString(activeDate, offset));
  };

  const handleIncreaseFont = () => {
    const idx = FONT_SIZE_LEVELS.indexOf(fontSize);
    if (idx < FONT_SIZE_LEVELS.length - 1) {
      setFontSize(FONT_SIZE_LEVELS[idx + 1]);
    }
  };

  const handleDecreaseFont = () => {
    const idx = FONT_SIZE_LEVELS.indexOf(fontSize);
    if (idx > 0) {
      setFontSize(FONT_SIZE_LEVELS[idx - 1]);
    }
  };

  const isViewingToday = activeDate === todayDate;

  return (
    <div className="min-h-dvh flex flex-col">
      <TopBar
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        fontSize={fontSize}
        onDecreaseFont={handleDecreaseFont}
        onIncreaseFont={handleIncreaseFont}
        isOffline={isOffline}
        canInstall={canInstall}
        onInstall={() => void install()}
        duration={duration}
      />

      <main className="mx-auto w-full max-w-[650px] flex-1 px-5 pt-6 pb-16 sm:px-6 sm:pt-8">
        {/* Discreet day context & gentle day stepping */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
            <span
              className="font-medium tabular-nums"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Día {dayNumber} de 365
            </span>
            <span style={{ color: 'var(--ink-muted)' }} aria-hidden="true">
              ·
            </span>
            <span style={{ color: 'var(--ink-muted)' }}>
              {formatSpanishDate(activeDate)}
            </span>
            {!isViewingToday && (
              <button
                id="return-today-btn"
                type="button"
                onClick={() => switchToDate(todayDate)}
                className="ml-1 cursor-pointer underline underline-offset-4 transition-opacity hover:opacity-80"
                style={{ color: 'var(--accent)' }}
              >
                Volver a hoy
              </button>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              id="prev-day-btn"
              type="button"
              onClick={() => handleStepDay(-1)}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors hover:opacity-80"
              style={{ color: 'var(--ink-muted)' }}
              aria-label="Día anterior"
              title="Día anterior"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              id="next-day-btn"
              type="button"
              onClick={() => handleStepDay(1)}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors hover:opacity-80"
              style={{ color: 'var(--ink-muted)' }}
              aria-label="Día siguiente"
              title="Día siguiente"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Discreet 4-state quick personalization bar + 5/15/30/60 min expander */}
        <div className="mb-6">
          <FocusBar
            selectedFocus={focus}
            selectedDuration={duration}
            onSelectFocus={handleSelectFocus}
            onSelectDuration={handleSelectDuration}
            onRegenerate={handleRegenerate}
            isLoading={isLoading}
          />
        </div>

        {/* Single epicenter: the devotional session */}
        <DevotionalView
          session={session}
          duration={duration}
          completed={completed}
          note={note}
          isLoading={isLoading}
          onToggleCompleted={handleToggleCompleted}
          onChangeNote={handleChangeNote}
        />
      </main>

      <footer
        className="mx-auto w-full max-w-[650px] px-5 py-6 sm:px-6"
        style={{ borderTop: '1px solid var(--border-hairline)' }}
      >
        <div className="flex flex-col gap-1.5 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p style={{ color: 'var(--ink-muted)' }}>
            Sin rachas. Sin culpa. Solo tu tiempo en Casa.
          </p>
          <p style={{ color: 'var(--ink-muted)' }}>
            {isUpdatingApp ? (
              'Actualizando a la versión más reciente...'
            ) : source === 'ai' ? (
              'Generado con IA · Guardado offline'
            ) : !isOffline ? (
              <>
                Dosis local ·{' '}
                <button
                  type="button"
                  onClick={handleRegenerate}
                  className="cursor-pointer underline underline-offset-4 hover:opacity-80"
                  style={{ color: 'var(--accent)' }}
                >
                  Reintentar con IA
                </button>
              </>
            ) : (
              'Dosis local lista offline'
            )}
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
