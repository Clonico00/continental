# 🂡 Continental

Guía de turnos con **temporizador** y **recuento automático de puntos** para jugar al Continental con cartas de verdad. No es un juego de cartas digital: las cartas son las de la mesa, y la app lleva el tiempo, las rondas y las cuentas.

**[🔗 Abrir la app](https://micontinental.vercel.app)** · Es una PWA: se instala desde el navegador en iPhone y Android, funciona sin conexión y no necesita tienda de apps.

## ✨ Qué hace

1. **Jugadores y tiempo** — Escribe los nombres (de 2 a 10) y elige los segundos por turno (por defecto 30).
2. **Turnos** — Muestra la ronda, las cartas que se reparten, el objetivo ("2 tríos"), de quién es el turno y una cuenta atrás. Pita en los últimos 3 segundos y al acabar, vibra donde se puede y mantiene la pantalla encendida.
3. **Recuento** — Cuando alguien cierra la ronda, cada jugador marca las cartas que le quedan y la app suma. Funciona con **2 o más barajas**: se puede marcar la misma carta tantas veces como haga falta, y hay varios comodines.
4. **Marcador** — Tabla por rondas con totales. La siguiente ronda la empieza el jugador siguiente. Al terminar, anuncia al ganador (o el empate).
5. **Pausa** — En la partida, `Nueva` → **Guardar y salir** deja la partida en pausa (hasta 10) y aparece en la pantalla de inicio para **Continuar** o borrar.
6. **Historial** — Al terminar la última ronda, la partida se guarda con jugadores, puntos y ganador, y se cuentan las victorias de cada jugador. Se puede **descargar** (JSON) o **compartir/copiar** como texto.
7. **Reglas** — Una pantalla con las reglas explicadas, accesible desde el inicio y durante la partida.

La partida en curso se guarda sola: si cierras la app, la retomas donde estabas.

## 🎴 Reglas que usa

| Ronda | Cartas | Objetivo |
|---|---|---|
| 1 | 6 | 2 tríos |
| 2 | 7 | 1 trío y 1 escalera de 4 |
| 3 | 8 | 2 escaleras de 4 |
| 4 | 9 | 3 tríos |
| 5 | 10 | 2 tríos y 1 escalera de 4 |
| 6 | 11 | 1 trío y 2 escaleras de 4 |
| 7 | 12 | 3 escaleras de 4, sin que sobre ninguna carta |

- **Orden de las cartas:** 2, 3, 4, 5, 6, 7, 8, 9, 10, J, Q, K, A. El As va al final y también antes del 2.
- **Puntos de las cartas que quedan en la mano:** del 2 al 10, su número · J, Q, K = 10 · As = 20 · Comodín = 50.
- **Quien cierra la ronda** suma 0, y **−10** si se baja de golpe, con todas las cartas a la vez y sin cartas extra.
- **Pecar:** coger una carta fuera de turno; como castigo, se roba una carta de más.
- **Gana** quien menos puntos tenga al final.

Si en tu familia alguna ronda es distinta, se cambia en `ROUNDS`, dentro de `src/lib/game.ts`. La pantalla de reglas, el turno y el recuento leen de ahí.

## 🏗 Cómo está montada

No hay servidor ni base de datos: todo ocurre en el dispositivo.

```
Móvil (PWA)  ──►  Vercel (solo sirve los archivos estáticos)
   └─ localStorage: partida en curso · partidas en pausa · historial
```

| Se guarda | Clave en `localStorage` | Qué pasa al borrar los datos del navegador |
|---|---|---|
| Partida en curso | `continental-game-v1` | Se pierde |
| Partidas en pausa | `continental-paused-v1` | Se pierden |
| Historial | `continental-history-v1` | Se pierde: por eso se puede exportar |

```
src/lib/         lógica pura y sin React: rondas, puntos, temporizador, historial, pausa
src/components/  pantallas: inicio, turno, recuento, marcador, historial, reglas
public/          manifest, service worker e iconos
```

- **Temporizador por marca de tiempo:** guarda la hora de fin en vez de restar segundos, así sigue exacto aunque el móvil ralentice la pestaña.
- **Sonido y vibración:** se activan con el primer toque (los móviles lo exigen) y fallan en silencio donde no existen.
- **Sin conexión:** un service worker guarda los archivos de la app.

## 📱 Compatibilidad

Pensada para móviles antiguos y nuevos: Next.js 15 y Tailwind 3 generan código compatible con iOS 15 y Android con Chrome reciente en adelante. Lo que no existe en un dispositivo (vibración en iPhone, pantalla siempre encendida en iOS antiguos) simplemente no se usa.

Revisada en 16 tamaños de pantalla, de 280 px (móvil plegado) a tablet, en vertical y horizontal: sin desbordes ni elementos solapados. El círculo del temporizador se adapta al ancho y al alto.

## 🔐 Seguridad

- Sin servidor, sin cuentas y sin datos personales: nada sale del dispositivo.
- Cabeceras de seguridad: CSP sin terceros permitidos, protección contra iframes, `nosniff`, política de referrer y de permisos.
- Dependabot vigila las dependencias.

## 🛠 Desarrollo

```bash
npm install
npm run dev       # http://localhost:3000
npm run test:run  # tests
npm run type-check
npm run build     # producción
```

Los iconos se generan con `node scripts/make-icons.mjs`. El despliegue es el de cualquier proyecto Next.js en Vercel: se importa el repositorio y cada subida a `master` se publica sola.

## 🧱 Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 3 · Vitest + Testing Library · Vercel.

## 👤 Autor

Desarrollado por **Javier Martínez García** · [LinkedIn](https://www.linkedin.com/in/javier-martinez-garcia-dev)
