import { describe, it, expect } from 'vitest';
import {
  CARD_POINTS,
  ROUNDS,
  OUT_ALL_POINTS,
  backToTurns,
  cleanNames,
  clampSeconds,
  emptyEntries,
  entryPoints,
  goToCount,
  handPoints,
  handSize,
  isFinished,
  isLastRound,
  leaders,
  loadGame,
  newGame,
  playersFromInputs,
  nextPlayer,
  nextRound,
  roundPoints,
  saveGame,
  saveRound,
  totals,
  validateRound,
  type PlayerEntry,
} from '@/lib/game';

describe('card points', () => {
  it('follows the family rules', () => {
    expect(CARD_POINTS['2']).toBe(2);
    expect(CARD_POINTS['9']).toBe(9);
    expect(CARD_POINTS['10']).toBe(10);
    expect(CARD_POINTS.J).toBe(10);
    expect(CARD_POINTS.Q).toBe(10);
    expect(CARD_POINTS.K).toBe(10);
    expect(CARD_POINTS.A).toBe(20);
    expect(CARD_POINTS.JOKER).toBe(50);
  });

  it('adds up a hand, also with repeated cards from several decks', () => {
    expect(handPoints({})).toBe(0);
    expect(handPoints({ '2': 1, '3': 1 })).toBe(5);
    // two kings + two aces + a joker + three 7s
    expect(handPoints({ K: 2, A: 2, JOKER: 1, '7': 3 })).toBe(20 + 40 + 50 + 21);
    expect(handSize({ K: 2, A: 2, JOKER: 1, '7': 3 })).toBe(8);
  });
});

describe('rounds', () => {
  it('start at 6 cards and end at 12', () => {
    expect(ROUNDS[0].cards).toBe(6);
    expect(ROUNDS[ROUNDS.length - 1].cards).toBe(12);
    ROUNDS.forEach((r, i) => {
      expect(r.number).toBe(i + 1);
      expect(r.cards).toBe(6 + i);
    });
  });

  it('has the objectives of the first three rounds', () => {
    expect(ROUNDS[0].goal).toBe('2 tríos');
    expect(ROUNDS[1].goal).toBe('1 trío y 1 escalera de 4');
    expect(ROUNDS[2].goal).toBe('2 escaleras de 4');
  });
});

describe('scoring a round', () => {
  const hand = (hand: PlayerEntry['hand']): PlayerEntry => ({ outcome: 'hand', hand });

  it('adds hand points for players still holding cards', () => {
    expect(entryPoints(hand({ A: 1, '5': 2 }))).toBe(30);
  });

  it('gives 0 to whoever closes and −10 if they laid everything down at once', () => {
    expect(entryPoints({ outcome: 'out', hand: { K: 3 } })).toBe(0);
    expect(entryPoints({ outcome: 'outAll', hand: {} })).toBe(OUT_ALL_POINTS);
    expect(OUT_ALL_POINTS).toBe(-10);
  });

  it('requires exactly one player to close', () => {
    expect(validateRound(emptyEntries(3))).toMatch(/quién cerró/);
    const two: PlayerEntry[] = [
      { outcome: 'out', hand: {} },
      { outcome: 'outAll', hand: {} },
      hand({}),
    ];
    expect(validateRound(two)).toMatch(/Solo un jugador/);
    const one: PlayerEntry[] = [{ outcome: 'out', hand: {} }, hand({ '4': 1 }), hand({})];
    expect(validateRound(one)).toBeNull();
  });

  it('turns entries into points per player', () => {
    const entries: PlayerEntry[] = [
      { outcome: 'outAll', hand: {} },
      hand({ JOKER: 1, '3': 1 }),
      hand({ Q: 1 }),
    ];
    expect(roundPoints(entries)).toEqual([-10, 53, 10]);
  });
});

describe('totals and leaders', () => {
  it('sums rounds, skipping those not played yet', () => {
    const r1: PlayerEntry[] = [
      { outcome: 'out', hand: {} },
      { outcome: 'hand', hand: { '5': 2 } },
    ];
    const r2: PlayerEntry[] = [
      { outcome: 'hand', hand: { A: 1 } },
      { outcome: 'outAll', hand: {} },
    ];
    expect(totals([r1, r2, null], 2)).toEqual([20, 0]);
  });

  it('the winner is whoever has the fewest points, with ties', () => {
    expect(leaders([30, 12, 45])).toEqual([1]);
    expect(leaders([5, 5, 9])).toEqual([0, 1]);
    expect(leaders([-10, 0])).toEqual([0]);
    expect(leaders([])).toEqual([]);
  });
});

