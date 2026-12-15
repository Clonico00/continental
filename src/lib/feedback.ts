/** Sound and vibration. Everything fails silently on devices without support. */

let ctx: AudioContext | null = null;

type AudioCtor = typeof AudioContext;

/** Browsers only allow sound after a tap: call this from a button handler. */
export function unlockAudio(): void {
  try {
    const w = window as unknown as { AudioContext?: AudioCtor; webkitAudioContext?: AudioCtor };
    const Ctor = w.AudioContext ?? w.webkitAudioContext;
    if (!Ctor) return;
    if (!ctx) ctx = new Ctor();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    /* no audio available */
  }
}

function beep(frequency: number, durationMs: number, delayMs = 0, volume = 0.25): void {
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delayMs / 1000;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationMs / 1000 + 0.02);
  } catch {
    /* ignore */
  }
}

export function playTick(): void {
  beep(880, 90, 0, 0.18);
}

export function playAlarm(): void {
  beep(660, 220, 0);
  beep(660, 220, 300);
  beep(880, 520, 600);
}

export function vibrate(pattern: number | number[]): void {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(pattern);
  } catch {
    /* ignore */
  }
}
