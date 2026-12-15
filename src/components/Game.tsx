'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Setup from '@/components/Setup';
import TurnScreen from '@/components/TurnScreen';
import CountScreen from '@/components/CountScreen';
import Board from '@/components/Board';
import History from '@/components/History';
import Rules from '@/components/Rules';
import {
  backToTurns,
  goToCount,
  isFinished,
  loadGame,
  newGame,
  nextPlayer,
  nextRound,
  saveGame,
  saveRound,
  type GameState,
  type PlayerEntry,
} from '@/lib/game';
import {
  addEntry,
  entryFromGame,
  loadHistory,
  saveHistory,
  type HistoryEntry,
} from '@/lib/history';
import { addPaused, loadPaused, removePaused, savePaused, type PausedGame } from '@/lib/paused';
import { registerServiceWorker } from '@/lib/register-sw';

export default function Game() {
  const [game, setGame] = useState<GameState | null>(() => loadGame());
  const [showBoard, setShowBoard] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [paused, setPaused] = useState<PausedGame[]>(() => loadPaused());
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());

  // Remember the game so closing the app never loses it.
  useEffect(() => {
    saveGame(game);
  }, [game]);

  // A finished game goes into the history (once; fixing the last round updates it).
  useEffect(() => {
    if (!game || !isFinished(game)) return;
    setHistory((prev) => {
      const entry = entryFromGame(game);
      const old = prev.find((h) => h.id === entry.id);
      if (old) entry.date = old.date;
      const next = addEntry(prev, entry);
      saveHistory(next);
      return next;
    });
  }, [game]);

  useEffect(() => {
    registerServiceWorker();
  }, []);

  const restart = () => {
    setShowBoard(false);
    setGame(null);
  };

  const updatePaused = (next: PausedGame[]) => {
    savePaused(next);
    setPaused(next);
  };

  const openHistory = () => setShowHistory(true);
  const openRules = () => setShowRules(true);

  let screen: ReactNode;
  if (!game) {
    screen = (
      <Setup
        onStart={(names, seconds) => setGame(newGame(names, seconds))}
        gamesPlayed={history.length}
        onShowHistory={openHistory}
        onShowRules={openRules}
        paused={paused}
        onResume={(id) => {
          const p = paused.find((x) => x.id === id);
          if (!p) return;
          updatePaused(removePaused(paused, id));
          setGame(p.game);
        }}
        onDiscardPaused={(id) => updatePaused(removePaused(paused, id))}
      />
    );
  } else if (game.phase === 'count') {
    screen = (
      <CountScreen
        game={game}
        onBack={() => setGame(backToTurns(game))}
        onSave={(entries: PlayerEntry[]) => setGame(saveRound(game, entries))}
      />
    );
  } else if (game.phase === 'board') {
    screen = (
      <Board
        game={game}
        mode="afterRound"
        onNextRound={() => setGame(nextRound(game))}
        onEditRound={() => setGame(goToCount(game))}
        onNewGame={restart}
        onShowHistory={openHistory}
      />
    );
  } else {
    screen = (
      <>
        <TurnScreen
          key={`${game.roundIndex}-${game.current}`}
          game={game}
          onNext={() => setGame(nextPlayer(game))}
          onCount={() => setGame(goToCount(game))}
          onShowBoard={() => setShowBoard(true)}
          onToggleSound={() => setGame({ ...game, sound: !game.sound })}
          onShowRules={openRules}
          onNewGame={restart}
          onSaveExit={() => {
            updatePaused(addPaused(paused, game));
            restart();
          }}
        />
        {showBoard && <Board game={game} mode="overlay" onClose={() => setShowBoard(false)} />}
      </>
    );
  }

  return (
    <>
      {screen}
      {showRules && <Rules onClose={() => setShowRules(false)} />}
      {showHistory && (
        <History
          history={history}
          onClose={() => setShowHistory(false)}
          onClear={() => {
            saveHistory([]);
            setHistory([]);
          }}
        />
      )}
    </>
  );
}
