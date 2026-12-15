'use client';

import { useEffect, useState } from 'react';
import Setup from '@/components/Setup';
import TurnScreen from '@/components/TurnScreen';
import CountScreen from '@/components/CountScreen';
import Board from '@/components/Board';
import {
  backToTurns,
  goToCount,
  loadGame,
  newGame,
  nextPlayer,
  nextRound,
  saveGame,
  saveRound,
  type GameState,
  type PlayerEntry,
} from '@/lib/game';
import { registerServiceWorker } from '@/lib/register-sw';

export default function Game() {
  const [game, setGame] = useState<GameState | null>(() => loadGame());
  const [showBoard, setShowBoard] = useState(false);

  // Remember the game so closing the app never loses it.
  useEffect(() => {
    saveGame(game);
  }, [game]);

  useEffect(() => {
    registerServiceWorker();
  }, []);

  if (!game) {
    return <Setup onStart={(names, seconds) => setGame(newGame(names, seconds))} />;
  }

  const restart = () => {
    setShowBoard(false);
    setGame(null);
  };

  if (game.phase === 'count') {
    return (
      <CountScreen
        game={game}
        onBack={() => setGame(backToTurns(game))}
        onSave={(entries: PlayerEntry[]) => setGame(saveRound(game, entries))}
      />
    );
  }

  if (game.phase === 'board') {
    return (
      <Board
        game={game}
        mode="afterRound"
        onNextRound={() => setGame(nextRound(game))}
        onEditRound={() => setGame(goToCount(game))}
        onNewGame={restart}
      />
    );
  }

  return (
    <>
      <TurnScreen
        key={`${game.roundIndex}-${game.current}`}
        game={game}
        onNext={() => setGame(nextPlayer(game))}
        onCount={() => setGame(goToCount(game))}
        onShowBoard={() => setShowBoard(true)}
        onToggleSound={() => setGame({ ...game, sound: !game.sound })}
        onNewGame={restart}
      />
      {showBoard && <Board game={game} mode="overlay" onClose={() => setShowBoard(false)} />}
    </>
  );
}
