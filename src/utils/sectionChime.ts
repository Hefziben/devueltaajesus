/**
 * Plays a soft, warm singing-bowl chime using the Web Audio API
 * (zero external audio files, works 100% offline).
 * Also triggers a gentle vibration on Android devices when available.
 */
export function playGentleChime(isFinal = false): void {
  if (typeof window === 'undefined') return;

  // Subtle haptic feedback on Android
  try {
    if ('vibrate' in navigator) {
      navigator.vibrate(isFinal ? [90, 70, 120] : [70]);
    }
  } catch {
    // Ignore unsupported vibration environments
  }

  // Soft Web Audio chime
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = isFinal ? [523.25, 659.25] : [587.33]; // C5 -> E5 on finish, D5 on section transition

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.22;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.11, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.35);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 1.4);
    });

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 2000);
  } catch {
    // Ignore autoplay restrictions gracefully
  }
}
