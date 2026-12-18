// Small RGBA image helpers for previews and contact sheets.
import { readFileSync, writeFileSync } from 'node:fs';
import { decode, png } from './png.mjs';

export const load = path => decode(readFileSync(path));
export const blank = (width, height, rgb = [24, 24, 28]) => {
  const data = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i++) data.set([...rgb, 255], i * 4);
  return { width, height, data };
};

// Flatten transparency over a checkerboard so it is visible, then write RGB.
export function save(img, path, force) {
  const { width, height, data } = img, rgb = new Uint8Array(width * height * 3);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = y * width + x, a = data[i * 4 + 3] / 255, check = ((x >> 3) + (y >> 3)) & 1 ? 200 : 150;
    for (let c = 0; c < 3; c++) rgb[i * 3 + c] = Math.round(data[i * 4 + c] * a + check * (1 - a));
  }
  writeFileSync(path, png(rgb, width, height, 1, 3), { flag: force ? 'w' : 'wx' });
}

export function crop(img, [fx0, fy0, fx1, fy1]) {
  const x0 = Math.max(0, Math.floor(fx0 * img.width)), y0 = Math.max(0, Math.floor(fy0 * img.height));
  const x1 = Math.min(img.width, Math.ceil(fx1 * img.width)), y1 = Math.min(img.height, Math.ceil(fy1 * img.height));
  if (x1 <= x0 || y1 <= y0) throw Error('crop area is empty');
  const out = { width: x1 - x0, height: y1 - y0, data: new Uint8Array((x1 - x0) * (y1 - y0) * 4) };
  for (let y = y0; y < y1; y++) out.data.set(img.data.subarray((y * img.width + x0) * 4, (y * img.width + x1) * 4), (y - y0) * out.width * 4);
  return out;
}

// Area-average when shrinking, nearest neighbour when enlarging (keeps pixels honest).
export function resize(img, width, height) {
  width = Math.max(1, Math.round(width)); height = Math.max(1, Math.round(height));
  const out = { width, height, data: new Uint8Array(width * height * 4) }, sx = img.width / width, sy = img.height / height;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const o = (y * width + x) * 4;
    if (sx <= 1 && sy <= 1) { out.data.set(img.data.subarray(((Math.floor(y * sy) * img.width) + Math.floor(x * sx)) * 4, ((Math.floor(y * sy) * img.width) + Math.floor(x * sx)) * 4 + 4), o); continue; }
    const xa = Math.floor(x * sx), xb = Math.max(xa + 1, Math.floor((x + 1) * sx)), ya = Math.floor(y * sy), yb = Math.max(ya + 1, Math.floor((y + 1) * sy));
    const sum = [0, 0, 0, 0];
    for (let v = ya; v < yb; v++) for (let u = xa; u < xb; u++) for (let c = 0; c < 4; c++) sum[c] += img.data[(v * img.width + u) * 4 + c];
    const n = (xb - xa) * (yb - ya);
    for (let c = 0; c < 4; c++) out.data[o + c] = Math.round(sum[c] / n);
  }
  return out;
}

export const fit = (img, long) => { const k = long / Math.max(img.width, img.height); return resize(img, img.width * k, img.height * k); };

export function blit(dst, src, ox, oy) {
  for (let y = 0; y < src.height; y++) {
    if (oy + y < 0 || oy + y >= dst.height) continue;
    for (let x = 0; x < src.width; x++) {
      if (ox + x < 0 || ox + x >= dst.width) continue;
      dst.data.set(src.data.subarray((y * src.width + x) * 4, (y * src.width + x) * 4 + 4), ((oy + y) * dst.width + ox + x) * 4);
    }
  }
}

// Dashed guide lines in alternating dark and light so they show on any image.
export function guides(img, kind) {
  const fractions = { thirds: [1 / 3, 2 / 3], golden: [0.382, 0.618], quarters: [0.25, 0.5, 0.75], center: [0.5] }[kind];
  if (!fractions) throw Error('grid must be thirds, golden, quarters or center');
  const mark = (x, y, k) => { const o = (y * img.width + x) * 4, v = (k >> 2) & 1 ? 255 : 0; img.data.set([v, v, v, 255], o); };
  for (const f of fractions) {
    const gx = Math.round(f * (img.width - 1)), gy = Math.round(f * (img.height - 1));
    for (let y = 0; y < img.height; y++) mark(gx, y, y);
    for (let x = 0; x < img.width; x++) mark(x, gy, x);
  }
  return img;
}

