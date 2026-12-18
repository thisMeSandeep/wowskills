import { deflateSync, inflateSync } from 'node:zlib';

const crcTable = Uint32Array.from({ length: 256 }, (_, i) => {
  for (let b = 0; b < 8; b++) i = (i >>> 1) ^ (i & 1 ? 0xedb88320 : 0);
  return i;
});
function word(n) {
  const bytes = Buffer.alloc(4);
  bytes.writeUInt32BE(n >>> 0);
  return bytes;
}
function chunk(type, payload) {
  const data = Buffer.concat([Buffer.from(type), payload]);
  let crc = -1;
  for (const b of data) crc = (crc >>> 8) ^ crcTable[(crc ^ b) & 255];
  return Buffer.concat([word(payload.length), data, word(~crc)]);
}

// Lossless 8-bit RGB (3 channels) or RGBA (4). Integer scaling preserves pixel-art edges.
export function png(pixels, w, h, scale = 1, channels = 3) {
  const stride = w * scale * channels + 1;
  const raw = Buffer.alloc(stride * h * scale);
  for (let y = 0; y < h; y++) {
    const start = y * stride * scale;
    for (let x = 0; x < w * scale; x++) {
      const src = (y * w + Math.floor(x / scale)) * channels, dst = start + 1 + x * channels;
      for (let c = 0; c < channels; c++) raw[dst + c] = pixels[src + c];
    }
    for (let j = 1; j < scale; j++) raw.copy(raw, start + j * stride, start, start + stride);
  }
  const header = Buffer.concat([word(w * scale), word(h * scale), Buffer.from([8, channels === 4 ? 6 : 2, 0, 0, 0])]);
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

// Decode an 8-bit, non-interlaced PNG of any colour type to RGBA.
export function decode(buf) {
  if (buf.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw Error('not a PNG file');
  let p = 8, width, height, depth, type, interlace, palette, trns;
  const data = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), kind = buf.toString('latin1', p + 4, p + 8), body = buf.subarray(p + 8, p + 8 + len);
    if (kind === 'IHDR') { width = body.readUInt32BE(0); height = body.readUInt32BE(4); depth = body[8]; type = body[9]; interlace = body[12]; }
    else if (kind === 'PLTE') palette = body;
    else if (kind === 'tRNS') trns = body;
    else if (kind === 'IDAT') data.push(body);
    else if (kind === 'IEND') break;
    p += 12 + len;
  }
  if (depth !== 8 || interlace) throw Error('only 8-bit, non-interlaced PNGs can be read');
  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type];
  if (!channels) throw Error('unsupported PNG colour type ' + type);
  const raw = inflateSync(Buffer.concat(data)), stride = width * channels, rows = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)], line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? rows[y * stride + x - channels] : 0, b = y ? rows[(y - 1) * stride + x] : 0;
      const c = x >= channels && y ? rows[(y - 1) * stride + x - channels] : 0;
      let v = line[x];
      if (filter === 1) v += a;
      else if (filter === 2) v += b;
      else if (filter === 3) v += (a + b) >> 1;
      else if (filter === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      rows[y * stride + x] = v & 255;
    }
  }
  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const s = i * channels, d = i * 4;
    if (type === 3) {
      const k = rows[s];
      rgba[d] = palette[k * 3]; rgba[d + 1] = palette[k * 3 + 1]; rgba[d + 2] = palette[k * 3 + 2];
      rgba[d + 3] = trns && k < trns.length ? trns[k] : 255;
    } else if (channels <= 2) {
      rgba[d] = rgba[d + 1] = rgba[d + 2] = rows[s]; rgba[d + 3] = channels === 2 ? rows[s + 1] : 255;
    } else {
      rgba[d] = rows[s]; rgba[d + 1] = rows[s + 1]; rgba[d + 2] = rows[s + 2]; rgba[d + 3] = channels === 4 ? rows[s + 3] : 255;
    }
  }
  return { width, height, data: rgba };
}
