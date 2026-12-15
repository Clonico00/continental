import { describe, it, expect } from 'vitest';
import {
  createTimer,
  formatClock,
  isExpired,
  isRunning,
  pauseTimer,
  secondsShown,
  startTimer,
  tickTimer,
  timeLeft,
} from '@/lib/timer';

describe('timer', () => {
  it('starts paused with the full time', () => {
    const t = createTimer(30);
    expect(t.total).toBe(30000);
    expect(isRunning(t)).toBe(false);
    expect(timeLeft(t, 1000)).toBe(30000);
  });

  it('counts down from the clock, not from ticks', () => {
    let t = startTimer(createTimer(30), 1000);
    expect(isRunning(t)).toBe(true);
    // the phone slept for 12 s without a single tick
    t = tickTimer(t, 13000);
    expect(timeLeft(t, 13000)).toBe(18000);
    expect(secondsShown(timeLeft(t, 13000))).toBe(18);
  });

  it('pauses and resumes keeping the time that was left', () => {
    let t = startTimer(createTimer(30), 0);
    t = pauseTimer(t, 10000);
    expect(isRunning(t)).toBe(false);
    expect(t.remaining).toBe(20000);
    // time passing while paused changes nothing
    expect(tickTimer(t, 90000)).toBe(t);
    t = startTimer(t, 100000);
    expect(timeLeft(t, 105000)).toBe(15000);
  });

  it('expires at zero and stays there', () => {
    let t = startTimer(createTimer(10), 0);
    t = tickTimer(t, 10000);
    expect(isExpired(t)).toBe(true);
    expect(isRunning(t)).toBe(false);
    expect(startTimer(t, 20000)).toBe(t);
    expect(timeLeft(t, 99999)).toBe(0);
  });

  it('shows whole seconds and formats the clock', () => {
    expect(secondsShown(29001)).toBe(30);
    expect(secondsShown(1)).toBe(1);
    expect(secondsShown(0)).toBe(0);
    expect(formatClock(30)).toBe('0:30');
    expect(formatClock(75)).toBe('1:15');
    expect(formatClock(9)).toBe('0:09');
    expect(formatClock(-3)).toBe('0:00');
  });
});
