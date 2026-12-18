import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../skills/music-forge/', import.meta.url));
const renderer = join(root, 'scripts/render.mjs');
function setup(t) {
  const dir = mkdtempSync(join(tmpdir(), 'music forge '));
  t.after(() => rmSync(dir, { recursive:true, force:true }));
  const out = join(dir, 'test.wav');
  function render(input, ...args) {
    const source = join(dir, 'score.json');
    if (typeof input !== 'string') writeFileSync(source, JSON.stringify(input));
    return spawnSync(process.execPath, [renderer, typeof input === 'string' ? input : source, out, ...args],
      { encoding:'utf8', cwd:dir });
  }
  return { out, render };
}

for (const [name, seconds, loop] of [['first-light',96,false],['lofi',24,true],['electronic',7.5,true]]) {
  test(name + ' renders an audible stereo WAV of the intended duration', t => {
    const {out,render} = setup(t);
    const run = render(join(root,'assets',name + '.json'));
    assert.equal(run.status,0,run.stderr);
    const stats = JSON.parse(run.stdout);
    const data = readFileSync(out);
    assert.equal(data.toString('ascii',0,4),'RIFF');
    assert.equal(data.toString('ascii',8,12),'WAVE');
    assert.equal(data.readUInt32LE(24),44100);
    assert.equal(data.readUInt16LE(22),2);
    assert.equal(data.readUInt16LE(34),16);
    assert.equal(data.readUInt32LE(40),seconds * 44100 * 4);
    assert.equal(data.length,44 + seconds * 44100 * 4);
    assert.equal(stats.loop,loop);
    assert.ok(stats.peakDbFS < 0 && stats.rmsDbFS > -35);
    let stereo = false;
    for (let i = 44; i < data.length; i += 124) {
      if (data.readInt16LE(i) !== data.readInt16LE(i+2)) stereo = true;
    }
    assert.ok(stereo);
    if (loop) assert.ok(stats.seamStep < .04);
    else assert.equal(data.readInt32LE(data.length - 4),0);
  });
}

test('exact duration, consistent pitch names, deterministic noise and overwrite protection', t => {
  const {out,render} = setup(t);
  const score = {bpm:96, seconds:1.375, seed:57, tracks:[
    {instrument:'keys',notes:[[0,['C4','Eb4','G4'],1.4]]},
    {instrument:'hat',notes:[.5,1.5]}
  ]};
  assert.equal(render(score).status,0);
  const data = readFileSync(out);
  assert.equal(data.length, 44 + 4 * Math.round(44100 * score.seconds));
  assert.notEqual(render(score).status,0);
  score.tracks[0].notes[0][1] = [60,63,67];
  assert.equal(render(score,'--force').status,0);
  assert.deepEqual(readFileSync(out),data);
  score.seed++;
  assert.equal(render(score,'--force').status,0);
  assert.notDeepEqual(readFileSync(out),data);
});

test('mistyped instruments, late repeats and silence fail without creating a file', t => {
  const {out,render} = setup(t);
  for (const track of [
    {instrument:'paino',notes:[[0,60]]},
    {instrument:'kick',notes:[0],every:2,repeat:3},
    {instrument:'kick',notes:[0],gain:0}
  ]) {
    const run = render({bpm:100,beats:4,tracks:[track]});
    assert.notEqual(run.status,0);
    assert.match(run.stderr,/Music Forge/);
    assert.equal(existsSync(out),false);
  }
});
