// Generates the PNG app icons (no dependencies): a card with a heart on felt green.
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function png(size, pixel) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const [r, g, b] = pixel(x, y);
      const o = y * (size * 4 + 1) + 1 + x * 4;
      raw[o] = r;
      raw[o + 1] = g;
      raw[o + 2] = b;
      raw[o + 3] = 255;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const FELT = [12, 59, 46];
const FELT_LIGHT = [20, 82, 63];
const CREAM = [246, 241, 228];
const RED = [200, 40, 52];

const mix = (a, b, t) => a.map((v, i) => Math.round(v * (1 - t) + b[i] * t));

// Coverage 0..1 of a shape at (x, y) using 3x3 supersampling.
function coverage(inside, x, y) {
  let hit = 0;
  for (let sy = 0; sy < 3; sy++)
    for (let sx = 0; sx < 3; sx++) if (inside(x + (sx + 0.5) / 3, y + (sy + 0.5) / 3)) hit++;
  return hit / 9;
}

function roundedRect(cx, cy, w, h, r) {
  return (x, y) => {
    const dx = Math.abs(x - cx) - (w / 2 - r);
    const dy = Math.abs(y - cy) - (h / 2 - r);
    if (dx <= 0 || dy <= 0) return Math.abs(x - cx) <= w / 2 && Math.abs(y - cy) <= h / 2;
    return dx * dx + dy * dy <= r * r;
  };
}

function heart(cx, cy, scale) {
  return (x, y) => {
    const px = (x - cx) / scale;
    const py = -(y - cy) / scale;
    const a = px * px + py * py - 1;
    return a * a * a - px * px * py * py * py <= 0;
  };
}

/** `fullBleed` icons fill the whole square (the OS masks them); others have rounded corners. */
function makeIcon(size, { fullBleed, cardScale }) {
  const cardW = size * cardScale;
  const cardH = cardW * 1.4;
  const card = roundedRect(size / 2, size / 2, cardW, cardH, cardW * 0.1);
  const h = heart(size / 2, size / 2 + cardW * 0.03, cardW * 0.28);
  const corner = roundedRect(size / 2, size / 2, size, size, size * 0.22);

  return png(size, (x, y) => {
    const t = Math.min(1, Math.hypot(x - size / 2, y - size * 0.2) / (size * 0.9));
    let color = mix(FELT_LIGHT, FELT, t);
    if (!fullBleed) {
      const a = coverage(corner, x, y);
      if (a < 1) color = mix([6, 36, 27], color, a); // behind the corners
    }
    const c = coverage(card, x, y);
    if (c > 0) color = mix(color, CREAM, c);
    const hv = coverage(h, x, y);
    if (hv > 0) color = mix(color, RED, hv);
    return color;
  });
}

mkdirSync('public/icons', { recursive: true });
writeFileSync('public/icons/icon-192.png', makeIcon(192, { fullBleed: false, cardScale: 0.5 }));
writeFileSync('public/icons/icon-512.png', makeIcon(512, { fullBleed: false, cardScale: 0.5 }));
// Safe zone for maskable icons: keep the card small and fill the whole square.
writeFileSync(
  'public/icons/icon-maskable-512.png',
  makeIcon(512, { fullBleed: true, cardScale: 0.4 }),
);
// iOS rounds the corners itself, so it also gets a full-bleed square.
writeFileSync(
  'public/icons/apple-touch-icon.png',
  makeIcon(180, { fullBleed: true, cardScale: 0.46 }),
);
console.log('icons written');
