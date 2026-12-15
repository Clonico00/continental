'use client';

import { useState } from 'react';
import {
  exportFileName,
  exportJson,
  exportText,
  formatDate,
  playerStats,
  type HistoryEntry,
} from '@/lib/history';

interface HistoryProps {
  history: HistoryEntry[];
  onClose: () => void;
  onClear: () => void;
}

function download(history: HistoryEntry[]) {
  const blob = new Blob([exportJson(history)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = exportFileName();
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function shareOrCopy(history: HistoryEntry[]): Promise<string> {
  const text = exportText(history);
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: 'Continental · historial', text });
      return 'Compartido';
    } catch {
      /* cancelled or unsupported: fall through to copying */
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return 'Copiado al portapapeles';
  } catch {
    return 'No se pudo copiar';
  }
}

export default function History({ history, onClose, onClear }: HistoryProps) {
  const [note, setNote] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const stats = playerStats(history);
  const empty = history.length === 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Historial"
      className="screen fixed inset-0 z-30 overflow-y-auto bg-felt-dark"
    >
      <div className="mx-auto max-w-md pb-6">
        <h1 className="pt-2 text-center text-2xl font-bold">Historial</h1>
        <p className="mb-4 mt-1 text-center text-sm text-card/60">
          Se guarda solo en este dispositivo. Si borras los datos del navegador o desinstalas la
          app, se pierde: exporta para conservarlo.
        </p>

        {empty ? (
          <p className="rounded-2xl bg-black/25 p-5 text-center text-card/70">
            Aún no hay partidas. Aparecen aquí al terminar la última ronda.
          </p>
        ) : (
          <>
            <section aria-label="Victorias" className="rounded-2xl bg-black/25 p-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-gold">
                Victorias
              </h2>
              <ul className="mt-2">
                {stats.map((s) => (
                  <li key={s.name} className="flex justify-between gap-3 py-1">
                    <span className="min-w-0 truncate">{s.name}</span>
                    <span className="shrink-0 tabular-nums text-card/80">
                      {s.wins} de {s.games}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-label="Partidas" className="mt-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-gold">Partidas</h2>
              <ul className="mt-2">
                {history.map((h) => (
                  <li key={h.id} className="mb-3 rounded-2xl bg-black/25 p-4">
                    <p className="text-xs text-card/60">{formatDate(h.date)}</p>
                    <p className="mt-1 break-words font-semibold text-gold">
                      🏆 {h.winners.join(' y ')}
                    </p>
                    <p className="mt-1 break-words text-sm text-card/80">
                      {h.players.map((p, i) => `${p} ${h.totals[i]}`).join(' · ')}
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            <div className="mt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  download(history);
                  setNote('Archivo descargado');
                }}
                className="h-12 rounded-xl bg-gold text-base font-bold text-felt-dark"
              >
                Descargar
              </button>
              <button
                type="button"
                onClick={() => void shareOrCopy(history).then(setNote)}
                className="h-12 rounded-xl border border-card/30 text-base font-semibold"
              >
                Compartir
              </button>
            </div>
            <p role="status" className="mt-2 min-h-5 text-center text-sm text-card/70">
              {note}
            </p>

            {confirmClear ? (
              <div className="mt-2 rounded-2xl border border-danger/50 p-4 text-center">
                <p className="text-sm">¿Borrar todo el historial? No se puede deshacer.</p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="h-11 rounded-xl border border-card/30"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClear();
                      setConfirmClear(false);
                    }}
                    className="h-11 rounded-xl bg-danger font-bold text-felt-dark"
                  >
                    Borrar
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="mt-1 h-11 w-full text-sm text-danger underline"
              >
                Borrar historial
              </button>
            )}
          </>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-4 h-14 w-full rounded-2xl border border-card/30 text-lg font-semibold"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}
