import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Download,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import {
  DURATION_BREAKDOWNS,
  FONT_SIZE_LEVELS,
  type FontSizeLevel,
  type SessionDuration,
  type ThemeMode,
} from '../types/devotional';
import { playGentleChime } from '../utils/sectionChime';

interface SectionMilestone {
  remainingSeconds: number;
  title: string;
  subtitle: string;
  nextSectionId?: string;
  nextLabel?: string;
  isFinal?: boolean;
}

function buildMilestonesForDuration(
  duration: SessionDuration
): Record<number, SectionMilestone> {
  const b = DURATION_BREAKDOWNS[duration];
  const afterPrayer = (b.total - b.prayer) * 60;
  const afterScripture = (b.total - b.prayer - b.scripture) * 60;
  const afterReflection = b.action * 60;

  return {
    [afterPrayer]: {
      remainingSeconds: afterPrayer,
      title: `Pausa y Oración completada (${b.prayer} min)`,
      subtitle: `Continúa con la Lectura Bíblica Enfocada (${b.scripture} min).`,
      nextSectionId: 'section-scripture',
      nextLabel: 'Ir a Lectura',
    },
    [afterScripture]: {
      remainingSeconds: afterScripture,
      title: `Lectura Bíblica completada (${b.scripture} min)`,
      subtitle: `Pasa a la Reflexión pastoral (${b.reflection} min).`,
      nextSectionId: 'section-reflection',
      nextLabel: 'Ir a Reflexión',
    },
    [afterReflection]: {
      remainingSeconds: afterReflection,
      title: `Reflexión completada (${b.reflection} min)`,
      subtitle: `Cierra con tu Acción de hoy y Justicia Social (${b.action} min).`,
      nextSectionId: 'section-action',
      nextLabel: 'Ir a Acción',
    },
    0: {
      remainingSeconds: 0,
      title: `${b.total} minutos en Casa completados`,
      subtitle: 'Lleva hoy esta palabra a tu entorno real.',
      isFinal: true,
    },
  };
}

function formatTimer(secondsLeft: number): string {
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface TopBarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  fontSize: FontSizeLevel;
  onDecreaseFont: () => void;
  onIncreaseFont: () => void;
  isOffline: boolean;
  canInstall: boolean;
  onInstall: () => void;
  duration: SessionDuration;
}

interface TopBarInnerProps extends TopBarProps {
  duration: SessionDuration;
}

