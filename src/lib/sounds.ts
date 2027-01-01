// Synthesized subtle chess piece sounds using Web Audio API (no external assets)

type SoundKind = 'move' | 'capture' | 'check' | 'castle' | 'success' | 'error';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playChessSound(kind: SoundKind, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playTone = (
    freq: number,
    endFreq: number,
    duration: number,
    volume: number,
    type: OscillatorType = 'triangle',
    delay = 0
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + delay);
    osc.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 20), now + delay + duration);

    gain.gain.setValueAtTime(0.001, now + delay);
    gain.gain.linearRampToValueAtTime(volume, now + delay + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + delay);
    osc.stop(now + delay + duration + 0.01);
  };

  switch (kind) {
    case 'move':
      // Crisp wooden click
      playTone(210, 88, 0.075, 0.14, 'triangle');
      playTone(540, 180, 0.028, 0.05, 'sine');
      break;
    case 'capture':
      // Slightly heavier wooden thud + snap
      playTone(170, 58, 0.11, 0.2, 'sawtooth');
      playTone(420, 130, 0.055, 0.1, 'triangle', 0.015);
      break;
    case 'castle':
      // Double click
      playTone(210, 92, 0.065, 0.12, 'triangle', 0);
      playTone(230, 96, 0.07, 0.13, 'triangle', 0.085);
      break;
    case 'check':
      // Crisp alert ping
      playTone(320, 110, 0.08, 0.14, 'triangle');
      playTone(660, 520, 0.12, 0.09, 'sine', 0.02);
      break;
    case 'success':
      playTone(523.25, 523.25, 0.1, 0.08, 'sine', 0);
      playTone(659.25, 659.25, 0.14, 0.08, 'sine', 0.075);
      break;
    case 'error':
      playTone(220, 165, 0.14, 0.09, 'triangle', 0);
      break;
  }
}
