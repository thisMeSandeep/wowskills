import { deflateSync } from 'node:zlib';

const crcTable = Uint32Array.from({length:256}, (_,i) => {
  for (let b=0; b<8; b++) i = (i>>>1) ^ (i&1 ? 0xedb88320 : 0);
  return i;
});
function word(n) {
  const bytes = Buffer.alloc(4);
  bytes.writeUInt32BE(n >>> 0);
  return bytes;
}
function chunk(type, payload) {
  const data = Buffer.concat([Buffer.from(type),payload]);
  let crc = -1;
  for (const b of data) crc = (crc>>>8) ^ crcTable[(crc^b)&255];
  return Buffer.concat([word(payload.length),data,word(~crc)]);
}

// Lossless RGB, 8 bits per channel. Integer scaling preserves pixel art edges.
export function png(pixels,w,h,scale) {
  const stride = w*scale*3+1;
  const raw = Buffer.alloc(stride*h*scale);
  for (let y=0; y<h; y++) {
    let start = y*stride*scale;
    for (let x=0; x<w*scale; x++) {
      const src = (y*w+Math.floor(x/scale))*3;
      const dst = start+1+x*3;
      raw[dst]=pixels[src];
      raw[dst+1]=pixels[src+1];
      raw[dst+2]=pixels[src+2];
    }
    for (let j=1;j<scale;j++) raw.copy(raw,start+j*stride,start,start+stride);
  }
  const header = Buffer.concat([word(w*scale),word(h*scale),Buffer.from([8,2,0,0,0])]);
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),
    chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
}
