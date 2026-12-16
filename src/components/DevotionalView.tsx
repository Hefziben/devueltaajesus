import { useState } from 'react';
import { ArrowUpRight, Check, Music, PenLine } from 'lucide-react';
import {
  DURATION_BREAKDOWNS,
  type DevotionalSession,
  type SessionDuration,
} from '../types/devotional';
import { AudioReaderBar } from './AudioReaderBar';

interface DevotionalViewProps {
  session: DevotionalSession;
  duration: SessionDuration;
  completed: boolean;
  note: string;
  isLoading: boolean;
  onToggleCompleted: () => void;
  onChangeNote: (note: string) => void;
}

const scaled = (rem: number) => ({ fontSize: `calc(${rem}rem * var(--text-scale, 1))` });

export function DevotionalView({
  session,
  duration,
  completed,
  note,
  isLoading,
  onToggleCompleted,
  onChangeNote,
}: DevotionalViewProps) {
  const [noteOpen, setNoteOpen] = useState(note.trim().length > 0 || duration >= 15);
  const breakdown = DURATION_BREAKDOWNS[duration];
  const deepening = duration > 5 ? session.deepening : undefined;

  const youtubeUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    session.youtubeSearchQuery
  )}`;
  const worshipUrl = deepening?.worshipSongQuery
    ? `https://www.youtube.com/results?search_query=${encodeURIComponent(
        deepening.worshipSongQuery
      )}`
    : null;

  const isExpandedNoteVisible = noteOpen || duration >= 15 || note.trim().length > 0;

  if (isLoading) {
    return (
      <div className="space-y-10 py-6" aria-busy="true" aria-label="Cargando sesión de hoy">
        <div className="space-y-3">
          <div
            className="h-3 w-36 animate-pulse rounded"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          />
          <div
            className="h-8 w-3/4 animate-pulse rounded"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          />
        </div>
        {[1, 2, 3].map((idx) => (
          <div key={idx} className="space-y-3">
            <div
              className="h-3 w-44 animate-pulse rounded"
              style={{ backgroundColor: 'var(--bg-subtle)' }}
            />
            <div
              className="h-4 w-full animate-pulse rounded"
              style={{ backgroundColor: 'var(--bg-surface)' }}
            />
            <div
              className="h-4 w-11/12 animate-pulse rounded"
              style={{ backgroundColor: 'var(--bg-surface)' }}
            />
            <div
              className="h-4 w-4/5 animate-pulse rounded"
              style={{ backgroundColor: 'var(--bg-surface)' }}
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <article
      key={`${session.date}-${session.focus}-${duration}-${session.title}`}
      className="editorial-fade space-y-11 pt-2 pb-10"
    >
      {/* Main editorial title + discreet Panama voice audio reader */}
      <header className="space-y-4">
        <h1
          className="font-editorial leading-[1.18] font-normal tracking-[-0.02em]"
          style={{ ...scaled(2.1), color: 'var(--ink-primary)' }}
        >
          {session.title}
        </h1>
        <AudioReaderBar session={session} />
      </header>

      {/* BLOQUE 1: Pausa y Oración */}
      <section
        id="section-prayer"
        aria-labelledby="block-prayer-heading"
        className="scroll-mt-20 space-y-4"
      >
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="block-prayer-heading"
            className="text-[11px] font-semibold tracking-[0.14em] uppercase"
            style={{ color: 'var(--accent)' }}
          >
            {duration === 5 ? 'Minuto 1 · Pausa y Oración' : '01 · Pausa y Oración'}
          </h2>
          <span className="text-[11px] tabular-nums" style={{ color: 'var(--ink-muted)' }}>
            {breakdown.prayer} min
          </span>
        </div>

        {deepening?.quietPause && (
          <p
            className="leading-relaxed"
            style={{ ...scaled(0.84), color: 'var(--ink-muted)' }}
          >
            {deepening.quietPause}
          </p>
        )}

        <blockquote
          className="font-editorial pl-5 leading-[1.72] italic"
          style={{
            ...scaled(1.22),
            borderLeft: '2px solid var(--accent)',
            color: 'var(--ink-primary)',
          }}
        >
          {session.minute1_prayer}
        </blockquote>
      </section>

      {/* BLOQUE 2: Lectura Bíblica Enfocada (+ Contexto, Palabra Clave y Pasajes Cruzados en 15/30/60m) */}
      <section
        id="section-scripture"
        aria-labelledby="block-scripture-heading"
        className="scroll-mt-20 space-y-3.5"
      >
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="block-scripture-heading"
            className="text-[11px] font-semibold tracking-[0.14em] uppercase"
            style={{ color: 'var(--accent)' }}
          >
            {duration === 5
              ? 'Minutos 2 y 3 · Lectura Bíblica Enfocada'
              : '02 · Lectura Bíblica y Contexto'}
          </h2>
          <span className="text-[11px] tabular-nums" style={{ color: 'var(--ink-muted)' }}>
            {breakdown.scripture} min
          </span>
        </div>

        <div
          className="rounded-xl p-6 sm:p-7"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <p
            className="mb-3.5 font-semibold tracking-[0.1em] uppercase"
            style={{ ...scaled(0.78), color: 'var(--ink-secondary)' }}
          >
            {session.minutes2_3_scripture.reference}
          </p>

          <p
            className="font-editorial leading-[1.82]"
            style={{ ...scaled(1.16), color: 'var(--ink-primary)' }}
          >
            «{session.minutes2_3_scripture.text}»
          </p>

          <div
            className="mt-6 pt-5"
            style={{ borderTop: '1px solid var(--border-hairline)' }}
          >
            <p
              className="mb-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: 'var(--ink-muted)' }}
            >
              Una sola idea central
            </p>
            <p
              className="leading-[1.6] font-medium"
              style={{ ...scaled(0.98), color: 'var(--ink-primary)' }}
            >
              {session.minutes2_3_scripture.coreIdea}
            </p>
          </div>

          {deepening?.contextInsight && (
            <div
              className="mt-5 pt-5"
              style={{ borderTop: '1px solid var(--border-hairline)' }}
            >
              <p
                className="mb-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase"
                style={{ color: 'var(--ink-muted)' }}
              >
                Contexto histórico
              </p>
              <p
                className="leading-[1.72]"
                style={{ ...scaled(0.92), color: 'var(--ink-secondary)' }}
              >
                {deepening.contextInsight}
              </p>
            </div>
          )}

          {deepening?.wordStudy && (
            <div
              className="mt-5 pt-5"
              style={{ borderTop: '1px solid var(--border-hairline)' }}
            >
              <p
                className="mb-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase"
                style={{ color: 'var(--ink-muted)' }}
              >
                Palabra clave · {deepening.wordStudy.language}
              </p>
              <p
                className="font-editorial font-medium"
                style={{ ...scaled(1.06), color: 'var(--accent)' }}
              >
                {deepening.wordStudy.term}
              </p>
              <p
                className="mt-1 leading-[1.7]"
                style={{ ...scaled(0.92), color: 'var(--ink-secondary)' }}
              >
                {deepening.wordStudy.meaning}
              </p>
            </div>
          )}

          {deepening?.crossReferences && deepening.crossReferences.length > 0 && (
            <div
              className="mt-5 space-y-2.5 pt-5"
              style={{ borderTop: '1px solid var(--border-hairline)' }}
            >
              <p
                className="text-[10px] font-semibold tracking-[0.14em] uppercase"
                style={{ color: 'var(--ink-muted)' }}
              >
                Pasajes en diálogo
              </p>
              <ul className="space-y-2.5">
                {deepening.crossReferences.map((cr) => (
                  <li
                    key={cr.reference}
                    className="leading-[1.65]"
                    style={scaled(0.92)}
                  >
                    <span
                      className="font-medium"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {cr.reference}
                    </span>{' '}
                    <span style={{ color: 'var(--ink-secondary)' }}>
                      — {cr.connection}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* BLOQUE 3: Reflexión Pastoral y Teológica (+ Preguntas de Examen / Diario en 15/30/60m) */}
      <section
        id="section-reflection"
        aria-labelledby="block-reflection-heading"
        className="scroll-mt-20 space-y-4"
      >
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="block-reflection-heading"
            className="text-[11px] font-semibold tracking-[0.14em] uppercase"
            style={{ color: 'var(--accent)' }}
          >
            {duration === 5 ? 'Minuto 4 · Reflexión' : '03 · Reflexión y Examen Honesto'}
          </h2>
          <span className="text-[11px] tabular-nums" style={{ color: 'var(--ink-muted)' }}>
            {breakdown.reflection} min
          </span>
        </div>

        <p
          className="leading-[1.82]"
          style={{ ...scaled(1.01), color: 'var(--ink-secondary)' }}
        >
          {session.minute4_reflection}
        </p>

        {deepening?.journalingPrompts && deepening.journalingPrompts.length > 0 && (
          <div
            className="mt-2 space-y-2.5 rounded-xl p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <p
              className="text-[10px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: 'var(--ink-muted)' }}
            >
              Para pensar y escribir sin prisa
            </p>
            <ol className="list-decimal space-y-2 pl-5">
              {deepening.journalingPrompts.map((prompt) => (
                <li
                  key={prompt}
                  className="font-editorial leading-[1.65]"
                  style={{ ...scaled(1.03), color: 'var(--ink-primary)' }}
                >
                  {prompt}
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>

      {/* BLOQUE 4: Plan de Acción, Intercesión y Justicia Social */}
      <section
        id="section-action"
        aria-labelledby="block-action-heading"
        className="scroll-mt-20 space-y-4"
      >
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="block-action-heading"
            className="text-[11px] font-semibold tracking-[0.14em] uppercase"
            style={{ color: 'var(--accent)' }}
          >
            {duration === 5
              ? 'Minuto 5 · Acción y Justicia Social'
              : '04 · Acción, Intercesión y Justicia Social'}
          </h2>
          <span className="text-[11px] tabular-nums" style={{ color: 'var(--ink-muted)' }}>
            {breakdown.action} min
          </span>
        </div>

        <div
          className="space-y-5 rounded-xl p-6 sm:p-7"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="space-y-2.5">
            <p
              className="leading-[1.68] font-medium"
              style={{ ...scaled(1.03), color: 'var(--ink-primary)' }}
            >
              {session.minute5_action.task}
            </p>
            <p
              className="font-editorial leading-[1.62] italic"
              style={{ ...scaled(0.98), color: 'var(--ink-secondary)' }}
            >
              {session.minute5_action.socialJusticeAngle}
            </p>
          </div>

          {deepening?.intercessionGuide && (
            <div
              className="pt-4"
              style={{ borderTop: '1px solid var(--border-hairline)' }}
            >
              <p
                className="mb-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase"
                style={{ color: 'var(--ink-muted)' }}
              >
                Oración por tu prójimo
              </p>
              <p
                className="leading-[1.7]"
                style={{ ...scaled(0.92), color: 'var(--ink-secondary)' }}
              >
                {deepening.intercessionGuide}
              </p>
            </div>
          )}

          {/* Clean single checkbox — zero gamification */}
          <button
            id="daily-action-checkbox"
            type="button"
            role="checkbox"
            aria-checked={completed}
            onClick={onToggleCompleted}
            className="flex w-full cursor-pointer items-center gap-3.5 rounded-lg px-4 py-3.5 text-left transition-all duration-200"
            style={{
              backgroundColor: completed ? 'var(--done-soft)' : 'var(--bg-canvas)',
              border: completed
                ? '1px solid var(--done)'
                : '1px solid var(--border-strong)',
            }}
          >
            <span
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] transition-colors duration-200"
              style={{
                backgroundColor: completed ? 'var(--done)' : 'transparent',
                border: completed
                  ? '1px solid var(--done)'
                  : '1.5px solid var(--ink-muted)',
                color: '#11100F',
              }}
              aria-hidden="true"
            >
              {completed && <Check className="h-3.5 w-3.5 stroke-[2.75]" />}
            </span>
            <span
              className="font-medium transition-colors duration-200"
              style={{
                ...scaled(0.92),
                color: completed ? 'var(--done)' : 'var(--ink-primary)',
              }}
            >
              Acción de hoy completada
            </span>
          </button>

          {/* Optional discreet note / guided journal */}
          <div
            className="pt-1"
            style={{ borderTop: '1px solid var(--border-hairline)' }}
          >
            {!isExpandedNoteVisible ? (
              <button
                id="open-note-btn"
                type="button"
                onClick={() => setNoteOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 pt-2 text-xs transition-opacity hover:opacity-85"
                style={{ color: 'var(--ink-muted)' }}
              >
                <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Añadir nota breve (opcional)</span>
              </button>
            ) : (
              <div className="space-y-1.5 pt-2.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="daily-note-input"
                    className="text-[11px] font-medium"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    {duration >= 15
                      ? 'Diario personal de hoy (se guarda solo en tu dispositivo)'
                      : 'Nota personal de hoy (se guarda solo en tu dispositivo)'}
                  </label>
                  {note.trim().length > 0 && (
                    <span
                      className="text-[11px]"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      Guardada
                    </span>
                  )}
                </div>
                <textarea
                  id="daily-note-input"
                  rows={duration >= 30 ? 4 : 2}
                  value={note}
                  onChange={(e) => onChangeNote(e.target.value)}
                  placeholder={
                    duration >= 15
                      ? 'Responde alguna de las preguntas de hoy o escribe tu propia oración...'
                      : 'Una oración corta, un nombre, o algo que no quieras olvidar hoy...'
                  }
                  className="w-full resize-y rounded-lg px-3.5 py-2.5 leading-relaxed transition-colors"
                  style={{
                    ...scaled(0.92),
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border-hairline)',
                    color: 'var(--ink-primary)',
                  }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Smart YouTube links (Teaching + optional Worship song for 15/30/60m) */}
        <div className="space-y-2.5">
          {worshipUrl && deepening?.worshipSongQuery && (
            <a
              id="youtube-worship-link"
              href={worshipUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-4 rounded-xl px-5 py-3.5 transition-colors duration-200"
              style={{
                backgroundColor: 'transparent',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <div className="flex min-w-0 items-center gap-3">
                <Music
                  className="h-4 w-4 shrink-0"
                  style={{ color: 'var(--accent)' }}
                  aria-hidden="true"
                />
                <div className="min-w-0 space-y-0.5">
                  <p
                    className="text-xs font-medium"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    Adoración sugerida para acompañar este tiempo
                  </p>
                  <p
                    className="truncate text-xs"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    Buscar: «{deepening.worshipSongQuery}»
                  </p>
                </div>
              </div>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                style={{ color: 'var(--accent)' }}
                aria-hidden="true"
              />
            </a>
          )}

          <a
            id="youtube-deepdive-link"
            href={youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-4 rounded-xl px-5 py-4 transition-colors duration-200"
            style={{
              backgroundColor: 'transparent',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <div className="min-w-0 space-y-0.5">
              <p
                className="text-xs font-medium"
                style={{ color: 'var(--ink-primary)' }}
              >
                {duration === 60
                  ? 'Prédica recomendada para tu retiro · Ver en YouTube'
                  : 'Si tienes unos minutos extra · Profundizar en YouTube'}
              </p>
              <p
                className="truncate text-xs"
                style={{ color: 'var(--ink-muted)' }}
              >
                Buscar: «{session.youtubeSearchQuery}»
              </p>
            </div>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              style={{ color: 'var(--accent)' }}
              aria-hidden="true"
            />
          </a>
        </div>
      </section>
    </article>
  );
}
