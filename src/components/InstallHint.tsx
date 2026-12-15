'use client';

import { useState } from 'react';

const KEY = 'continental-install-hint-v1';

function shouldShow(): boolean {
  try {
    if (window.localStorage.getItem(KEY)) return false;
    const ua = window.navigator.userAgent;
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (/Mac/.test(ua) && 'ontouchend' in document);
    const standalone =
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true ||
      (typeof window.matchMedia === 'function' &&
        window.matchMedia('(display-mode: standalone)').matches);
    return isIOS && !standalone;
  } catch {
    return false;
  }
}

/** On iPhone Safari, explains how to put the app on the home screen. */
export default function InstallHint() {
  const [visible, setVisible] = useState(() => shouldShow());
  if (!visible) return null;

  const dismiss = () => {
    try {
      window.localStorage.setItem(KEY, '1');
    } catch {
      /* ignore */
    }
    setVisible(false);
  };

  return (
    <div className="rounded-2xl bg-black/25 p-4 text-sm text-card/90" role="note">
      <p className="font-semibold text-card">Ponla en tu pantalla de inicio</p>
      <p className="mt-1 leading-relaxed">
        Pulsa Compartir en Safari y elige «Añadir a pantalla de inicio». Se abre a pantalla completa
        y funciona sin conexión.
      </p>
      <button type="button" onClick={dismiss} className="mt-3 text-gold underline">
        Entendido
      </button>
    </div>
  );
}
