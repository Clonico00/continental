import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Game from '@/components/Game';
import { ROUNDS, STORAGE_KEY } from '@/lib/game';
import { HISTORY_KEY } from '@/lib/history';

vi.mock('@/lib/use-wake-lock', () => ({ useWakeLock: () => {} }));

function finishedGame() {
  const last = ROUNDS.length - 1;
  const entries = [
    { outcome: 'hand', hand: { K: 2 } },
    { outcome: 'out', hand: {} },
  ];
  return {
    id: 'abc',
    players: ['Ana', 'Luis'],
    secondsPerTurn: 30,
    sound: true,
    roundIndex: last,
    current: 0,
    phase: 'board',
    rounds: ROUNDS.map(() => entries),
  };
}

describe('History', () => {
  it('saves a finished game once and shows it in the history', async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(finishedGame()));
    const user = userEvent.setup();
    const { unmount } = render(<Game />);

    const saved = JSON.parse(window.localStorage.getItem(HISTORY_KEY) ?? '[]');
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ players: ['Ana', 'Luis'], winners: ['Luis'] });

    // Reloading the finished game does not duplicate it.
    unmount();
    render(<Game />);
    expect(JSON.parse(window.localStorage.getItem(HISTORY_KEY) ?? '[]')).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Ver historial' }));
    const dialog = screen.getByRole('dialog', { name: 'Historial' });
    expect(dialog).toHaveTextContent('Luis');
    expect(dialog).toHaveTextContent('1 de 1');
  });

  it('is reachable from the setup screen and can be cleared', async () => {
    window.localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify([
        {
          id: '1',
          date: '2026-12-15T20:00:00.000Z',
          players: ['Ana', 'Luis'],
          totals: [5, 9],
          winners: ['Ana'],
        },
      ]),
    );
    const user = userEvent.setup();
    render(<Game />);
    await user.click(screen.getByRole('button', { name: /Historial · 1 partida/ }));
    await user.click(screen.getByRole('button', { name: 'Borrar historial' }));
    await user.click(screen.getByRole('button', { name: 'Borrar' }));
    expect(window.localStorage.getItem(HISTORY_KEY)).toBeNull();
    expect(screen.getByText(/Aún no hay partidas/)).toBeInTheDocument();
  });
});