function TopBarInner({
  theme,
  onToggleTheme,
  fontSize,
  onDecreaseFont,
  onIncreaseFont,
  isOffline,
  canInstall,
  onInstall,
  duration,
}: TopBarInnerProps) {
  const fontIndex = FONT_SIZE_LEVELS.indexOf(fontSize);
  const canDecreaseFont = fontIndex > 0;
  const canIncreaseFont = fontIndex < FONT_SIZE_LEVELS.length - 1;
  const totalSeconds = duration * 60;
  const milestones = useMemo(() => buildMilestonesForDuration(duration), [duration]);

  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeAlert, setActiveAlert] = useState<SectionMilestone | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  const dismissTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      if (dismissTimeoutRef.current !== null) {
        window.clearTimeout(dismissTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isRunning) return;

    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        const next = Math.max(0, prev - 1);
        const milestone = milestones[next];

        if (milestone) {
          setActiveAlert(milestone);
          if (soundEnabledRef.current) {
            playGentleChime(Boolean(milestone.isFinal));
          }
          if (dismissTimeoutRef.current !== null) {
            window.clearTimeout(dismissTimeoutRef.current);
          }
          dismissTimeoutRef.current = window.setTimeout(() => {
            setActiveAlert(null);
          }, 7500);
        }

        if (next === 0) {
          setIsRunning(false);
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [isRunning, milestones]);

  const elapsedRatio = (totalSeconds - secondsLeft) / totalSeconds;
  const hasStarted = secondsLeft < totalSeconds;
  const isFinished = secondsLeft === 0;

  const handleToggleTimer = () => {
    if (isFinished) {
      setSecondsLeft(totalSeconds);
      setActiveAlert(null);
      setIsRunning(true);
      return;
    }
    setIsRunning((prev) => !prev);
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(totalSeconds);
    setActiveAlert(null);
  };

  const handleJumpToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setActiveAlert(null);
  };

  return (
    <>
      <header
        className="sticky top-0 z-30 backdrop-blur-md transition-colors duration-200"
        style={{
          backgroundColor: 'var(--bg-header)',
          borderBottom: '1px solid var(--border-hairline)',
        }}
      >
        <div className="mx-auto flex h-14 max-w-[650px] items-center justify-between px-5 sm:px-6">
          {/* Brand wordmark */}
          <div className="flex items-baseline gap-2.5">
            <span
              className="font-editorial text-[1.35rem] font-medium tracking-[-0.015em]"
              style={{ color: 'var(--ink-primary)' }}
            >
              Casa
            </span>
            <span
              className="text-xs tracking-wide tabular-nums"
              style={{ color: 'var(--ink-muted)' }}
            >
              {duration} minutos
            </span>
          </div>

          {/* Right controls: install app + dynamic timer + offline whisper + theme toggle */}
          <div className="flex items-center gap-2 sm:gap-3">
            {canInstall && (
              <button
                id="pwa-install-btn"
                type="button"
                onClick={onInstall}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-opacity hover:opacity-85"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  border: '1px solid var(--accent)',
                  color: 'var(--accent)',
                }}
                aria-label="Instalar aplicación Casa en tu dispositivo"
                title="Instalar Casa en tu pantalla de inicio"
              >
                <Download className="h-3 w-3" aria-hidden="true" />
                <span>Instalar</span>
              </button>
            )}

            {isOffline && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--ink-secondary)',
                }}
                title="Funcionando sin conexión con datos guardados en tu dispositivo"
              >
                <WifiOff className="h-3 w-3" aria-hidden="true" />
                <span className="hidden sm:inline">Offline</span>
              </span>
            )}

            {/* Dynamic optional timer with section alerts */}
            <div
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition-colors"
              style={{
                backgroundColor: isRunning ? 'var(--accent-soft)' : 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <button
                id="timer-toggle-btn"
                type="button"
                onClick={handleToggleTimer}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium tabular-nums transition-opacity hover:opacity-85"
                style={{
                  color: isFinished
                    ? 'var(--done)'
                    : isRunning
                      ? 'var(--accent)'
                      : 'var(--ink-secondary)',
                }}
                aria-label={
                  isRunning
                    ? `Pausar temporizador de ${duration} minutos`
                    : `Iniciar temporizador de ${duration} minutos`
                }
                title={`Temporizador opcional de ${duration} minutos con avisos por sección`}
              >
                {isRunning ? (
                  <Pause className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Play className="h-3 w-3" aria-hidden="true" />
                )}
                <span>{isFinished ? 'Hecho' : formatTimer(secondsLeft)}</span>
              </button>

              {hasStarted && (
                <>
                  <button
                    id="timer-sound-btn"
                    type="button"
                    onClick={() => setSoundEnabled((prev) => !prev)}
                    className="ml-0.5 inline-flex cursor-pointer items-center justify-center rounded-full p-0.5 transition-opacity hover:opacity-80"
                    style={{ color: 'var(--ink-muted)' }}
                    aria-label={
                      soundEnabled
                        ? 'Silenciar sonido de aviso por sección'
                        : 'Activar sonido de aviso por sección'
                    }
                    title={
                      soundEnabled ? 'Silenciar avisos sonoros' : 'Activar avisos sonoros'
                    }
                  >
                    {soundEnabled ? (
                      <Volume2 className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <VolumeX className="h-3 w-3" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    id="timer-reset-btn"
                    type="button"
                    onClick={handleResetTimer}
                    className="inline-flex cursor-pointer items-center justify-center rounded-full p-0.5 transition-opacity hover:opacity-80"
                    style={{ color: 'var(--ink-muted)' }}
                    aria-label="Reiniciar temporizador"
                    title="Reiniciar temporizador"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {/* Compact A- / A+ text size controls */}
            <div
              className="inline-flex items-center rounded-full p-0.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
              }}
              role="group"
              aria-label="Tamaño de letra"
            >
              <button
                id="font-decrease-btn"
                type="button"
                disabled={!canDecreaseFont}
                onClick={onDecreaseFont}
                className="inline-flex h-7 cursor-pointer items-center justify-center rounded-full px-2 text-[11px] font-semibold transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-35"
                style={{ color: 'var(--ink-secondary)' }}
                aria-label="Reducir tamaño de letra"
                title="Reducir tamaño de letra"
              >
                A−
              </button>
              <span
                className="h-3 w-px"
                style={{ backgroundColor: 'var(--border-hairline)' }}
                aria-hidden="true"
              />
              <button
                id="font-increase-btn"
                type="button"
                disabled={!canIncreaseFont}
                onClick={onIncreaseFont}
                className="inline-flex h-7 cursor-pointer items-center justify-center rounded-full px-2 text-xs font-semibold transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-35"
                style={{ color: 'var(--ink-primary)' }}
                aria-label="Aumentar tamaño de letra"
                title="Aumentar tamaño de letra"
              >
                A+
              </button>
            </div>

            {/* Theme toggle */}
            <button
              id="theme-toggle-btn"
              type="button"
              onClick={onToggleTheme}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors hover:opacity-85"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--ink-secondary)',
              }}
              aria-label={
                theme === 'dark' ? 'Cambiar a modo claro suave' : 'Cambiar a modo oscuro'
              }
              title={theme === 'dark' ? 'Modo claro suave' : 'Modo oscuro'}
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Hairline timer progress bar (only visible once started) */}
        {hasStarted && (
          <div
            className="h-[1.5px] w-full overflow-hidden"
            style={{ backgroundColor: 'transparent' }}
            aria-hidden="true"
          >
            <div
              className="h-full transition-all duration-700 ease-linear"
              style={{
                width: `${Math.min(100, elapsedRatio * 100)}%`,
                backgroundColor: isFinished ? 'var(--done)' : 'var(--accent)',
              }}
            />
          </div>
        )}
      </header>

      {/* Calm editorial section-transition alert */}
      {activeAlert && (
        <div
          id="section-timer-alert"
          role="status"
          aria-live="polite"
          className="editorial-fade fixed right-4 bottom-5 left-4 z-40 mx-auto max-w-[560px] rounded-xl px-4 py-3.5 shadow-lg backdrop-blur-md sm:right-6 sm:left-6"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: activeAlert.isFinal
              ? '1px solid var(--done)'
              : '1px solid var(--accent)',
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <Bell
                className="mt-0.5 h-4 w-4 shrink-0"
                style={{
                  color: activeAlert.isFinal ? 'var(--done)' : 'var(--accent)',
                }}
                aria-hidden="true"
              />
              <div className="space-y-0.5">
                <p
                  className="text-xs font-semibold tracking-wide"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {activeAlert.title}
                </p>
                <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                  {activeAlert.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {activeAlert.nextSectionId && activeAlert.nextLabel && (
                <button
                  type="button"
                  onClick={() => handleJumpToSection(activeAlert.nextSectionId!)}
                  className="cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition-opacity hover:opacity-85"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent)',
                  }}
                >
                  {activeAlert.nextLabel}
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveAlert(null)}
                className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full transition-opacity hover:opacity-75"
                style={{ color: 'var(--ink-muted)' }}
                aria-label="Cerrar aviso"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function TopBar(props: TopBarProps) {
  return <TopBarInner key={props.duration} {...props} />;
}
