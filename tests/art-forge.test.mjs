import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';
import { render } from '../skills/art-forge/scripts/scene.mjs';
import { png } from '../skills/art-forge/scripts/png.mjs';

for (const name of ['ember','transit','stillwater','rain']) {
  test(name+' produces a reproducible, nonempty RGB PNG',()=>{
    const scene=JSON.parse(readFileSync(new URL('../skills/art-forge/assets/'+name+'.json',import.meta.url)));
    const {pixels,width,height,scale}=render(scene);
    const result=png(pixels,width,height,scale);
    assert.equal(result.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.equal(result.readUInt32BE(16),width*scale);
    assert.equal(result.readUInt32BE(20),height*scale);
    const raw=inflateSync(result.subarray(41,41+result.readUInt32BE(33)));
    assert.equal(raw.length,(1+3*width*scale)*height*scale);
    assert.ok(new Set(pixels).size>30);
    assert.deepEqual(render(scene).pixels,pixels);
    assert.notDeepEqual(render({...scene,seed:scene.seed+1}).pixels,pixels);
  });
}
test('layers occlude in order and enlarged pixels are exact blocks',()=>{
  const scene={width:16,height:16,scale:2,seed:1,background:'#000000',layers:[
    {type:'orb',x:.5,y:.5,radius:.45,color:'#aa0000'},
    {type:'line',points:[[0,.5],[1,.5]],color:'#00ff00'}
  ]};
  const {pixels}=render(scene);
  const image=png(pixels,16,16,2);
  const raw=inflateSync(image.subarray(41,41+image.readUInt32BE(33)));
  for (const y of [16,17]) {
    const p=y*97+1+16*3;
    assert.equal(raw.subarray(p,p+6).toString('hex'),'00ff0000ff00');
  }
  assert.throws(()=>render({...scene,width:4096}),/4096/);
  assert.throws(()=>render({...scene,layers:[{type:'ridge',profile:[0],color:'#111111'}]}),/profile/);
});

const root = fileURLToPath(new URL('../skills/art-forge/', import.meta.url));
const scene = { width:16, height:16, seed:12, background:'#000000', layers:[] };

function setup(t) {
  const dir = mkdtempSync(join(tmpdir(), 'art forge '));
  t.after(() => rmSync(dir, { recursive:true, force:true }));
  const out = join(dir, 'art.png');
  function run(input, ...args) {
    const path = join(dir, 'scene.json');
    writeFileSync(path, JSON.stringify(input));
    return spawnSync(process.execPath, [join(root, 'scripts/render.mjs'), path, out, ...args],
      { cwd:dir, encoding:'utf8' });
  }
  return { out, run };
}

test('the same seed reproduces the PNG and overwriting requires --force', t => {
  const { out, run } = setup(t);
  const input = { ...scene, grain:0.5, layers:[{ type:'stars', count:32, color:'#ffffff' }] };
  const result = run(input);
  assert.equal(result.status, 0, result.stderr);
  const original = readFileSync(out);
  assert.deepEqual(JSON.parse(result.stdout), {
    out, width:16, height:16, seed:input.seed, bytes:original.length
  });
  assert.notEqual(run(scene).status, 0);
  assert.deepEqual(readFileSync(out), original);
  assert.equal(run(input, '--force').status, 0);
  assert.deepEqual(readFileSync(out), original);
  assert.equal(run({ ...input, seed:58 }, '--force').status, 0);
  assert.notDeepEqual(readFileSync(out), original);
});

test('a single line segment interpolates the complete gradient', () => {
  const { pixels } = render({ ...scene, layers:[
    { type:'line', points:[[0,0],[0.875,0]], color:['#ff0000','#0000ff'] }
  ] });
  assert.deepEqual([...pixels.slice(0,3)], [255,0,0]);
  assert.deepEqual([...pixels.slice(21,24)], [128,0,128]);
  assert.deepEqual([...pixels.slice(42,45)], [0,0,255]);
});

test('invalid scenes fail without creating an output', t => {
  const { out, run } = setup(t);
  for (const change of [
    { seed:1.5 }, { background:'red' },
    { layers:[{ type:['orb'], color:'#ffffff' }] },
    { layers:[{ type:'stars', count:10, colour:'#ffffff' }] }
  ]) {
    const result = run({ ...scene, ...change });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Art Forge/);
    assert.equal(existsSync(out), false);
  }
});
