'use client';

import { useEffect, useRef, useState } from 'react';
import { playAlarm, playTick, unlockAudio, vibrate } from '@/lib/feedback';
import { ROUNDS, type GameState } from '@/lib/game';
import {
  createTimer,
  formatClock,
  isExpired,
  isRunning,
  pauseTimer,
  secondsShown,
  startTimer,
  tickTimer,
} from '@/lib/timer';
import { useWakeLock } from '@/lib/use-wake-lock';

interface TurnScreenProps {
  game: GameState;
  onNext: () => void;
  onCount: () => void;
  onShowBoard: () => void;
  onToggleSound: () => void;
  onNewGame: () => void;
  onShowRules: () => void;
  /** Put the game on hold to continue it later, then go back to the start. */
  onSaveExit: () => void;
}

const RADIUS = 120;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Ring diameter: 280px at most, shrinking on narrow or short screens. */
const RING_SIZE = 'min(280px, 72vw, 42vh)';

export default function TurnScreen({
  game,
  onNext,
  onCount,
  onShowBoard,
  onToggleSound,
  onNewGame,
  onShowRules,
  onSaveExit,
}: TurnScreenProps) {
  const round = ROUNDS[game.roundIndex];
  const player = game.players[game.current];
  const after = game.players[(game.current + 1) % game.players.length];

  // This component remounts on every turn (see the key in Game), so the timer
  // starts fresh for each player.
  const [timer, setTimer] = useState(() =>
    startTimer(createTimer(game.secondsPerTurn), Date.now()),
  );
  const [confirmNew, setConfirmNew] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setTimer((t) => tickTimer(t, Date.now())), 200);
    return () => clearInterval(id);
  }, []);

  useWakeLock(true);

  const shown = secondsShown(timer.remaining);
  const lastShown = useRef(shown);
  useEffect(() => {
    if (shown === lastShown.current) return;
    lastShown.current = shown;
    if (!game.sound) return;
    if (shown > 0 && shown <= 3) playTick();
    if (shown === 0) {
      playAlarm();
      vibrate([300, 150, 300, 150, 600]);
    }
  }, [shown, game.sound]);

  const expired = isExpired(timer);
  const running = isRunning(timer);
  const warning = !expired && shown <= 10;
  const progress = timer.total === 0 ? 0 : timer.remaining / timer.total;
  const ringColor = expired ? '#ef6a55' : warning ? '#f0a43a' : '#e8c15a';

  const ghost = 'h-10 rounded-full border border-card/25 px-4 text-sm text-card/90';

  return (
    <main className="screen mx-auto flex max-w-md flex-col">
      <div className="flex items-center justify-between pt-2">
        <button type="button" onClick={onShowBoard} className={ghost}>
          Marcador
        </button>
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => {
              unlockAudio();
              onToggleSound();
            }}
            aria-label={game.sound ? 'Silenciar' : 'Activar sonido'}
            aria-pressed={game.sound}
            className={`${ghost} mr-2`}
          >
            {game.sound ? '🔊' : '🔇'}
          </button>
          <button type="button" onClick={() => setConfirmNew(true)} className={ghost}>
            Nueva
          </button>
        </div>
      </div>

      <div className="mt-4 text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-gold">
          Ronda {round.number} de {ROUNDS.length} · {round.cards} cartas
        </p>
        <p className="mt-1 text-lg text-card">{round.goal}</p>
      </div>

      <div className="mt-6 text-center">
        <p className="text-sm text-card/60">Turno de</p>
        <p className="mt-1 break-words text-4xl font-bold leading-tight">{player}</p>
      </div>

      <div
        className={`relative mx-auto mt-6 ${expired ? 'timeup' : ''}`}
        style={{ width: RING_SIZE, height: RING_SIZE }}
        role="timer"
        aria-live="off"
        aria-label={`Quedan ${shown} segundos`}
      >
        <svg width="100%" height="100%" viewBox="0 0 280 280" aria-hidden="true">
          <circle cx="140" cy="140" r={RADIUS} fill="rgba(0,0,0,0.22)" />
          <circle
            cx="140"
            cy="140"
            r={RADIUS}
            fill="none"
            stroke="rgba(246,241,228,0.15)"
            strokeWidth="12"
          />
          <circle
            cx="140"
            cy="140"
            r={RADIUS}
            fill="none"
            stroke={ringColor}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
            transform="rotate(-90 140 140)"
            style={{ transition: 'stroke-dashoffset 0.25s linear, stroke 0.3s' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="font-bold tabular-nums"
            style={{
              fontSize: 'calc(' + RING_SIZE + ' * 0.27)',
              lineHeight: 1,
              color: expired ? '#ef6a55' : warning ? '#f0a43a' : '#f6f1e4',
            }}
          >
            {formatClock(shown)}
          </span>
          <span className="mt-1 text-sm text-card/70">
            {expired ? '¡Se acabó el tiempo!' : running ? 'En marcha' : 'En pausa'}
          </span>
        </div>
      </div>

      <p className="mt-4 text-center text-sm text-card/60">Después: {after}</p>

      <div className="mt-auto pt-6">
        <button
          type="button"
          onClick={() => {
            unlockAudio();
            onNext();
          }}
          className="h-16 w-full rounded-2xl bg-gold text-xl font-bold text-felt-dark shadow-lg"
        >
          Siguiente jugador ▶
        </button>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={expired}
            onClick={() =>
              setTimer((t) =>
                isRunning(t) ? pauseTimer(t, Date.now()) : startTimer(t, Date.now()),
              )
            }
            className="h-12 rounded-xl border border-card/30 text-base font-semibold disabled:opacity-40"
          >
            {running ? 'Pausa' : 'Seguir'}
          </button>
          <button
            type="button"
            onClick={() => setTimer(startTimer(createTimer(game.secondsPerTurn), Date.now()))}
            className="h-12 rounded-xl border border-card/30 text-base font-semibold"
          >
            Reiniciar tiempo
          </button>
        </div>
        <button
          type="button"
          onClick={onCount}
          className="mt-3 h-12 w-full rounded-xl bg-black/30 text-base font-semibold text-gold"
        >
          Alguien cerró la ronda · Contar puntos
        </button>
        <button
          type="button"
          onClick={onShowRules}
          className="mt-1 h-10 w-full text-sm text-card/70 underline"
        >
          Ver reglas
        </button>
      </div>

      {confirmNew && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Nueva partida"
          className="fixed inset-0 z-20 flex items-center justify-center bg-black/70 p-6"
        >
          <div className="w-full max-w-sm rounded-2xl bg-felt p-5 text-center">
            <p className="text-lg font-semibold">¿Salir de la partida?</p>
            <p className="mt-2 text-sm text-card/70">
              Puedes dejarla en pausa y seguir más tarde, o descartarla y perder los puntos.
            </p>
            <button
              type="button"
              onClick={onSaveExit}
              className="mt-5 h-12 w-full rounded-xl bg-gold font-bold text-felt-dark"
            >
              Guardar y salir
            </button>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmNew(false)}
                className="h-12 rounded-xl border border-card/30 font-semibold"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={onNewGame}
                className="h-12 rounded-xl bg-danger font-semibold text-felt-dark"
              >
                Descartar
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
