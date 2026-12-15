import { describe, expect, it } from 'vitest';
import { newGame, saveRound, type PlayerEntry } from '@/lib/game';
import {
  addEntry,
  entryFromGame,
  exportJson,
  exportText,
  loadHistory,
  playerStats,
  saveHistory,
  type HistoryEntry,
} from '@/lib/history';

const entry = (
  id: string,
  players: string[],
  totals: number[],
  winners: string[],
): HistoryEntry => ({
  id,
  date: '2026-12-15T20:30:00.000Z',
  players,
  totals,
  winners,
});

describe('history', () => {
  it('builds an entry from a game with totals and winners', () => {
    const game = saveRound(newGame(['Ana', 'Luis'], 30), [
      { outcome: 'hand', hand: { K: 2 } },
      { outcome: 'out', hand: {} },
    ] as PlayerEntry[]);
    const e = entryFromGame(game, new Date('2026-12-15T20:30:00Z'));
    expect(e.players).toEqual(['Ana', 'Luis']);
    expect(e.totals).toEqual([20, 0]);
    expect(e.winners).toEqual(['Luis']);
    expect(e.id).toBe(game.id);
  });

  it('replaces an entry with the same id and puts the newest first', () => {
    const a = entry('1', ['Ana', 'Luis'], [5, 9], ['Ana']);
    const b = entry('2', ['Ana', 'Luis'], [9, 5], ['Luis']);
    const corrected = entry('1', ['Ana', 'Luis'], [9, 9], ['Ana', 'Luis']);
    const h = addEntry(addEntry([], a), b);
    expect(h.map((x) => x.id)).toEqual(['2', '1']);
    expect(addEntry(h, corrected).map((x) => x.id)).toEqual(['1', '2']);
    expect(addEntry(h, corrected)).toHaveLength(2);
  });

  it('counts games and wins per player ignoring case', () => {
    const h = [
      entry('1', ['Ana', 'Luis'], [5, 9], ['Ana']),
      entry('2', ['ana', 'Eva'], [1, 9], ['ana']),
      entry('3', ['Luis', 'Eva'], [4, 4], ['Luis', 'Eva']),
    ];
    const stats = playerStats(h);
    expect(stats.find((s) => s.name === 'Ana')).toMatchObject({ games: 2, wins: 2 });
    expect(stats.find((s) => s.name === 'Luis')).toMatchObject({ games: 2, wins: 1 });
    expect(stats[0].name).toBe('Ana');
  });

  it('saves, loads and ignores broken data', () => {
    const h = [entry('1', ['Ana', 'Luis'], [5, 9], ['Ana'])];
    saveHistory(h);
    expect(loadHistory()).toEqual(h);
    window.localStorage.setItem('continental-history-v1', '[{"x":1}, 3]');
    expect(loadHistory()).toEqual([]);
    window.localStorage.setItem('continental-history-v1', 'not json');
    expect(loadHistory()).toEqual([]);
    saveHistory([]);
    expect(window.localStorage.getItem('continental-history-v1')).toBeNull();
  });

  it('exports readable text and JSON', () => {
    const h = [entry('1', ['Ana', 'Luis'], [5, 9], ['Ana'])];
    expect(exportText(h)).toContain('- Ana: 1 de 1 partidas');
    expect(exportText(h)).toContain('Ganó Ana · Ana 5, Luis 9');
    expect(JSON.parse(exportJson(h)).games).toEqual(h);
  });
});
