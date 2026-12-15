'use client';

import { useState } from 'react';
import InstallHint from '@/components/InstallHint';
import { unlockAudio } from '@/lib/feedback';
import {
  MAX_PLAYERS,
  MAX_SECONDS,
  MIN_PLAYERS,
  MIN_SECONDS,
  ROUNDS,
  clampSeconds,
  playersFromInputs,
} from '@/lib/game';

interface SetupProps {
  onStart: (names: string[], secondsPerTurn: number) => void;
  /** Finished games saved on this device. */
  gamesPlayed: number;
  onShowHistory: () => void;
}

const PRESETS = [20, 30, 45, 60, 90];

export default function Setup({ onStart, gamesPlayed, onShowHistory }: SetupProps) {
  const [names, setNames] = useState<string[]>(['', '', '']);
  const [seconds, setSeconds] = useState(30);

  const setName = (i: number, value: string) =>
    setNames((prev) => prev.map((n, idx) => (idx === i ? value : n)));
  const addPlayer = () => setNames((prev) => (prev.length < MAX_PLAYERS ? [...prev, ''] : prev));
  const removePlayer = (i: number) =>
    setNames((prev) => (prev.length > MIN_PLAYERS ? prev.filter((_, idx) => idx !== i) : prev));

  const chip = (active: boolean) =>
    `h-11 px-4 rounded-full text-base font-semibold border ${
      active ? 'bg-gold text-felt-dark border-gold' : 'border-card/30 text-card'
    }`;

  return (
    <main className="screen mx-auto max-w-md">
      <header className="pt-6 text-center">
        <div className="text-5xl" aria-hidden="true">
          🂡
        </div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Continental</h1>
        <p className="mt-1 text-sm text-card/70">
          Turnos con temporizador y puntos automáticos, para jugar con cartas de verdad.
        </p>
      </header>

      <section className="mt-8" aria-labelledby="players-title">
        <h2 id="players-title" className="text-sm font-semibold uppercase tracking-wider text-gold">
          Jugadores
        </h2>
        <ul className="mt-3 grid grid-cols-1 gap-3">
          {names.map((name, i) => (
            <li key={i} className="flex items-center">
              <input
                type="text"
                value={name}
                maxLength={20}
                placeholder={`Jugador ${i + 1}`}
                aria-label={`Nombre del jugador ${i + 1}`}
                onChange={(e) => setName(i, e.target.value)}
                className="h-12 min-w-0 flex-1 rounded-xl border border-card/20 bg-black/25 px-4 text-lg text-card placeholder:text-card/40 focus:border-gold focus:outline-none"
              />
              {names.length > MIN_PLAYERS && (
                <button
                  type="button"
                  onClick={() => removePlayer(i)}
                  aria-label={`Quitar al jugador ${i + 1}`}
                  className="ml-2 h-12 w-12 rounded-xl border border-card/20 text-xl text-card/70"
                >
                  ✕
                </button>
              )}
            </li>
          ))}
        </ul>
        {names.length < MAX_PLAYERS && (
          <button
            type="button"
            onClick={addPlayer}
            className="mt-3 h-11 w-full rounded-xl border border-dashed border-card/30 text-card/80"
          >
            + Añadir jugador
          </button>
        )}
      </section>

      <section className="mt-8" aria-labelledby="time-title">
        <h2 id="time-title" className="text-sm font-semibold uppercase tracking-wider text-gold">
          Tiempo por turno
        </h2>
        <div className="mt-3 flex flex-wrap" role="radiogroup" aria-label="Segundos por turno">
          {PRESETS.map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={seconds === s}
              onClick={() => setSeconds(s)}
              className={`${chip(seconds === s)} mr-2 mb-2`}
            >
              {s} s
            </button>
          ))}
        </div>
        <div className="mt-1 flex items-center">
          <button
            type="button"
            aria-label="Menos tiempo"
            onClick={() => setSeconds((s) => clampSeconds(s - 5))}
            disabled={seconds <= MIN_SECONDS}
            className="h-11 w-11 rounded-full border border-card/30 text-xl disabled:opacity-30"
          >
            −
          </button>
          <span className="mx-4 min-w-[4.5rem] text-center text-xl font-semibold tabular-nums">
            {seconds} s
          </span>
          <button
            type="button"
            aria-label="Más tiempo"
            onClick={() => setSeconds((s) => clampSeconds(s + 5))}
            disabled={seconds >= MAX_SECONDS}
            className="h-11 w-11 rounded-full border border-card/30 text-xl disabled:opacity-30"
          >
            +
          </button>
        </div>
      </section>

      <p className="mt-8 text-center text-sm text-card/60">
        {ROUNDS.length} rondas, de {ROUNDS[0].cards} a {ROUNDS[ROUNDS.length - 1].cards} cartas.
      </p>

      <button
        type="button"
        onClick={() => {
          unlockAudio();
          onStart(playersFromInputs(names), seconds);
        }}
        className="mt-4 h-14 w-full rounded-2xl bg-gold text-lg font-bold text-felt-dark shadow-lg"
      >
        Empezar partida
      </button>

      {gamesPlayed > 0 && (
        <button
          type="button"
          onClick={onShowHistory}
          className="mt-3 h-12 w-full rounded-xl border border-card/30 text-base font-semibold"
        >
          Historial · {gamesPlayed} {gamesPlayed === 1 ? 'partida' : 'partidas'}
        </button>
      )}

      <div className="mt-6 pb-4">
        <InstallHint />
      </div>
    </main>
  );
}
