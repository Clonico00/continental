/**
 * Countdown timer based on timestamps, not on counting ticks, so it stays
 * correct even if the phone throttles timers while the screen is dimmed.
 */

export interface TimerState {
  /** Total length in ms. */
  total: number;
  /** Time left in ms while paused or finished. */
  remaining: number;
  /** When it will reach zero, or null while paused. */
  endAt: number | null;
}

export function createTimer(seconds: number): TimerState {
  const total = seconds * 1000;
  return { total, remaining: total, endAt: null };
}

export function startTimer(timer: TimerState, now: number): TimerState {
  if (timer.endAt !== null || timer.remaining <= 0) return timer;
  return { ...timer, endAt: now + timer.remaining };
}

export function pauseTimer(timer: TimerState, now: number): TimerState {
  if (timer.endAt === null) return timer;
  return { ...timer, remaining: Math.max(0, timer.endAt - now), endAt: null };
}

/** Advance to `now`. Returns the same object when nothing changed. */
export function tickTimer(timer: TimerState, now: number): TimerState {
  if (timer.endAt === null) return timer;
  const remaining = Math.max(0, timer.endAt - now);
  if (remaining === 0) return { ...timer, remaining: 0, endAt: null };
  return remaining === timer.remaining ? timer : { ...timer, remaining };
}

export function isRunning(timer: TimerState): boolean {
  return timer.endAt !== null;
}

export function isExpired(timer: TimerState): boolean {
  return timer.endAt === null && timer.remaining <= 0;
}

/** Time left in ms at `now`, whether running or paused. */
export function timeLeft(timer: TimerState, now: number): number {
  return timer.endAt === null ? timer.remaining : Math.max(0, timer.endAt - now);
}

/** Whole seconds shown on the clock (rounds up, so 0 means really over). */
export function secondsShown(ms: number): number {
  return Math.ceil(ms / 1000);
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
