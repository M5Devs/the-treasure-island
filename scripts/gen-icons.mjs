import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'public', 'icons');

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let c = 0xffffffff;
  for (const byte of buffer) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const name = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([name, data])), 0);
  return Buffer.concat([length, name, data, crc]);
}

function encodePng(size, pixels) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const stride = size * 4 + 1;
  const raw = Buffer.alloc(stride * size);
  for (let y = 0; y < size; y += 1) {
    raw[y * stride] = 0;
    pixels.copy(raw, y * stride + 1, y * size * 4, (y + 1) * size * 4);
  }
  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function canvas(size) {
  return { size, data: Buffer.alloc(size * size * 4) };
}

function blend(c, x, y, [r, g, b, a], coverage = 1) {
  if (x < 0 || y < 0 || x >= c.size || y >= c.size) return;
  const alpha = (a / 255) * coverage;
  if (alpha <= 0) return;
  const i = (y * c.size + x) * 4;
  const dstA = c.data[i + 3] / 255;
  const outA = alpha + dstA * (1 - alpha);
  if (outA <= 0) return;
  for (let k = 0; k < 3; k += 1) {
    const src = [r, g, b][k];
    c.data[i + k] = Math.round((src * alpha + c.data[i + k] * dstA * (1 - alpha)) / outA);
  }
  c.data[i + 3] = Math.round(outA * 255);
}

function fillRect(c, x, y, w, h, color) {
  for (let py = Math.floor(y); py < Math.ceil(y + h); py += 1) {
    for (let px = Math.floor(x); px < Math.ceil(x + w); px += 1) blend(c, px, py, color);
  }
}

function roundRect(c, x, y, w, h, radius, color) {
  const r = Math.min(radius, w / 2, h / 2);
  for (let py = Math.floor(y); py < Math.ceil(y + h); py += 1) {
    for (let px = Math.floor(x); px < Math.ceil(x + w); px += 1) {
      const dx = Math.max(x + r - px, 0, px - (x + w - r));
      const dy = Math.max(y + r - py, 0, py - (y + h - r));
      const dist = Math.hypot(dx, dy);
      const coverage = Math.max(0, Math.min(1, r + 0.5 - dist));
      if (dist <= r + 0.5) blend(c, px, py, color, coverage);
    }
  }
}

function ellipse(c, cx, cy, rx, ry, color) {
  for (let py = Math.floor(cy - ry - 1); py <= Math.ceil(cy + ry + 1); py += 1) {
    for (let px = Math.floor(cx - rx - 1); px <= Math.ceil(cx + rx + 1); px += 1) {
      const d = Math.hypot((px - cx) / rx, (py - cy) / ry);
      const coverage = Math.max(0, Math.min(1, (1 - d) * Math.min(rx, ry) + 0.5));
      if (coverage > 0) blend(c, px, py, color, coverage);
    }
  }
}

function polygon(c, points, color) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const minX = Math.floor(Math.min(...xs));
  const maxX = Math.ceil(Math.max(...xs));
  const minY = Math.floor(Math.min(...ys));
  const maxY = Math.ceil(Math.max(...ys));
  const inside = (x, y) => {
    let hit = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
      const [xi, yi] = points[i];
      const [xj, yj] = points[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  };
  for (let py = minY; py <= maxY; py += 1) {
    for (let px = minX; px <= maxX; px += 1) {
      if (inside(px + 0.5, py + 0.5)) blend(c, px, py, color);
    }
  }
}

function star(c, cx, cy, outer, color) {
  const points = [];
  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? outer : outer * 0.45;
    points.push([cx + Math.cos(angle) * r, cy + Math.sin(angle) * r]);
  }
  polygon(c, points, color);
}

const GOLD = [255, 201, 60, 255];
const GOLD_DARK = [217, 154, 18, 255];
const WOOD = [154, 100, 49, 255];
const WOOD_DARK = [102, 64, 27, 255];
const SAND = [242, 208, 138, 255];
const GRASS = [99, 196, 107, 255];
const CREAM = [255, 246, 223, 255];

