import { RefreshCw } from 'lucide-react';
import { FOCUS_OPTIONS, type FocusOption } from '../types/devotional';

interface FocusBarProps {
  selectedFocus: FocusOption;
  onSelectFocus: (focus: FocusOption) => void;
  onRegenerate: () => void;
  isLoading: boolean;
}

export function FocusBar({
  selectedFocus,
  onSelectFocus,
  onRegenerate,
  isLoading,
}: FocusBarProps) {
  return (
    <section
      aria-label="Enfoque de hoy"
      className="flex items-start justify-between gap-3 py-1"
    >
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
    </section>
  );
}
