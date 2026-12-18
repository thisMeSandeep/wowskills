#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { rate, drums, voices, synthesize } from './synth.mjs';

function check(ok, error) {
  if (!ok) throw new Error(error);
}
function number(x, name, min, max) {
  check(Number.isFinite(x) && x >= min && x <= max, `${name} must be between ${min} and ${max}`);
  return x;
}
function fields(obj, names, location) {
  check(obj && typeof obj === 'object' && !Array.isArray(obj), location + ' must be an object');
  for (const key of Object.keys(obj)) check(names.includes(key), location + ' unknown field ' + key);
}
function midi(value) {
  if (typeof value === 'number') return value;
  const match = /^([A-G])([#b]?)(-?\d)$/.exec(value);
  check(match, 'Invalid pitch ' + value + ' (use C4, F#3, Bb2 or a MIDI number)');
  return 12 * (Number(match[3]) + 1) + 'C D EF G A B'.indexOf(match[1]) +
    ({ '#': 1, b: -1, '': 0 })[match[2]];
}

function compile(score) {
  fields(score, ['title','bpm','seconds','beats','loop','seed','room','echo','swing','tracks','patches','patterns'], 'score');
  const bpm = number(score.bpm, 'bpm', 20, 400);
  const beat = 60 / bpm;
  check(('seconds' in score) !== ('beats' in score), 'Provide either seconds or beats');
  const seconds = number('seconds' in score ? score.seconds : number(score.beats,'beats',.01,4000) * beat, 'duration (seconds)', .1, 600);
  const loop = score.loop ?? false;
  check(typeof loop === 'boolean', 'loop must be boolean');
  const seed = number(score.seed ?? 42, 'seed', 0, 4294967295);
  check(Number.isInteger(seed), 'seed must be an integer');
  const room = number(score.room ?? .25, 'room', 0, 1);
  const echo = number(score.echo ?? 0, 'echo', 0, 1);
  const swing = number(score.swing ?? 0, 'swing', 0, .3);
  const patches = Object.assign(Object.create(null), score.patches);
  for (const [name, patch] of Object.entries(patches)) {
    check(!Object.hasOwn(drums,name) && !voices.includes(name), 'Choose a unique patch name for ' + name);
    fields(patch, ['harmonics','attack','release','spread','decay','vibrato'], name);
    const h = patch.harmonics;
    check(Array.isArray(h) && h.length && h.length <= 64 && h.some(x => x !== 0), name + ' needs 1–64 harmonics with a nonzero weight');
    h.forEach(x => number(x,'harmonic',-2,2));
    for (const k of ['attack','release','decay']) if (k in patch) number(patch[k], k, .001, 20);
    for (const k of ['spread','vibrato']) if (k in patch) number(patch[k], k, 0, 60);
  }
  const notes = [];
  check(Array.isArray(score.tracks) && score.tracks.length, 'Add at least one track');
  for (const [i, track] of score.tracks.entries()) {
    const tag = 'tracks[' + i + ']';
    fields(track, ['instrument','notes','at','every','repeat','transpose','gain','pan'], tag);
    const { instrument } = track;
    const drum = Object.hasOwn(drums, instrument);
    check(typeof instrument === 'string' && (drum || voices.includes(instrument) || Object.hasOwn(patches,instrument)), tag + ' unknown instrument ' + instrument);
    const events = typeof track.notes === 'string' ? score.patterns?.[track.notes] : track.notes;
    check(Array.isArray(events) && events.length, tag + ' needs notes or a valid pattern name');
    const gain = number(track.gain ?? .5, tag + ' gain', 0, 4);
    const pan = number(track.pan ?? 0, tag + ' pan', -1, 1);
    const transpose = number(track.transpose ?? 0, tag + ' transpose', -127, 127);
    const at = number(track.at ?? 0, tag + ' at', 0, 4000);
    const repeat = number(track.repeat ?? 1, tag + ' repeat', 1, 4000);
    check(Number.isInteger(repeat), tag + ' repeat must be a whole number');
    const every = repeat > 1 ? number(track.every, tag + ' every', .001, 4000) : 0;
    for (let k = 0; k < repeat; k++) {
      for (let e = 0; e < events.length; e++) {
        const label = tag + '.notes[' + e + ']';
        const event = drum && typeof events[e] === 'number' ? [events[e], 'x'] : events[e];
        check(Array.isArray(event) && event.length >= 2 && event.length <= 4, label + ' expects [beat,pitch,length,velocity]');
        const [offset, key, span, velocity = 1] = event;
        const position = at + k * every + number(offset, label + ' start', 0, 4000);
        const offbeat = Math.abs(position % 1 - .5) < 1e-7;
        const time = (position + (offbeat ? swing : 0)) * beat;
        check(Math.round(time * rate) < Math.round(seconds * rate), label + ' starts outside score at beat ' + position);
        const duration = span === undefined && drum
          ? ({kick:.53, snare:.37, hat:.095, tom:.83, crash:2, rise:2, wind:4})[instrument]
          : beat * number(span ?? 1, label + ' duration', .001, 4000);
        check(duration <= seconds + 1e-8 || span === undefined, label + ' exceeds total score length');
        const pitches = Array.isArray(key) ? key : [key];
        check(pitches.length > 0, label + ' empty chord');
        const level = gain * number(velocity, label + ' velocity', 0, 2) / Math.sqrt(pitches.length);
        for (const pitch of pitches) {
          const value = drum && pitch === 'x' ? null : number(midi(pitch) + transpose, label + ' MIDI pitch', 0, 127);
          notes.push({ time, instrument, pitch:value, duration, gain:level, pan });
        }
      }
    }
  }
  return { notes, patches, options: { bpm, seconds, seed, room, echo, loop } };
}

function encode([left,right]) {
  let peak = 0;
  for (let i = 0; i < left.length; i++) peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
  check(Number.isFinite(peak) && peak > 1e-7, 'Silent or invalid mix. Check pitches, levels and durations.');
  const wav = Buffer.alloc(44 + left.length * 4);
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
  let energy = 0, maximum = 0, seam = 0;
  for (const [channel, data] of [left,right].entries()) {
    let first, sample;
    for (let i = 0; i < data.length; i++) {
      sample = Math.round(32767 * .88 * Math.tanh(1.35 * data[i] / peak) / Math.tanh(1.35));
      if (i === 0) first = sample;
      wav.writeInt16LE(sample, 44 + i * 4 + channel * 2);
      energy += sample * sample;
      maximum = Math.max(maximum, Math.abs(sample));
    }
    seam = Math.max(seam, Math.abs(first - sample) / 32767);
  }
  const db = n => +(20 * Math.log10(n / 32767)).toFixed(2);
  return { wav, peakDbFS: db(maximum), rmsDbFS: db(Math.sqrt(energy / (2 * left.length))), seamStep: +seam.toFixed(6) };
}

const args = process.argv.slice(2);
const usage = 'node render.mjs SCORE.json OUTPUT.wav [--force]';
try {
  if (args.length === 1 && args[0] === '--help') console.log(usage);
  else {
    const [input,output,flag] = args;
    check(args.length === 2 || (args.length === 3 && flag === '--force'), usage);
    check(/\.wav$/i.test(output), 'Output must end in .wav');
    const { notes, patches, options } = compile(JSON.parse(readFileSync(input,'utf8')));
    const { wav, ...stats } = encode(synthesize(notes, patches, options));
    writeFileSync(output, wav, { flag: flag ? 'w' : 'wx' });
    console.log(JSON.stringify({ output, seconds:(wav.length - 44) / (rate * 4), rate, channels:2, notes:notes.length, loop:options.loop, ...stats }));
  }
} catch (error) {
  console.error('Music Forge:', error.message);
  process.exitCode = 1;
}