function drawIcon(size, inset) {
  const c = canvas(size);
  const s = size;
  const content = s * (1 - inset * 2);
  const ox = s * inset;
  const oy = s * inset;
  const at = (fx, fy) => [ox + fx * content, oy + fy * content];
  const unit = content / 512;

  fillRect(c, 0, 0, s, s, [11, 61, 99, 255]);
  fillRect(c, 0, 0, s, s * 0.62, [27, 124, 171, 255]);
  fillRect(c, 0, s * 0.62, s, s * 0.38, [11, 74, 114, 255]);

  // sun + glow rings
  const [sunX, sunY] = at(0.22, 0.2);
  ellipse(c, sunX, sunY, 74 * unit, 74 * unit, [255, 233, 176, 40]);
  ellipse(c, sunX, sunY, 52 * unit, 52 * unit, [255, 233, 176, 90]);
  ellipse(c, sunX, sunY, 36 * unit, 36 * unit, [255, 243, 196, 255]);

  // waves
  for (let i = 0; i < 3; i += 1) {
    const [, wy] = at(0.2, 0.74 + i * 0.07);
    ellipse(c, ...at(0.3 + i * 0.1, 0.74 + i * 0.07), 60 * unit, 8 * unit, [191, 233, 245, 70]);
    ellipse(c, ...at(0.72 - i * 0.06, 0.8 + i * 0.05), 50 * unit, 7 * unit, [191, 233, 245, 60]);
  }

  // island
  const [islandX, islandY] = at(0.5, 0.66);
  ellipse(c, islandX, islandY, 150 * unit, 60 * unit, SAND);
  ellipse(c, islandX, islandY - 26 * unit, 112 * unit, 42 * unit, GRASS);

  // palm
  const trunkX = islandX - 74 * unit;
  const trunkY = islandY - 34 * unit;
  roundRect(c, trunkX - 7 * unit, trunkY - 96 * unit, 14 * unit, 100 * unit, 6 * unit, WOOD);
  star(c, trunkX - 4 * unit, trunkY - 108 * unit, 46 * unit, [63, 158, 82, 255]);

  // chest
  const [chestX, chestY] = at(0.54, 0.66);
  const cw = 120 * unit;
  const ch = 66 * unit;
  roundRect(c, chestX - cw / 2, chestY - ch / 2, cw, ch, 12 * unit, WOOD_DARK);
  roundRect(c, chestX - cw / 2 + 4 * unit, chestY - ch / 2 + 4 * unit, cw - 8 * unit, ch - 10 * unit, 10 * unit, WOOD);
  roundRect(c, chestX - cw / 2 - 4 * unit, chestY - ch / 2 - 26 * unit, cw + 8 * unit, 34 * unit, 14 * unit, WOOD_DARK);
  roundRect(c, chestX - cw / 2, chestY - ch / 2 - 22 * unit, cw, 26 * unit, 11 * unit, WOOD);
  [-0.28, 0, 0.28].forEach((f) => {
    roundRect(c, chestX + f * cw - 5 * unit, chestY - ch / 2 - 24 * unit, 10 * unit, ch + 22 * unit, 4 * unit, GOLD_DARK);
  });
  roundRect(c, chestX - 16 * unit, chestY - 6 * unit, 32 * unit, 28 * unit, 6 * unit, GOLD_DARK);
  roundRect(c, chestX - 12 * unit, chestY - 2 * unit, 24 * unit, 20 * unit, 5 * unit, GOLD);

  // sparkle star above the chest
  star(c, chestX + 66 * unit, chestY - 78 * unit, 26 * unit, CREAM);
  return c;
}

mkdirSync(OUT, { recursive: true });
for (const [name, size, inset] of [
  ['icon-192.png', 192, 0.08],
  ['icon-512.png', 512, 0.08],
  ['maskable-512.png', 512, 0.16],
  ['apple-touch-icon.png', 180, 0.08],
]) {
  const image = drawIcon(size, inset);
  writeFileSync(join(OUT, name), encodePng(size, image.data));
  console.log(`wrote public/icons/${name}`);
}