const GLYPHS = {
  0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001',
  5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111',
  '.': '000000000000010', '-': '000000111000000', ' ': '000000000000000'
};
export function label(img, text, ox, oy, size = 3) {
  const chars = String(text).split('').filter(c => GLYPHS[c]), w = chars.length * 4 * size + size, h = 7 * size;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (ox + x >= img.width || oy + y >= img.height) continue;
    img.data.set([0, 0, 0, 255], ((oy + y) * img.width + ox + x) * 4);
  }
  chars.forEach((c, n) => {
    for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) if (GLYPHS[c][r * 3 + q] === '1')
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const px = ox + size + n * 4 * size + q * size + x, py = oy + size + r * size + y;
        if (px < img.width && py < img.height) img.data.set([255, 255, 255, 255], (py * img.width + px) * 4);
      }
  });
}

// Tiles in a grid, each labelled with a number, on a dark background.
export function sheet(images, tile, labels) {
  const cols = Math.ceil(Math.sqrt(images.length)), rows = Math.ceil(images.length / cols), gap = 12;
  const fitted = images.map(im => fit(im, tile));
  const cellW = Math.max(...fitted.map(f => f.width)), cellH = Math.max(...fitted.map(f => f.height));
  const out = blank(cols * cellW + (cols + 1) * gap, rows * cellH + (rows + 1) * gap);
  fitted.forEach((f, i) => {
    const x = gap + (i % cols) * (cellW + gap), y = gap + Math.floor(i / cols) * (cellH + gap);
    blit(out, f, x + Math.floor((cellW - f.width) / 2), y + Math.floor((cellH - f.height) / 2));
    label(out, labels?.[i] ?? i + 1, x + 4, y + 4);
  });
  return out;
}

// Dominant colours by median cut over a sample of opaque pixels.
export function dominant(img, k = 6) {
  const step = Math.max(1, Math.floor(img.width * img.height / 60000)), px = [];
  for (let i = 0; i < img.width * img.height; i += step) if (img.data[i * 4 + 3] > 127) px.push([img.data[i * 4], img.data[i * 4 + 1], img.data[i * 4 + 2]]);
  let boxes = [px];
  while (boxes.length < k) {
    let best = -1, channel = 0, spread = 0;
    boxes.forEach((b, i) => {
      if (b.length < 2) return;
      for (let c = 0; c < 3; c++) {
        let lo = 255, hi = 0;
        for (const p of b) { lo = Math.min(lo, p[c]); hi = Math.max(hi, p[c]); }
        if (hi - lo > spread) { spread = hi - lo; best = i; channel = c; }
      }
    });
    if (best < 0 || spread < 6) break;
    const b = boxes[best].sort((p, q) => p[channel] - q[channel]), mid = b.length >> 1;
    boxes.splice(best, 1, b.slice(0, mid), b.slice(mid));
  }
  // Refine with a few k-means passes so shares reflect real pixel counts.
  let centres = boxes.filter(b => b.length).map(b => [0, 1, 2].map(c => b.reduce((s, p) => s + p[c], 0) / b.length));
  let counts = [];
  for (let pass = 0; pass < 4; pass++) {
    const sums = centres.map(() => [0, 0, 0]);
    counts = centres.map(() => 0);
    for (const p of px) {
      let best = 0, bd = Infinity;
      centres.forEach((c, i) => { const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2; if (d < bd) { bd = d; best = i; } });
      counts[best]++; for (let c = 0; c < 3; c++) sums[best][c] += p[c];
    }
    centres = centres.map((c, i) => counts[i] ? sums[i].map(v => v / counts[i]) : c);
  }
  return centres.map((rgb, i) => ({ rgb, share: counts[i] / px.length })).filter(c => c.share > 0).sort((p, q) => q.share - p.share);
}
