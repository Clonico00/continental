import { leaders, totals, type GameState } from '@/lib/game';

/** Finished games, kept only in this device's localStorage. */
export const HISTORY_KEY = 'continental-history-v1';
export const MAX_HISTORY = 200;

export interface HistoryEntry {
  /** Stable per game, so correcting the last round replaces the entry. */
  id: string;
  /** ISO date the game was finished. */
  date: string;
  players: string[];
  totals: number[];
  /** Names of the winner(s): fewest points. */
  winners: string[];
}

export interface PlayerStat {
  name: string;
  games: number;
  wins: number;
}

export function entryFromGame(game: GameState, now: Date = new Date()): HistoryEntry {
  const sums = totals(game.rounds, game.players.length);
  return {
    id: game.id ?? `${game.players.join('|')}#${sums.join(',')}`,
    date: now.toISOString(),
    players: game.players,
    totals: sums,
    winners: leaders(sums).map((i) => game.players[i]),
  };
}

/** Adds the entry, or replaces the one with the same id. Newest first. */
export function addEntry(history: HistoryEntry[], entry: HistoryEntry): HistoryEntry[] {
  const rest = history.filter((h) => h.id !== entry.id);
  return [entry, ...rest].slice(0, MAX_HISTORY);
}

/** Games and wins per player name (names match ignoring case), most wins first. */
export function playerStats(history: HistoryEntry[]): PlayerStat[] {
  const map = new Map<string, PlayerStat>();
  for (const h of history) {
    for (const p of h.players) {
      const key = p.trim().toLowerCase();
      const stat = map.get(key) ?? { name: p.trim(), games: 0, wins: 0 };
      stat.games += 1;
      if (h.winners.includes(p)) stat.wins += 1;
      map.set(key, stat);
    }
  }
  return [...map.values()].sort((a, b) => b.wins - a.wins || a.games - b.games);
}

function isEntry(e: unknown): e is HistoryEntry {
  if (!e || typeof e !== 'object') return false;
  const h = e as Partial<HistoryEntry>;
  return (
    typeof h.id === 'string' &&
    typeof h.date === 'string' &&
    Array.isArray(h.players) &&
    Array.isArray(h.totals) &&
    Array.isArray(h.winners) &&
    h.players.length === h.totals.length
  );
}

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isEntry) : [];
  } catch {
    return [];
  }
}

export function saveHistory(history: HistoryEntry[]): void {
  try {
    if (history.length === 0) window.localStorage.removeItem(HISTORY_KEY);
    else window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {
    /* storage full or blocked: the history simply is not kept */
  }
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Readable summary to paste into a chat or a note. */
export function exportText(history: HistoryEntry[]): string {
  const lines: string[] = ['Continental · historial', ''];
  const stats = playerStats(history);
  if (stats.length > 0) {
    lines.push('Victorias:');
    for (const s of stats) lines.push(`- ${s.name}: ${s.wins} de ${s.games} partidas`);
    lines.push('');
  }
  for (const h of history) {
    const detail = h.players.map((p, i) => `${p} ${h.totals[i]}`).join(', ');
    lines.push(`${formatDate(h.date)} · Ganó ${h.winners.join(' y ')} · ${detail}`);
  }
  return lines.join('\n');
}

export function exportJson(history: HistoryEntry[]): string {
  return JSON.stringify({ app: 'continental', version: 1, games: history }, null, 2);
}

export function exportFileName(now: Date = new Date()): string {
  return `continental-historial-${now.toISOString().slice(0, 10)}.json`;
}
