'use client';

import { CARD_POINTS, OUT_ALL_POINTS, ROUNDS } from '@/lib/game';

interface RulesProps {
  onClose: () => void;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-4 rounded-2xl bg-black/25 p-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-gold">{title}</h2>
      <div className="mt-2 space-y-2 text-sm leading-relaxed text-card/85">{children}</div>
    </section>
  );
}

const POINTS: { label: string; points: number }[] = [
  { label: 'Del 2 al 10', points: 0 },
  { label: 'J, Q, K', points: CARD_POINTS.J },
  { label: 'As', points: CARD_POINTS.A },
  { label: 'Comodín', points: CARD_POINTS.JOKER },
];

export default function Rules({ onClose }: RulesProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Reglas"
      className="screen fixed inset-0 z-30 overflow-y-auto bg-felt-dark"
    >
      <div className="mx-auto max-w-md pb-6">
        <h1 className="pt-2 text-center text-2xl font-bold">Reglas</h1>
        <p className="mt-1 text-center text-sm text-card/60">
          Continental con cartas de verdad. La app lleva el tiempo y las cuentas.
        </p>

        <Section title="La idea">
          <p>
            Se juega por rondas. En cada una repartís más cartas y hay que bajarse con unas figuras
            concretas. Quien se queda sin cartas cierra la ronda, y los demás suman puntos por las
            cartas que les quedan. <strong>Gana quien menos puntos tenga al final.</strong>
          </p>
        </Section>

        <Section title="Las rondas">
          <ul>
            {ROUNDS.map((r) => (
              <li
                key={r.number}
                className="flex items-baseline justify-between gap-3 border-t border-card/10 py-1.5 first:border-t-0"
              >
                <span className="shrink-0 font-semibold text-card">
                  {r.number} · {r.cards} cartas
                </span>
                <span className="min-w-0 text-right">{r.goal}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Las figuras">
          <p>
            <strong>Trío:</strong> tres o más cartas del mismo número.
          </p>
          <p>
            <strong>Escalera:</strong> cuatro o más cartas seguidas, del mismo palo. El orden es 2,
            3, 4, 5, 6, 7, 8, 9, 10, J, Q, K, A. El As va al final, y también puede ir antes del 2.
          </p>
          <p>
            <strong>Comodín:</strong> sustituye a la carta que necesites.
          </p>
          <p>
            <strong>Bajarse:</strong> poner las figuras de la ronda sobre la mesa.
          </p>
        </Section>

        <Section title="Los puntos">
          <ul>
            {POINTS.map((p) => (
              <li
                key={p.label}
                className="flex justify-between gap-3 border-t border-card/10 py-1.5 first:border-t-0"
              >
                <span>{p.label}</span>
                <span className="tabular-nums text-card">
                  {p.points === 0 ? 'su número' : `${p.points} pts`}
                </span>
              </li>
            ))}
          </ul>
          <p>
            Quien cierra la ronda suma <strong>0</strong>. Si se baja de golpe, con todas las cartas
            a la vez y sin cartas extra que colocar, suma <strong>{OUT_ALL_POINTS}</strong>.
          </p>
        </Section>

        <Section title="Pecar">
          <p>Es coger una carta fuera de tu turno. Como castigo, también robas una carta de más.</p>
        </Section>

        <Section title="Varias barajas">
          <p>
            Se suele jugar con dos o más barajas, así que puede haber cartas repetidas y varios
            comodines. Al contar, la app deja marcar la misma carta tantas veces como haga falta.
          </p>
        </Section>

        <Section title="Con la app">
          <p>
            Pon los jugadores y el tiempo por turno. Pasa el turno cuando alguien juegue. Cuando
            alguien cierre, pulsa <em>Contar puntos</em>, marca las cartas que le quedan a cada uno
            y guarda la ronda. Al terminar la última, la partida pasa al historial.
          </p>
        </Section>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 h-14 w-full rounded-2xl bg-gold text-lg font-bold text-felt-dark"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}
