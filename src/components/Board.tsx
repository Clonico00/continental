'use client';

import {
  ROUNDS,
  entryPoints,
  isFinished,
  isLastRound,
  leaders,
  totals,
  type GameState,
} from '@/lib/game';

type BoardProps =
  | { game: GameState; mode: 'overlay'; onClose: () => void }
  | {
      game: GameState;
      mode: 'afterRound';
      onNextRound: () => void;
      onEditRound: () => void;
      onNewGame: () => void;
      onShowHistory: () => void;
    };

function ScoreTable({ game }: { game: GameState }) {
  const sums = totals(game.rounds, game.players.length);
  const played = game.rounds.some((r) => r !== null);
  const best = played ? leaders(sums) : [];

  return (
    <div className="overflow-x-auto rounded-2xl bg-black/25">
      <table className="w-full border-collapse text-center text-sm">
        <thead>
          <tr className="text-card/70">
            <th scope="col" className="sticky left-0 bg-felt-dark px-3 py-3 text-left font-medium">
              Ronda
            </th>
            {game.players.map((p, i) => (
              <th
                key={i}
                scope="col"
                className={`px-2 py-3 font-semibold ${best.includes(i) ? 'text-gold' : 'text-card'}`}
              >
                <span className="block max-w-[5.5rem] truncate">{p}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROUNDS.map((r, ri) => {
            const entries = game.rounds[ri];
            return (
              <tr key={ri} className="border-t border-card/10">
                <th
                  scope="row"
                  className="sticky left-0 bg-felt-dark px-3 py-2 text-left font-normal text-card/70"
                >
                  {r.number} <span className="text-xs text-card/40">· {r.cards}</span>
                </th>
                {game.players.map((_, pi) => {
                  const pts = entries ? entryPoints(entries[pi]) : null;
                  return (
                    <td
                      key={pi}
                      className={`px-2 py-2 tabular-nums ${
                        pts !== null && pts < 0 ? 'text-gold' : 'text-card'
                      }`}
                    >
                      {pts === null ? <span className="text-card/25">—</span> : pts}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-card/30 text-base font-bold">
            <th scope="row" className="sticky left-0 bg-felt-dark px-3 py-3 text-left">
              Total
            </th>
            {sums.map((s, i) => (
              <td
                key={i}
                className={`px-2 py-3 tabular-nums ${best.includes(i) ? 'text-gold' : ''}`}
              >
                {s}
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export default function Board(props: BoardProps) {
  const { game } = props;

  if (props.mode === 'overlay') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Marcador"
        className="screen fixed inset-0 z-20 overflow-y-auto bg-felt-dark"
      >
        <div className="mx-auto max-w-md">
          <h1 className="pt-2 text-center text-2xl font-bold">Marcador</h1>
          <p className="mb-4 mt-1 text-center text-sm text-card/60">
            Gana quien tenga menos puntos.
          </p>
          <ScoreTable game={game} />
          <button
            type="button"
            onClick={props.onClose}
            className="mt-5 h-14 w-full rounded-2xl bg-gold text-lg font-bold text-felt-dark"
          >
            Volver a la partida
          </button>
        </div>
      </div>
    );
  }

  const sums = totals(game.rounds, game.players.length);
  const finished = isFinished(game);
  const winners = leaders(sums);
  const upcoming = isLastRound(game) ? null : ROUNDS[game.roundIndex + 1];
  const starter = upcoming ? game.players[(game.roundIndex + 1) % game.players.length] : '';

  return (
    <main className="screen mx-auto flex max-w-md flex-col">
      {finished ? (
        <header className="pt-4 text-center">
          <div className="text-6xl" aria-hidden="true">
            🏆
          </div>
          <h1 className="mt-2 text-3xl font-bold">{winners.length > 1 ? 'Empate' : '¡Ganador!'}</h1>
          <p className="mt-1 text-xl text-gold">
            {winners.map((i) => game.players[i]).join(' y ')} · {sums[winners[0]]} pts
          </p>
        </header>
      ) : (
        <header className="pt-4 text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-gold">
            Ronda {ROUNDS[game.roundIndex].number} terminada
          </p>
          <h1 className="mt-1 text-2xl font-bold">Marcador</h1>
        </header>
      )}

      <div className="mt-5">
        <ScoreTable game={game} />
      </div>

      <div className="mt-auto pt-6">
        {upcoming ? (
          <button
            type="button"
            onClick={props.onNextRound}
            className="h-16 w-full rounded-2xl bg-gold text-lg font-bold leading-tight text-felt-dark shadow-lg"
          >
            Ronda {upcoming.number}: {upcoming.cards} cartas
            <span className="block text-sm font-medium">Empieza {starter}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={props.onNewGame}
            className="h-16 w-full rounded-2xl bg-gold text-xl font-bold text-felt-dark shadow-lg"
          >
            Nueva partida
          </button>
        )}
        {finished && (
          <button
            type="button"
            onClick={props.onShowHistory}
            className="mt-3 h-12 w-full rounded-xl border border-gold/60 text-base font-semibold text-gold"
          >
            Ver historial
          </button>
        )}
        <button
          type="button"
          onClick={props.onEditRound}
          className="mt-3 h-12 w-full rounded-xl border border-card/30 text-base font-semibold"
        >
          Corregir esta ronda
        </button>
      </div>
    </main>
  );
}
