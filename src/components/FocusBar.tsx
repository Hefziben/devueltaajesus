import { Clock, RefreshCw } from 'lucide-react';
import {
  DURATION_BREAKDOWNS,
  FOCUS_OPTIONS,
  SESSION_DURATIONS,
  type FocusOption,
  type SessionDuration,
} from '../types/devotional';

interface FocusBarProps {
  selectedFocus: FocusOption;
  selectedDuration: SessionDuration;
  onSelectFocus: (focus: FocusOption) => void;
  onSelectDuration: (duration: SessionDuration) => void;
  onRegenerate: () => void;
  isLoading: boolean;
}

export function FocusBar({
  selectedFocus,
  selectedDuration,
  onSelectFocus,
  onSelectDuration,
  onRegenerate,
  isLoading,
}: FocusBarProps) {
  const durationLabel = DURATION_BREAKDOWNS[selectedDuration].label;

  return (
    <section aria-label="Personalización de la sesión" className="space-y-3 py-1">
      {/* Focus chips + regenerate */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 py-0.5">
          {FOCUS_OPTIONS.map((focus, index) => {
            const isActive = focus === selectedFocus;
            return (
              <button
                key={focus}
                id={`focus-option-${index}`}
                type="button"
                disabled={isLoading}
                onClick={() => onSelectFocus(focus)}
                aria-pressed={isActive}
                className="shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 disabled:cursor-wait disabled:opacity-60"
                style={{
                  backgroundColor: isActive ? 'var(--accent-soft)' : 'transparent',
                  color: isActive ? 'var(--accent)' : 'var(--ink-muted)',
                  border: isActive
                    ? '1px solid var(--accent)'
                    : '1px solid var(--border-hairline)',
                }}
              >
                {focus}
              </button>
            );
          })}
        </div>

        <button
          id="regenerate-devotional-btn"
          type="button"
          disabled={isLoading}
          onClick={onRegenerate}
          className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-all duration-200 hover:opacity-85 disabled:cursor-wait disabled:opacity-50"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
            color: 'var(--ink-secondary)',
          }}
          aria-label="Regenerar la dosis de hoy"
          title="Regenerar dosis de hoy"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Discreet duration expander: 5m (default) · 15m · 30m · 60m */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 pt-2.5"
        style={{ borderTop: '1px solid var(--border-hairline)' }}
      >
        <div className="flex items-center gap-1.5">
          <Clock
            className="h-3.5 w-3.5 shrink-0"
            style={{ color: 'var(--ink-muted)' }}
            aria-hidden="true"
          />
          <div className="flex items-center gap-1" role="group" aria-label="Duración de la sesión">
            {SESSION_DURATIONS.map((mins) => {
              const active = mins === selectedDuration;
              return (
                <button
                  key={mins}
                  id={`duration-option-${mins}`}
                  type="button"
                  disabled={isLoading}
                  onClick={() => onSelectDuration(mins)}
                  aria-pressed={active}
                  className="cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium tabular-nums transition-all duration-200 disabled:cursor-wait disabled:opacity-60"
                  style={{
                    backgroundColor: active ? 'var(--bg-subtle)' : 'transparent',
                    color: active ? 'var(--ink-primary)' : 'var(--ink-muted)',
                    border: active
                      ? '1px solid var(--border-strong)'
                      : '1px solid transparent',
                  }}
                >
                  {mins} min
                </button>
              );
            })}
          </div>
        </div>

        <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
          {durationLabel}
        </span>
      </div>
    </section>
  );
}
