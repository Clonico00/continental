import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Game from '@/components/Game';
import { STORAGE_KEY } from '@/lib/game';

vi.mock('@/lib/use-wake-lock', () => ({ useWakeLock: () => {} }));

async function startGame(names: string[], user = userEvent.setup()) {
  render(<Game />);
  const inputs = screen.getAllByRole('textbox');
  for (let i = 0; i < names.length; i++) await user.type(inputs[i], names[i]);
  await user.click(screen.getByRole('button', { name: 'Empezar partida' }));
  return user;
}

describe('Game flow', () => {
  it('asks for the players first and then shows round 1 with the first turn', async () => {
    await startGame(['Ana', 'Luis', 'Eva']);
    expect(screen.getByText(/Ronda 1 de 7 · 6 cartas/i)).toBeInTheDocument();
    expect(screen.getByText('2 tríos')).toBeInTheDocument();
    expect(screen.getByText('Ana')).toBeInTheDocument();
    expect(screen.getByText('Después: Luis')).toBeInTheDocument();
    expect(screen.getByText('0:30')).toBeInTheDocument();
  });

  it('passes the turn with the next-player button', async () => {
    const user = await startGame(['Ana', 'Luis', 'Eva']);
    await user.click(screen.getByRole('button', { name: /Siguiente jugador/ }));
    expect(screen.getByText('Después: Eva')).toBeInTheDocument();
    expect(screen.getByText('Luis')).toBeInTheDocument();
  });

  it('counts a round for the players and shows the board', async () => {
    const user = await startGame(['Ana', 'Luis']);
    await user.click(screen.getByRole('button', { name: /Contar puntos/ }));

    // Ana still holds two kings and an ace: 10 + 10 + 20
    const addKing = screen.getByRole('button', { name: 'Añadir un K a Ana' });
    await user.click(addKing);
    await user.click(addKing);
    await user.click(screen.getByRole('button', { name: 'Añadir un A a Ana' }));
    expect(screen.getByRole('button', { name: /^Ana/ })).toHaveTextContent('+40');

    // Nobody has closed yet: cannot save
    expect(screen.getByRole('alert')).toHaveTextContent('Indica quién cerró');
    expect(screen.getByRole('button', { name: 'Guardar ronda' })).toBeDisabled();

    // Luis goes out in one go: −10
    await user.click(screen.getByRole('button', { name: /^Luis/ }));
    await user.click(screen.getByRole('radio', { name: 'Cerró de golpe' }));
    expect(screen.getByRole('button', { name: /^Luis/ })).toHaveTextContent('-10');

    await user.click(screen.getByRole('button', { name: 'Guardar ronda' }));
    expect(screen.getByText(/Ronda 1 terminada/i)).toBeInTheDocument();
    const total = screen.getByRole('row', { name: /Total/ });
    expect(
      within(total)
        .getAllByRole('cell')
        .map((c) => c.textContent),
    ).toEqual(['40', '-10']);
    expect(screen.getByRole('button', { name: /Ronda 2: 7 cartas/ })).toHaveTextContent(
      'Empieza Luis',
    );
  });

  it('only one player can close the round', async () => {
    const user = await startGame(['Ana', 'Luis']);
    await user.click(screen.getByRole('button', { name: /Contar puntos/ }));
    await user.click(screen.getByRole('radio', { name: 'Cerró la ronda' }));
    await user.click(screen.getByRole('button', { name: /^Luis/ }));
    await user.click(screen.getByRole('radio', { name: 'Cerró la ronda' }));
    expect(screen.getByRole('button', { name: /^Ana/ })).toHaveTextContent('0 cartas');
    expect(screen.getByRole('button', { name: /^Luis/ })).toHaveTextContent('Cerró la ronda');
  });

  it('remembers the game when the app is reopened', async () => {
    const user = await startGame(['Ana', 'Luis']);
    await user.click(screen.getByRole('button', { name: /Siguiente jugador/ }));
    expect(window.localStorage.getItem(STORAGE_KEY)).not.toBeNull();

    render(<Game />);
    expect(screen.getAllByText('Luis').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Ronda 1 de 7/i).length).toBeGreaterThan(0);
  });
});
