// Subtle Web Audio synthesizer for soft tasbih taps and gentle spiritual chimes.
// Works completely offline with zero external audio dependencies.

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function playTasbihTap(accent = false): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(accent ? 660 : 420, now);
  osc.frequency.exponentialRampToValueAtTime(accent ? 440 : 180, now + (accent ? 0.16 : 0.06));

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(accent ? 0.09 : 0.045, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + (accent ? 0.28 : 0.09));

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + (accent ? 0.3 : 0.1));
}

export function playPhaseCompleteChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99]; // calm C5-E5-G5 harmonic chime

  notes.forEach((freq, idx) => {
    const start = now + idx * 0.12;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.08, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.95);
  });
}

export function playAlarmChimeOnce(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Peaceful, dignified spiritual chime pattern (D4 -> A4 -> F#5 -> A4)
  const sequence = [
    { freq: 293.66, time: 0, dur: 1.4, vol: 0.11 },
    { freq: 440.0, time: 0.35, dur: 1.3, vol: 0.1 },
    { freq: 587.33, time: 0.72, dur: 1.6, vol: 0.09 },
    { freq: 440.0, time: 1.25, dur: 1.5, vol: 0.08 },
  ];

  sequence.forEach((n) => {
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(n.freq, now + n.time);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(n.freq * 2, now + n.time);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.015, now + n.time);

    gain.gain.setValueAtTime(0.0001, now + n.time);
    gain.gain.linearRampToValueAtTime(n.vol, now + n.time + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + n.time + n.dur);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + n.time);
    overtone.start(now + n.time);
    osc.stop(now + n.time + n.dur + 0.05);
    overtone.stop(now + n.time + n.dur + 0.05);
  });
}

export function triggerHaptic(pattern: number | number[] = 16): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // ignore if unsupported by browser
    }
  }
}
