'use client';

import { useState } from 'react';
import {
  CARD_POINTS,
  OUT_ALL_POINTS,
  RANKS,
  ROUNDS,
  emptyEntries,
  entryPoints,
  handSize,
  rankLabel,
  validateRound,
  type GameState,
  type Outcome,
  type PlayerEntry,
  type Rank,
} from '@/lib/game';

interface CountScreenProps {
  game: GameState;
  onBack: () => void;
  onSave: (entries: PlayerEntry[]) => void;
}

const OUTCOMES: { value: Outcome; label: string }[] = [
  { value: 'hand', label: 'Le quedan cartas' },
  { value: 'out', label: 'Cerró la ronda' },
  { value: 'outAll', label: 'Cerró de golpe' },
];

export default function CountScreen({ game, onBack, onSave }: CountScreenProps) {
  const round = ROUNDS[game.roundIndex];
  const [entries, setEntries] = useState<PlayerEntry[]>(
    () => game.rounds[game.roundIndex] ?? emptyEntries(game.players.length),
  );
  const [open, setOpen] = useState<number>(0);

  const error = validateRound(entries);

  const update = (i: number, fn: (e: PlayerEntry) => PlayerEntry) =>
    setEntries((prev) => prev.map((e, idx) => (idx === i ? fn(e) : e)));

  // Only one player closes a round: choosing it for one clears it for the rest.
  const setOutcome = (i: number, outcome: Outcome) =>
    setEntries((prev) =>
      prev.map((e, idx) => {
        if (idx === i) return { ...e, outcome };
        if (outcome !== 'hand' && e.outcome !== 'hand') return { ...e, outcome: 'hand' as Outcome };
        return e;
      }),
    );

  const change = (i: number, rank: Rank, delta: number) =>
    update(i, (e) => {
      const next = Math.max(0, Math.min(30, (e.hand[rank] ?? 0) + delta));
      return { ...e, hand: { ...e.hand, [rank]: next } };
    });

  return (
    <main className="screen mx-auto flex max-w-md flex-col">
      <header className="pt-2 text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-gold">
          Ronda {round.number} · Recuento
        </p>
        <h1 className="mt-1 text-2xl font-bold">Cuenta las cartas de cada uno</h1>
        <p className="mt-1 text-sm text-card/70">
          Toca las cartas que le quedan en la mano; los puntos se suman solos.
        </p>
      </header>

      <ul className="mt-5 grid grid-cols-1 gap-3 pb-4">
        {game.players.map((name, i) => {
          const entry = entries[i];
          const isOpen = open === i;
          const points = entryPoints(entry);
          return (
            <li key={i} className="overflow-hidden rounded-2xl bg-black/25">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="flex w-full items-center justify-between px-4 py-3 text-left"
              >
                <span className="min-w-0">
                  <span className="block truncate text-lg font-semibold">{name}</span>
                  <span className="block text-xs text-card/60">
                    {entry.outcome === 'hand'
                      ? `${handSize(entry.hand)} cartas`
                      : entry.outcome === 'out'
                        ? 'Cerró la ronda'
                        : 'Cerró de golpe'}
                  </span>
                </span>
                <span
                  className={`ml-3 text-3xl font-bold tabular-nums ${
                    points < 0 ? 'text-gold' : 'text-card'
                  }`}
                >
                  {points > 0 ? `+${points}` : points}
                </span>
              </button>

              {isOpen && (
                <div className="border-t border-card/10 px-3 pb-4 pt-3">
                  <div
                    className="grid grid-cols-3 gap-2"
                    role="radiogroup"
                    aria-label={`Estado de ${name}`}
                  >
                    {OUTCOMES.map((o) => (
                      <button
                        key={o.value}
                        type="button"
                        role="radio"
                        aria-checked={entry.outcome === o.value}
                        onClick={() => setOutcome(i, o.value)}
                        className={`min-h-[3rem] rounded-xl border px-1 text-xs font-semibold leading-tight ${
                          entry.outcome === o.value
                            ? 'border-gold bg-gold text-felt-dark'
                            : 'border-card/25 text-card'
                        }`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>

                  {entry.outcome === 'outAll' && (
                    <p className="mt-3 text-center text-sm text-gold">
                      Se bajó de golpe sin cartas extra: {OUT_ALL_POINTS} puntos.
                    </p>
                  )}
                  {entry.outcome === 'out' && (
                    <p className="mt-3 text-center text-sm text-card/70">
                      Quien cierra no suma puntos.
                    </p>
                  )}

                  {entry.outcome === 'hand' && (
                    <ul className="mt-3 grid grid-cols-2 gap-2">
                      {RANKS.map((rank) => {
                        const n = entry.hand[rank] ?? 0;
                        return (
                          <li
                            key={rank}
                            className={`flex items-center justify-between rounded-xl border ${
                              n > 0 ? 'border-gold/60 bg-black/30' : 'border-card/15'
                            }`}
                          >
                            <button
                              type="button"
                              aria-label={`Quitar un ${rankLabel(rank)} a ${name}`}
                              disabled={n === 0}
                              onClick={() => change(i, rank, -1)}
                              className="h-12 w-11 text-xl text-card/80 disabled:opacity-20"
                            >
                              −
                            </button>
                            <span className="text-center leading-tight">
                              <span className="block text-lg font-bold">{rankLabel(rank)}</span>
                              <span className="block text-[11px] text-card/50">
                                {CARD_POINTS[rank]} pts{n > 0 ? ` · ×${n}` : ''}
                              </span>
                            </span>
                            <button
                              type="button"
                              aria-label={`Añadir un ${rankLabel(rank)} a ${name}`}
                              onClick={() => change(i, rank, 1)}
                              className="h-12 w-11 text-xl text-gold"
                            >
                              +
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <div className="sticky bottom-0 mt-auto bg-felt-dark pb-1 pt-3">
        <p role="alert" className="mb-2 min-h-[1.25rem] text-center text-sm text-danger">
          {error ?? ''}
        </p>
        <div className="grid grid-cols-3 gap-3">
          <button
            type="button"
            onClick={onBack}
            className="h-14 rounded-2xl border border-card/30 text-base font-semibold"
          >
            Volver
          </button>
          <button
            type="button"
            disabled={error !== null}
            onClick={() => onSave(entries)}
            className="col-span-2 h-14 rounded-2xl bg-gold text-lg font-bold text-felt-dark disabled:opacity-40"
          >
            Guardar ronda
          </button>
        </div>
      </div>
    </main>
  );
}
