'use client';

import dynamic from 'next/dynamic';

// The game reads localStorage, so it only renders in the browser.
const Game = dynamic(() => import('@/components/Game'), {
  ssr: false,
  loading: () => (
    <div className="screen flex items-center justify-center text-5xl" aria-label="Cargando">
      🂡
    </div>
  ),
});

export default function GameLoader() {
  return <Game />;
}
