import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Game from '@/components/Game';
import { STORAGE_KEY } from '@/lib/game';
import { PAUSED_KEY, addPaused, describePaused, loadPaused, removePaused } from '@/lib/paused';
import { newGame, nextPlayer } from '@/lib/game';

vi.mock('@/lib/use-wake-lock', () => ({ useWakeLock: () => {} }));

describe('paused games (logic)', () => {
  it('adds newest first, replaces the same game and removes', () => {
    const a = newGame(['Ana', 'Luis'], 30);
    const b = { ...newGame(['Eva', 'Leo'], 30), id: 'other' };
    let list = addPaused([], a);
    list = addPaused(list, b);
    expect(list.map((p) => p.id)).toEqual(['other', a.id]);
    list = addPaused(list, nextPlayer(a));
    expect(list.map((p) => p.id)).toEqual([a.id, 'other']);
    expect(describePaused(list[0])).toBe('Ana, Luis · Ronda 1 de 7');
    expect(removePaused(list, 'other')).toHaveLength(1);
  });

  it('ignores broken stored data', () => {
    window.localStorage.setItem(PAUSED_KEY, '[{"id":"x","savedAt":"y","game":{"players":[]}}, 4]');
    expect(loadPaused()).toEqual([]);
  });
});

describe('paused games (flow)', () => {
  it('saves and exits, then continues from the start screen', async () => {
    const user = userEvent.setup();
    render(<Game />);
    const inputs = screen.getAllByRole('textbox');
    await user.type(inputs[0], 'Ana');
    await user.type(inputs[1], 'Luis');
    await user.click(screen.getByRole('button', { name: 'Empezar partida' }));
    await user.click(screen.getByRole('button', { name: 'Siguiente jugador ▶' }));

    await user.click(screen.getByRole('button', { name: 'Nueva' }));
    await user.click(screen.getByRole('button', { name: 'Guardar y salir' }));

    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(JSON.parse(window.localStorage.getItem(PAUSED_KEY) ?? '[]')).toHaveLength(1);
    expect(screen.getByText('Partidas en pausa')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(screen.getByText(/Ronda 1 de 7 · 6 cartas/i)).toBeInTheDocument();
    expect(screen.getByText('Luis', { selector: 'p' })).toBeInTheDocument();
    expect(window.localStorage.getItem(PAUSED_KEY)).toBeNull();
  });

  it('can discard a paused game', async () => {
    const user = userEvent.setup();
    render(<Game />);
    await user.click(screen.getByRole('button', { name: 'Empezar partida' }));
    await user.click(screen.getByRole('button', { name: 'Nueva' }));
    await user.click(screen.getByRole('button', { name: 'Guardar y salir' }));
    await user.click(screen.getByRole('button', { name: /Borrar partida en pausa/ }));
    expect(screen.queryByText('Partidas en pausa')).not.toBeInTheDocument();
    expect(window.localStorage.getItem(PAUSED_KEY)).toBeNull();
  });
});
