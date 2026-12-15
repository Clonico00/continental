import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Game from '@/components/Game';
import { ROUNDS } from '@/lib/game';

vi.mock('@/lib/use-wake-lock', () => ({ useWakeLock: () => {} }));

describe('Rules screen', () => {
  it('opens from the start screen with every round and the scoring', async () => {
    const user = userEvent.setup();
    render(<Game />);
    await user.click(screen.getByRole('button', { name: 'Reglas del juego' }));
    const dialog = screen.getByRole('dialog', { name: 'Reglas' });
    for (const r of ROUNDS) expect(dialog).toHaveTextContent(`${r.number} · ${r.cards} cartas`);
    expect(within(dialog).getByText('Comodín', { selector: 'span' })).toBeInTheDocument();
    expect(dialog).toHaveTextContent('-10');
    await user.click(within(dialog).getByRole('button', { name: 'Cerrar' }));
    expect(screen.queryByRole('dialog', { name: 'Reglas' })).not.toBeInTheDocument();
  });

  it('opens during a game without losing it', async () => {
    const user = userEvent.setup();
    render(<Game />);
    await user.click(screen.getByRole('button', { name: 'Empezar partida' }));
    await user.click(screen.getByRole('button', { name: 'Ver reglas' }));
    await user.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(screen.getByText(/Ronda 1 de 7 · 6 cartas/i)).toBeInTheDocument();
  });
});
