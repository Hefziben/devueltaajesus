import { useEffect, useRef, useState } from 'react';
import { Headphones, Loader2, Pause, Play, Square } from 'lucide-react';
import type { DevotionalSession } from '../types/devotional';
import {
  fetchNeuralAudioUrl,
  getSavedVoiceChoice,
  saveVoiceChoice,
  speakWithDeviceVoices,
  type AudioEngineSource,
  type AudioPlaybackState,
  type PanamaVoiceChoice,
} from '../services/ttsService';

interface AudioReaderBarProps {
  session: DevotionalSession;
}

export function AudioReaderBar({ session }: AudioReaderBarProps) {
  const [voice, setVoice] = useState<PanamaVoiceChoice>(() => getSavedVoiceChoice());
  const [state, setState] = useState<AudioPlaybackState>('idle');
  const [engine, setEngine] = useState<AudioEngineSource>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopDeviceRef = useRef<(() => void) | null>(null);

  const stopAll = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (stopDeviceRef.current) {
      stopDeviceRef.current();
      stopDeviceRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setState('idle');
    setEngine(null);
  };

  // Stop playback cleanly when switching devotional/day/focus/unmounting
  useEffect(() => {
    return () => {
      stopAll();
    };
  }, [session.date, session.focus, session.title]);

  const handleSelectVoice = (nextVoice: PanamaVoiceChoice) => {
    if (nextVoice === voice) return;
    stopAll();
    setVoice(nextVoice);
    saveVoiceChoice(nextVoice);
  };

  const handleTogglePlay = async () => {
    if (state === 'loading') return;

    // Pause active playback
    if (state === 'playing') {
      if (engine === 'neural' && audioRef.current) {
        audioRef.current.pause();
        setState('paused');
        return;
      }
      if (engine === 'device' && 'speechSynthesis' in window) {
        window.speechSynthesis.pause();
        setState('paused');
        return;
      }
    }

    // Resume paused playback
    if (state === 'paused') {
      if (engine === 'neural' && audioRef.current) {
        await audioRef.current.play().catch(() => {});
        setState('playing');
        return;
      }
      if (engine === 'device' && 'speechSynthesis' in window) {
        window.speechSynthesis.resume();
        setState('playing');
        return;
      }
    }

    // Start fresh playback: try Panama neural voice (/api/tts) first
    setState('loading');
    const neuralUrl = await fetchNeuralAudioUrl(session, voice);

    if (neuralUrl) {
      const audio = new Audio(neuralUrl);
      audioRef.current = audio;
      setEngine('neural');

      audio.onended = () => {
        setState('idle');
      };
      audio.onerror = () => {
        stopAll();
      };

      try {
        await audio.play();
        setState('playing');
        return;
      } catch {
        stopAll();
      }
    }

    // Fallback: best natural Spanish/Panama voice on device
    setEngine('device');
    stopDeviceRef.current = speakWithDeviceVoices(session, voice, {
      onStart: () => setState('playing'),
      onEnd: () => {
        setState('idle');
        setEngine(null);
      },
      onError: () => {
        setState('idle');
        setEngine(null);
      },
    });
  };

  const isActive = state === 'playing' || state === 'paused';

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl px-4 py-2.5"
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-hairline)',
      }}
    >
      <div className="flex items-center gap-2.5">
        <button
          id="audio-reader-toggle-btn"
          type="button"
          onClick={() => void handleTogglePlay()}
          disabled={state === 'loading'}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-85 disabled:cursor-wait disabled:opacity-70"
          style={{
            backgroundColor: isActive ? 'var(--accent-soft)' : 'var(--bg-canvas)',
            border: isActive
              ? '1px solid var(--accent)'
              : '1px solid var(--border-strong)',
            color: isActive ? 'var(--accent)' : 'var(--ink-primary)',
          }}
          aria-label={
            state === 'playing'
              ? 'Pausar lectura en voz alta'
              : 'Escuchar devocional de hoy'
          }
        >
          {state === 'loading' ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : state === 'playing' ? (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>
            {state === 'loading'
              ? 'Preparando voz...'
              : state === 'playing'
                ? 'Pausar'
                : state === 'paused'
                  ? 'Continuar'
                  : 'Escuchar'}
          </span>
        </button>

        {isActive && (
          <button
            id="audio-reader-stop-btn"
            type="button"
            onClick={stopAll}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-opacity hover:opacity-80"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              border: '1px solid var(--border-hairline)',
              color: 'var(--ink-muted)',
            }}
            aria-label="Detener audio"
            title="Detener audio"
          >
            <Square className="h-3 w-3" aria-hidden="true" />
          </button>
        )}

        {engine && (
          <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            {engine === 'neural' ? 'Voz neuronal · Panamá' : 'Voz del dispositivo'}
          </span>
        )}
      </div>

      {/* Discreet Panama voice preference selector */}
      <div className="flex items-center gap-1.5">
        <Headphones
          className="h-3.5 w-3.5 shrink-0"
          style={{ color: 'var(--ink-muted)' }}
          aria-hidden="true"
        />
        <div
          className="inline-flex items-center gap-1"
          role="group"
          aria-label="Voz de Panamá"
        >
          {(
            [
              { id: 'roberto', label: 'Roberto (PA)' },
              { id: 'margarita', label: 'Margarita (PA)' },
            ] as const
          ).map((opt) => {
            const selected = voice === opt.id;
            return (
              <button
                key={opt.id}
                id={`voice-option-${opt.id}`}
                type="button"
                onClick={() => handleSelectVoice(opt.id)}
                aria-pressed={selected}
                className="cursor-pointer rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors"
                style={{
                  backgroundColor: selected ? 'var(--bg-subtle)' : 'transparent',
                  color: selected ? 'var(--ink-primary)' : 'var(--ink-muted)',
                  border: selected
                    ? '1px solid var(--border-strong)'
                    : '1px solid transparent',
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
