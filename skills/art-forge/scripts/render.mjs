#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { render } from './scene.mjs';
import { png } from './png.mjs';

const [input,out,...options] = process.argv.slice(2);
const usage = 'node render.mjs SCENE.json OUTPUT.png [--force]';
try {
  if (input === '--help') console.log(usage);
  else {
    if (!input || !out?.toLowerCase().endsWith('.png') || options.length>1 ||
        (options.length && options[0]!=='--force')) throw Error(usage);
    const scene = JSON.parse(readFileSync(input,'utf8'));
    const { pixels,width,height,scale } = render(scene);
    const bytes = png(pixels,width,height,scale);
    writeFileSync(out,bytes,{flag:options.length?'w':'wx'});
    console.log(JSON.stringify({out,width:width*scale,height:height*scale,seed:scene.seed,bytes:bytes.length}));
  }
} catch (err) {
  console.error('Art Forge:',err.message);
  process.exitCode=1;
}
