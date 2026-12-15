import { ROUNDS, parseGame, type GameState } from '@/lib/game';

/** Games put on hold with "Guardar y salir", kept only on this device. */
export const PAUSED_KEY = 'continental-paused-v1';
export const MAX_PAUSED = 10;

export interface PausedGame {
  id: string;
  /** ISO date it was put on hold. */
  savedAt: string;
  game: GameState;
}

export function pausedId(game: GameState): string {
  return game.id ?? `${game.players.join('|')}#${game.roundIndex}`;
}

/** Adds the game (or replaces the one with the same id). Newest first. */
export function addPaused(
  list: PausedGame[],
  game: GameState,
  now: Date = new Date(),
): PausedGame[] {
  const id = pausedId(game);
  const rest = list.filter((p) => p.id !== id);
  return [{ id, savedAt: now.toISOString(), game }, ...rest].slice(0, MAX_PAUSED);
}

export function removePaused(list: PausedGame[], id: string): PausedGame[] {
  return list.filter((p) => p.id !== id);
}

/** One line for the list: "Ana, Luis · Ronda 3 de 7". */
export function describePaused(p: PausedGame): string {
  return `${p.game.players.join(', ')} · Ronda ${p.game.roundIndex + 1} de ${ROUNDS.length}`;
}

export function loadPaused(): PausedGame[] {
  try {
    const raw = window.localStorage.getItem(PAUSED_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((p: Partial<PausedGame>) => {
      const game = parseGame(p?.game);
      return game && typeof p.id === 'string' && typeof p.savedAt === 'string'
        ? [{ id: p.id, savedAt: p.savedAt, game }]
        : [];
    });
  } catch {
    return [];
  }
}

export function savePaused(list: PausedGame[]): void {
  try {
    if (list.length === 0) window.localStorage.removeItem(PAUSED_KEY);
    else window.localStorage.setItem(PAUSED_KEY, JSON.stringify(list));
  } catch {
    /* storage full or blocked: the game is simply not kept */
  }
}
