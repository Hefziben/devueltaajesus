import { useEffect, useState } from 'react';
import { Download, Moon, Pause, Play, RotateCcw, Sun, WifiOff } from 'lucide-react';
import type { ThemeMode } from '../types/devotional';

const FIVE_MINUTES_SECONDS = 5 * 60;

interface TopBarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  isOffline: boolean;
  canInstall: boolean;
  onInstall: () => void;
}

function formatTimer(secondsLeft: number): string {
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function TopBar({
  theme,
  onToggleTheme,
  isOffline,
  canInstall,
  onInstall,
}: TopBarProps) {
  const [secondsLeft, setSecondsLeft] = useState(FIVE_MINUTES_SECONDS);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;

    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [isRunning]);

  const elapsedRatio = (FIVE_MINUTES_SECONDS - secondsLeft) / FIVE_MINUTES_SECONDS;
  const hasStarted = secondsLeft < FIVE_MINUTES_SECONDS;
  const isFinished = secondsLeft === 0;

  const handleToggleTimer = () => {
    if (isFinished) {
      setSecondsLeft(FIVE_MINUTES_SECONDS);
      setIsRunning(true);
      return;
    }
    setIsRunning((prev) => !prev);
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(FIVE_MINUTES_SECONDS);
  };

  return (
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
            className="text-xs tracking-wide"
            style={{ color: 'var(--ink-muted)' }}
          >
            5 minutos
          </span>
        </div>

        {/* Right controls: install app + optional subtle timer + offline whisper + theme toggle */}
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

          {/* Subtle optional 5-minute timer */}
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
                  ? 'Pausar temporizador de 5 minutos'
                  : 'Iniciar temporizador de 5 minutos'
              }
              title="Temporizador opcional de 5 minutos"
            >
              {isRunning ? (
                <Pause className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Play className="h-3 w-3" aria-hidden="true" />
              )}
              <span>{isFinished ? 'Hecho' : formatTimer(secondsLeft)}</span>
            </button>

            {hasStarted && (
              <button
                id="timer-reset-btn"
                type="button"
                onClick={handleResetTimer}
                className="ml-0.5 inline-flex cursor-pointer items-center justify-center rounded-full p-0.5 transition-opacity hover:opacity-80"
                style={{ color: 'var(--ink-muted)' }}
                aria-label="Reiniciar temporizador"
                title="Reiniciar temporizador"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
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
  );
}
