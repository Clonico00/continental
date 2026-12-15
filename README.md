# 🂡 Continental

Guía de turnos con **temporizador** y **recuento automático de puntos** para jugar al Continental con cartas de verdad. Es una PWA: se instala desde el navegador en iPhone y Android, funciona sin conexión y no necesita tienda de apps.

## Cómo se usa

1. **Jugadores y tiempo:** escribe los nombres y elige los segundos por turno (por defecto 30).
2. **Turnos:** muestra la ronda, el objetivo ("2 tríos"), de quién es el turno y una cuenta atrás. Pita en los últimos 3 segundos y al acabar, y la pantalla se mantiene encendida.
3. **Recuento:** cuando alguien cierra la ronda, cada jugador marca las cartas que le quedan en la mano y la app suma. Sirve con 2 o más barajas: se puede tocar la misma carta tantas veces como haga falta.
4. **Marcador:** tabla por rondas con totales. La siguiente ronda la empieza el jugador siguiente. Al terminar, anuncia al ganador (menos puntos).

La partida se guarda sola: si cierras la app, la retomas donde estabas.

5. **Pausa:** en la partida, `Nueva` → **Guardar y salir** deja la partida en pausa (hasta 10) y aparece en la pantalla de inicio para **Continuar** o borrar.
6. **Historial:** al terminar la última ronda, la partida se guarda en el historial con jugadores, puntos y ganador, y se cuentan las victorias de cada uno. Vive solo en el dispositivo (`localStorage`, sin servidor ni base de datos): se pierde si se borran los datos del navegador, así que se puede **descargar** (JSON) o **compartir/copiar** como texto.

## Reglas que usa

| Ronda | Cartas | Objetivo |
|---|---|---|
| 1 | 6 | 2 tríos |
| 2 | 7 | 1 trío y 1 escalera de 4 |
| 3 | 8 | 2 escaleras de 4 |
| 4 | 9 | 3 tríos |
| 5 | 10 | 2 tríos y 1 escalera de 4 |
| 6 | 11 | 1 trío y 2 escaleras de 4 |
| 7 | 12 | 3 escaleras de 4, sin que sobre ninguna carta |

Puntos de las cartas: del 2 al 10, su número · J, Q, K = 10 · As = 20 · Comodín = 50. Quien cierra la ronda suma 0, y **−10** si se baja de golpe sin cartas extra. Gana quien menos puntos tenga.

Las rondas 4 a 6 siguen el Continental clásico. Si en tu familia son distintas, edita `ROUNDS` en `src/lib/game.ts`.

## Compatibilidad

Pensada para móviles antiguos y nuevos: Next.js 15 y Tailwind 3 generan código compatible con iOS 15 y Android con Chrome reciente en adelante. Lo que no existe en un dispositivo (vibración en iPhone, pantalla siempre encendida en iOS antiguos) simplemente no se usa.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:3000
npm run test:run # tests
npm run build    # producción
```

Los iconos se generan con `node scripts/make-icons.mjs`.

## Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 3 · Vitest + Testing Library. Sin servidor ni base de datos: todo ocurre en el dispositivo.
