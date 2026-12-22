// Reads 8-bit, non-interlaced PNG files, which is what browsers save as screenshots.
import { inflateSync } from 'node:zlib';
export function readPng(buf) {
  if (buf.length < 33 || buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG file; save the screenshot as PNG');
  let p = 8, w, h, type, plte, trns; const parts = [];
  while (p + 8 <= buf.length) {
    const n = buf.readUInt32BE(p), k = buf.toString('latin1', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + n); p += 12 + n;
    if (k === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); type = d[9]; if (d[8] !== 8 || d[12]) throw new Error('only 8-bit, non-interlaced PNG files are supported'); }
    else if (k === 'PLTE') plte = d; else if (k === 'tRNS') trns = d; else if (k === 'IDAT') parts.push(d); else if (k === 'IEND') break;
  }
  const ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type]; if (!w || !h || !ch || !parts.length) throw new Error('the PNG file is damaged');
  const raw = inflateSync(Buffer.concat(parts)), row = w * ch, px = Buffer.alloc(row * h); if (raw.length < (row + 1) * h) throw new Error('the PNG file is cut short');
  for (let y = 0; y < h; y++) {
    const f = raw[y * (row + 1)], s = y * (row + 1) + 1, o = y * row;
    for (let x = 0; x < row; x++) {
      const a = x >= ch ? px[o + x - ch] : 0, b = y ? px[o + x - row] : 0, c = x >= ch && y ? px[o + x - row - ch] : 0, q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c);
      px[o + x] = raw[s + x] + (f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : f === 4 ? (pa <= pb && pa <= pc ? a : pb <= pc ? b : c) : 0);
    }
  }
  let clear = false; const rgb = new Uint8Array(w * h * 3);
  for (let i = 0; i < w * h; i++) {
    const j = i * ch, q = type === 3 ? px[j] * 3 : 0, src = type === 3 ? [plte[q], plte[q + 1], plte[q + 2]] : ch < 3 ? [px[j], px[j], px[j]] : [px[j], px[j + 1], px[j + 2]];
    if ((ch === 4 && px[j + 3] < 255) || (ch === 2 && px[j + 1] < 255) || (type === 3 && trns && px[j] < trns.length && trns[px[j]] < 255)) clear = true;
    rgb.set(src, i * 3);
  }
  return { w, h, rgb, clear };
}
