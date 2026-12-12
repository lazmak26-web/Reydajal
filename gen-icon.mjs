#!/usr/bin/env node
import fs from 'node:fs';
import zlib from 'node:zlib';

const W = 512, SS = 3, S = W * SS;
const buf = new Uint8ClampedArray(S * S * 4);

const put = (x, y, r, g, b, a = 255) => {
  if (x < 0 || y < 0 || x >= S || y >= S) return;
  const i = (y * S + x) * 4;
  const sa = a / 255, da = buf[i + 3] / 255;
  const oa = sa + da * (1 - sa);
  if (oa === 0) return;
  buf[i]     = (r * sa + buf[i] * da * (1 - sa)) / oa;
  buf[i + 1] = (g * sa + buf[i + 1] * da * (1 - sa)) / oa;
  buf[i + 2] = (b * sa + buf[i + 2] * da * (1 - sa)) / oa;
  buf[i + 3] = oa * 255;
};

/* real erase: alpha 0, colour left alone */
const erase = (x, y) => {
  if (x < 0 || y < 0 || x >= S || y >= S) return;
  buf[(y * S + x) * 4 + 3] = 0;
};

const rect = (x0, y0, x1, y1, c) => {
  for (let y = Math.floor(y0); y < y1; y++)
    for (let x = Math.floor(x0); x < x1; x++) put(x, y, c[0], c[1], c[2], c[3] ?? 255);
};

const rrect = (x0, y0, x1, y1, r, c) => {
  rect(x0, y0, x1, y1, c);
  for (let y = Math.floor(y0); y < y1; y++) {
    for (let x = Math.floor(x0); x < x1; x++) {
      const cx = Math.min(Math.max(x, x0 + r), x1 - r);
      const cy = Math.min(Math.max(y, y0 + r), y1 - r);
      if ((x - cx) ** 2 + (y - cy) ** 2 > r * r + 0.5) erase(x, y);
    }
  }
};

const ell = (cx, cy, rx, ry, c) => {
  for (let y = cy - ry; y <= cy + ry; y++)
    for (let x = cx - rx; x <= cx + rx; x++) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d <= 1) put(x, y, c[0], c[1], c[2], c[3] ?? 255);
    }
};

let seed = 20251225;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

/* background */
for (let y = 0; y < S; y++) {
  const t = y / S;
  const r = 5 + 9 * t, g = 10 + 16 * t, b = 22 + 26 * t;
  for (let x = 0; x < S; x++) {
    const dx = (x - S / 2) / S, dy = (y - S * 0.35) / S;
    const glow = Math.max(0, 1 - Math.hypot(dx, dy) * 2.6) * 46;
    put(x, y, r + glow * 0.35, g + glow * 0.6, b + glow);
  }
}

/* snow */
for (let i = 0; i < 150; i++) {
  const r = 1 + rnd() * 2.6;
  ell(rnd() * S, rnd() * S, r, r, [232, 246, 255, 70 + rnd() * 90]);
}

/* snow mound */
ell(S / 2, S * 0.995, S * 0.78, S * 0.19, [246, 251, 255]);
ell(S * 0.18, S * 0.97, S * 0.26, S * 0.11, [238, 247, 255]);

/* box shadow */
ell(S / 2, S * 0.885, S * 0.44, S * 0.06, [0, 0, 0, 90]);

/* box body, gradient then rounded corners */
const bx0 = S * 0.285, bx1 = S * 0.715, by0 = S * 0.505, by1 = S * 0.855;
for (let y = by0; y < by1; y++) {
  const t = (y - by0) / (by1 - by0);
  const c = [225 - 55 * t, 58 - 12 * t, 70 - 14 * t];
  for (let x = bx0; x < bx1; x++) put(x, y, c[0], c[1], c[2]);
}
for (let y = by0; y < by1; y++) {
  for (let x = bx0; x < bx1; x++) {
    const cx = Math.min(Math.max(x, bx0 + 16 * SS), bx1 - 16 * SS);
    const cy = Math.min(Math.max(y, by0 + 16 * SS), by1 - 16 * SS);
    if ((x - cx) ** 2 + (y - cy) ** 2 > (16 * SS) ** 2) erase(x, y);
  }
}

/* lid */
rrect(bx0 - 6 * SS, by0 - 6 * SS, bx1 + 6 * SS, by0 + 30 * SS, 10 * SS, [240, 74, 86]);
rect(bx0 - 6 * SS, by0 + 26 * SS, bx1 + 6 * SS, by0 + 32 * SS, [176, 30, 44]);

/* ribbons */
const gold = [255, 209, 102], goldD = [212, 156, 46];
rect(S * 0.465, by0 - 8 * SS, S * 0.535, by1, gold);
rect(S * 0.465, by0 - 8 * SS, S * 0.485, by1, goldD);
rect(bx0, S * 0.655, bx1, S * 0.712, gold);
rect(bx0, S * 0.712, bx1, S * 0.722, goldD);

/* bow */
ell(S * 0.415, S * 0.475, S * 0.085, S * 0.052, gold);
ell(S * 0.585, S * 0.475, S * 0.085, S * 0.052, gold);
ell(S * 0.415, S * 0.475, S * 0.052, S * 0.03, goldD);
ell(S * 0.585, S * 0.475, S * 0.052, S * 0.03, goldD);
ell(S * 0.5, S * 0.478, S * 0.038, S * 0.036, gold);

/* highlight — skip erased pixels so corners stay cut */
for (let y = by0; y < by0 + 90 * SS; y++) {
  const a = Math.max(0, 1 - (y - by0) / (90 * SS)) * 40;
  for (let x = bx0; x < bx1; x++) {
    if (buf[(y * S + x) * 4 + 3] === 0) continue;
    put(x, y, 255, 255, 255, a);
  }
}

/* downsample */
const out = Buffer.alloc(W * W * 4);
for (let y = 0; y < W; y++) {
  for (let x = 0; x < W; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let sy = 0; sy < SS; sy++) {
      for (let sx = 0; sx < SS; sx++) {
        const i = ((y * SS + sy) * S + (x * SS + sx)) * 4;
        const al = buf[i + 3] / 255;
        r += buf[i] * al; g += buf[i + 1] * al; b += buf[i + 2] * al; a += al;
      }
    }
    const n = SS * SS, o = (y * W + x) * 4;
    if (a > 0) { out[o] = r / a; out[o + 1] = g / a; out[o + 2] = b / a; }
    out[o + 3] = (a / n) * 255;
  }
}

/* encode */
const TBL = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c; }
  return t;
})();
const crc = b => { let c = -1; for (let i = 0; i < b.length; i++) c = TBL[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc(body));
  return Buffer.concat([len, body, c]);
};

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(W, 4);
ihdr[8] = 8; ihdr[9] = 6;

const raw = Buffer.alloc((W * 4 + 1) * W);
for (let y = 0; y < W; y++) {
  raw[y * (W * 4 + 1)] = 0;
  out.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4);
}

fs.mkdirSync('public', { recursive: true });
fs.writeFileSync('public/icon.png', Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', ihdr),
  chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]));

console.log('wrote public/icon.png (512x512)');
