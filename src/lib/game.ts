/**
 * Pure game logic for the Continental helper: rounds, scoring and turns.
 * No React and no side effects, so it is easy to test.
 */

// ---------- cards and points ----------

export type Rank =
  '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A' | 'JOKER';

export const RANKS: Rank[] = [
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  'J',
  'Q',
  'K',
  'A',
  'JOKER',
];

export const CARD_POINTS: Record<Rank, number> = {
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
  '6': 6,
  '7': 7,
  '8': 8,
  '9': 9,
  '10': 10,
  J: 10,
  Q: 10,
  K: 10,
  A: 20,
  JOKER: 50,
};

/** Points for going out in one go, with no extra cards to place. */
export const OUT_ALL_POINTS = -10;

export type HandCounts = Partial<Record<Rank, number>>;

export function rankLabel(rank: Rank): string {
  return rank === 'JOKER' ? '🃏' : rank;
}

export function handPoints(hand: HandCounts): number {
  return RANKS.reduce((sum, rank) => sum + (hand[rank] ?? 0) * CARD_POINTS[rank], 0);
}

export function handSize(hand: HandCounts): number {
  return RANKS.reduce((sum, rank) => sum + (hand[rank] ?? 0), 0);
}

// ---------- rounds ----------

export interface RoundInfo {
  number: number;
  cards: number;
  goal: string;
}

/** Objective of each round. Edit here if your family plays it differently. */
export const ROUNDS: RoundInfo[] = [
  { number: 1, cards: 6, goal: '2 tríos' },
  { number: 2, cards: 7, goal: '1 trío y 1 escalera de 4' },
  { number: 3, cards: 8, goal: '2 escaleras de 4' },
  { number: 4, cards: 9, goal: '3 tríos' },
  { number: 5, cards: 10, goal: '2 tríos y 1 escalera de 4' },
  { number: 6, cards: 11, goal: '1 trío y 2 escaleras de 4' },
  { number: 7, cards: 12, goal: '3 escaleras de 4, sin que sobre ninguna carta' },
];

// ---------- one round's result ----------

/**
 * hand   – still holding cards: their points are added.
 * out    – went out normally: 0 points.
 * outAll – went out laying everything down at once: −10 points.
 */
export type Outcome = 'hand' | 'out' | 'outAll';

export interface PlayerEntry {
  outcome: Outcome;
  hand: HandCounts;
}

export function emptyEntries(playerCount: number): PlayerEntry[] {
  return Array.from({ length: playerCount }, () => ({ outcome: 'hand' as Outcome, hand: {} }));
}

export function entryPoints(entry: PlayerEntry): number {
  if (entry.outcome === 'out') return 0;
  if (entry.outcome === 'outAll') return OUT_ALL_POINTS;
  return handPoints(entry.hand);
}

/** Exactly one player closes each round. Returns an error message or null. */
export function validateRound(entries: PlayerEntry[]): string | null {
  const closers = entries.filter((e) => e.outcome !== 'hand').length;
  if (closers === 0) return 'Indica quién cerró la ronda.';
  if (closers > 1) return 'Solo un jugador puede cerrar la ronda.';
  return null;
}

export function roundPoints(entries: PlayerEntry[]): number[] {
  return entries.map(entryPoints);
}

export function totals(rounds: (PlayerEntry[] | null)[], playerCount: number): number[] {
  const sums = new Array<number>(playerCount).fill(0);
  for (const round of rounds) {
    if (!round) continue;
    round.forEach((entry, i) => {
      sums[i] += entryPoints(entry);
    });
  }
  return sums;
}

/** Indexes of the players with the fewest points (several when tied). */
export function leaders(sums: number[]): number[] {
  if (sums.length === 0) return [];
  const min = Math.min(...sums);
  return sums.flatMap((s, i) => (s === min ? [i] : []));
}

// ---------- game state ----------

export type Phase = 'turns' | 'count' | 'board';

export interface GameState {
  /** Identifies the game in the history. Missing in games saved by older versions. */
  id?: string;
  players: string[];
  secondsPerTurn: number;
  sound: boolean;
  /** 0-based index into ROUNDS. */
  roundIndex: number;
  /** Index of the player whose turn it is. */
  current: number;
  phase: Phase;
  rounds: (PlayerEntry[] | null)[];
}

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 10;
export const MIN_SECONDS = 10;
export const MAX_SECONDS = 300;

export function cleanNames(names: string[]): string[] {
  return names.map((n, i) => n.trim().slice(0, 20) || `Jugador ${i + 1}`);
}

/**
 * Players from the setup form: blank fields are ignored as long as at least two
 * players were named; otherwise blanks get a default name.
 */
export function playersFromInputs(inputs: string[]): string[] {
  const named = inputs.map((n) => n.trim()).filter((n) => n !== '');
  return named.length >= MIN_PLAYERS ? cleanNames(named) : cleanNames(inputs);
}

export function clampSeconds(value: number): number {
  if (!Number.isFinite(value)) return 30;
  return Math.min(MAX_SECONDS, Math.max(MIN_SECONDS, Math.round(value)));
}

export function newGame(names: string[], secondsPerTurn: number): GameState {
  return {
    id: Date.now().toString(36),
    players: cleanNames(names),
    secondsPerTurn: clampSeconds(secondsPerTurn),
    sound: true,
    roundIndex: 0,
    current: 0,
    phase: 'turns',
    rounds: ROUNDS.map(() => null),
  };
}

export function isLastRound(state: GameState): boolean {
  return state.roundIndex >= ROUNDS.length - 1;
}

export function isFinished(state: GameState): boolean {
  return state.phase === 'board' && isLastRound(state) && state.rounds[state.roundIndex] !== null;
}

export function nextPlayer(state: GameState): GameState {
  return { ...state, current: (state.current + 1) % state.players.length };
}

export function goToCount(state: GameState): GameState {
  return { ...state, phase: 'count' };
}

export function backToTurns(state: GameState): GameState {
  return { ...state, phase: 'turns' };
}

export function saveRound(state: GameState, entries: PlayerEntry[]): GameState {
  const rounds = state.rounds.slice();
  rounds[state.roundIndex] = entries;
  return { ...state, rounds, phase: 'board' };
}

/** The player to the left of last round's starter begins the next round. */
export function nextRound(state: GameState): GameState {
  if (isLastRound(state)) return state;
  const roundIndex = state.roundIndex + 1;
  return {
    ...state,
    roundIndex,
    current: roundIndex % state.players.length,
    phase: 'turns',
  };
}

// ---------- persistence ----------

export const STORAGE_KEY = 'continental-game-v1';

export function loadGame(): GameState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return parseGame(JSON.parse(raw));
  } catch {
    return null;
  }
}

/** Checks that stored data really is a game; null when it is not. */
export function parseGame(value: unknown): GameState | null {
  if (!value || typeof value !== 'object') return null;
  const g = value as Partial<GameState>;
  const ok =
    Array.isArray(g.players) &&
    g.players.length >= MIN_PLAYERS &&
    typeof g.secondsPerTurn === 'number' &&
    typeof g.roundIndex === 'number' &&
    g.roundIndex >= 0 &&
    g.roundIndex < ROUNDS.length &&
    typeof g.current === 'number' &&
    Array.isArray(g.rounds) &&
    g.rounds.length === ROUNDS.length &&
    (g.phase === 'turns' || g.phase === 'count' || g.phase === 'board');
  return ok ? (g as GameState) : null;
}

export function saveGame(state: GameState | null): void {
  try {
    if (state) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage may be unavailable (private mode): the game still works */
  }
}