describe('players from the form', () => {
  it('ignores blank fields when at least two players are named', () => {
    expect(playersFromInputs(['Ana', 'Luis', ''])).toEqual(['Ana', 'Luis']);
    expect(playersFromInputs(['', 'Ana', '  ', 'Luis', 'Eva'])).toEqual(['Ana', 'Luis', 'Eva']);
  });

  it('keeps default names when fewer than two were typed', () => {
    expect(playersFromInputs(['', '', ''])).toEqual(['Jugador 1', 'Jugador 2', 'Jugador 3']);
    expect(playersFromInputs(['Ana', '', ''])).toEqual(['Ana', 'Jugador 2', 'Jugador 3']);
  });
});

describe('game flow', () => {
  it('cleans names and clamps the turn time', () => {
    expect(cleanNames(['  Ana ', '', 'x'.repeat(40)])).toEqual([
      'Ana',
      'Jugador 2',
      'x'.repeat(20),
    ]);
    expect(clampSeconds(5)).toBe(10);
    expect(clampSeconds(1000)).toBe(300);
    expect(clampSeconds(NaN)).toBe(30);
    expect(clampSeconds(45.4)).toBe(45);
  });

  it('starts at round 1 with player 1', () => {
    const g = newGame(['Ana', 'Luis', 'Eva'], 30);
    expect(g.roundIndex).toBe(0);
    expect(g.current).toBe(0);
    expect(g.phase).toBe('turns');
    expect(g.rounds.every((r) => r === null)).toBe(true);
  });

  it('passes the turn round the table', () => {
    let g = newGame(['Ana', 'Luis', 'Eva'], 30);
    g = nextPlayer(g);
    expect(g.current).toBe(1);
    g = nextPlayer(nextPlayer(g));
    expect(g.current).toBe(0);
  });

  it('moves between turns, counting and the board', () => {
    let g = newGame(['Ana', 'Luis'], 30);
    g = goToCount(g);
    expect(g.phase).toBe('count');
    g = backToTurns(g);
    expect(g.phase).toBe('turns');
    const entries: PlayerEntry[] = [
      { outcome: 'out', hand: {} },
      { outcome: 'hand', hand: { K: 1 } },
    ];
    g = saveRound(g, entries);
    expect(g.phase).toBe('board');
    expect(g.rounds[0]).toEqual(entries);
  });

  it('rotates who starts each round', () => {
    let g = newGame(['Ana', 'Luis', 'Eva'], 30);
    const starters: number[] = [g.current];
    for (let i = 1; i < ROUNDS.length; i++) {
      g = nextRound(saveRound(g, emptyEntries(3)));
      starters.push(g.current);
    }
    expect(starters).toEqual([0, 1, 2, 0, 1, 2, 0]);
  });

  it('finishes after the last round', () => {
    let g = newGame(['Ana', 'Luis'], 30);
    for (let i = 0; i < ROUNDS.length - 1; i++) g = nextRound(saveRound(g, emptyEntries(2)));
    expect(isLastRound(g)).toBe(true);
    expect(isFinished(g)).toBe(false);
    g = saveRound(g, emptyEntries(2));
    expect(isFinished(g)).toBe(true);
    expect(nextRound(g)).toBe(g);
  });
});

describe('persistence', () => {
  it('saves and restores a game', () => {
    const g = nextPlayer(newGame(['Ana', 'Luis'], 45));
    saveGame(g);
    expect(loadGame()).toEqual(g);
    saveGame(null);
    expect(loadGame()).toBeNull();
  });

  it('ignores corrupt data', () => {
    window.localStorage.setItem('continental-game-v1', '{"players":["a"]}');
    expect(loadGame()).toBeNull();
    window.localStorage.setItem('continental-game-v1', 'not json');
    expect(loadGame()).toBeNull();
  });
});
