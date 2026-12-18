#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { rate, synthesize } from './synth.mjs';
import { rng } from './dsp.mjs';
import { compile, check } from './score.mjs';
import { review } from './checks.mjs';

function encode(left, right, seed) {
  const n = left.length, wav = Buffer.alloc(44 + n * 4);
  wav.write('RIFF');
  wav.writeUInt32LE(wav.length - 8,4);
  wav.write('WAVEfmt ',8);
  wav.writeUInt32LE(16,16);
  wav.writeUInt16LE(1,20);
  wav.writeUInt16LE(2,22);
  wav.writeUInt32LE(rate,24);
  wav.writeUInt32LE(rate * 4,28);
  wav.writeUInt16LE(4,32);
  wav.writeUInt16LE(16,34);
  wav.write('data',36);
  wav.writeUInt32LE(wav.length - 44,40);
  const dither = rng(seed ^ 0x5bd1e995);
  let energy = 0, maximum = 0, seam = 0;
  for (const [channel, data] of [left,right].entries()) {
    let first, sample;
    for (let i = 0; i < n; i++) {
      const tpdf = dither() - dither();
      sample = Math.max(-32768, Math.min(32767, Math.round(data[i] * 32767 + tpdf)));
      if (i === 0) first = sample;
      wav.writeInt16LE(sample, 44 + i * 4 + channel * 2);
      energy += sample * sample;
      maximum = Math.max(maximum, Math.abs(sample));
    }
    seam = Math.max(seam, Math.abs(first - sample) / 32767);
  }
  const db = x => +(20 * Math.log10(Math.max(x, 1) / 32767)).toFixed(2);
  return { wav, peakDbFS: db(maximum), rmsDbFS: db(Math.sqrt(energy / (2 * n))), seamStep: +seam.toFixed(6) };
}

const args = process.argv.slice(2);
const usage = 'node render.mjs SCORE.json OUTPUT.wav [--force]';
try {
  if (args.length === 1 && args[0] === '--help') console.log(usage);
  else {
    const [input,output,flag] = args;
    check(args.length === 2 || (args.length === 3 && flag === '--force'), usage);
    check(/\.wav$/i.test(output), 'Output must end in .wav');
    const compiled = compile(JSON.parse(readFileSync(input,'utf8')));
    const result = synthesize(compiled);
    const { wav, ...stats } = encode(result.left, result.right, compiled.options.seed);
    writeFileSync(output, wav, { flag: flag ? 'w' : 'wx' });
    console.log(JSON.stringify({
      output, seconds: (wav.length - 44) / (rate * 4), rate, channels: 2, notes: compiled.notes.length,
      loop: compiled.options.loop, lufs: result.lufs, truePeakDbTP: result.truePeakDbTP, ...stats,
      limiterDb: result.limiterDb, glueDb: result.glueDb, warnings: review(compiled, result)
    }));
  }
} catch (error) {
  console.error('Music Forge:', error.message);
  process.exitCode = 1;
}
