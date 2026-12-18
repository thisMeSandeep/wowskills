import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';
import { render, parse } from '../skills/art-forge/scripts/scene.mjs';
import { png, decode } from '../skills/art-forge/scripts/png.mjs';
import { readdirSync } from 'node:fs';

const assets = readdirSync(new URL('../skills/art-forge/assets/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));
for (const name of assets) {
  test(name+' produces a reproducible, nonempty RGB PNG without warnings',()=>{
    const scene=JSON.parse(readFileSync(new URL('../skills/art-forge/assets/'+name+'.json',import.meta.url)));
    const {pixels,width,height,scale,warnings}=render(scene);
    assert.deepEqual(warnings,[]);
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
  assert.throws(()=>render({...scene,width:8192}),/8192/);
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
  const report = JSON.parse(result.stdout);
  assert.deepEqual({ ...report, ms: 0 }, {
    out, width:16, height:16, seed:input.seed, bytes:original.length, ms:0, warnings:report.warnings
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
    { type:'line', points:[[0.5/16,0.5/16],[14.5/16,0.5/16]], size:1/16, color:['#ff0000','#0000ff'] }
  ] });
  const near = (i, rgb) => rgb.forEach((v, c) => assert.ok(Math.abs(pixels[i * 3 + c] - v) <= 1, `pixel ${i}: ${[...pixels.slice(i*3,i*3+3)]}`));
  near(0, [255,0,0]); near(7, [128,0,128]); near(14, [0,0,255]);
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

const base = { width:64, height:64, seed:3, background:'#000000' };
const at = (r, x, y) => [...r.pixels.slice((y * r.width + x) * r.channels, (y * r.width + x + 1) * r.channels)];

test('errors name the field and suggest fixes', () => {
  assert.throws(() => parse({ ...base, layers:[{ type:'orb', x:.5, y:.5, radius:.2, colour:'#ffffff' }] }), /layers\[0\] has unknown field "colour" \(did you mean "color"\?\)/);
  assert.throws(() => parse({ ...base, layers:[{ type:'orb', y:.5, radius:.2, color:'#ffffff' }] }), /layers\[0\] is missing required field "x"/);
  assert.throws(() => parse({ ...base, layers:[{ type:'ridge', profile:[.5,'.4'], color:'#ffffff' }] }), /layers\[0\]\.profile\[1\]/);
  assert.throws(() => parse({ ...base, layers:[{ type:'orb', x:.5, y:.5, radius:.2, color:'#fff' }] }), /"#ffffff"/);
});

test('edges are anti-aliased at scale 1 and hard in pixel art', () => {
  const layers = [{ type:'orb', x:.5, y:.5, radius:.37, color:'#ffffff' }];
  const levels = r => new Set(Array.from({ length:64 * 64 }, (_, i) => r.pixels[i * r.channels]));
  assert.ok(levels(render({ ...base, layers })).size > 3);
  assert.deepEqual([...levels(render({ ...base, scale:2, layers }))].sort(), [0, 255]);
});

test('clip, cut, fade and transparency', () => {
  const clipped = render({ ...base, layers:[{ type:'rect', x:0, y:0, w:1, h:1, color:'#ffffff', clip:{ type:'rect', x:0, y:0, w:.5, h:1 }, cut:{ type:'orb', x:.25, y:.5, radius:.1 } }] });
  assert.deepEqual(at(clipped, 5, 5), [255,255,255]);
  assert.deepEqual(at(clipped, 50, 5), [0,0,0]);
  assert.deepEqual(at(clipped, 16, 32), [0,0,0]);
  const faded = render({ ...base, layers:[{ type:'rect', x:0, y:0, w:1, h:1, color:'#ffffff', fade:[0,1] }] });
  assert.ok(at(faded, 5, 2)[0] < 20 && at(faded, 5, 61)[0] > 235);
  const clear = render({ ...base, background:'transparent', layers:[{ type:'orb', x:.5, y:.5, radius:.2, color:'#ff0000' }] });
  assert.equal(clear.channels, 4);
  assert.equal(at(clear, 0, 0)[3], 0);
  assert.deepEqual(at(clear, 32, 32), [255,0,0,255]);
  assert.equal(decode(Buffer.from(png(clear.pixels, 64, 64, 1, 4))).data[32 * 64 * 4 + 32 * 4 + 3], 255);
});

test('palette output uses only palette colours', () => {
  const palette = ['#000000','#ff8800','#ffffff'];
  const r = render({ ...base, palette, dither:.6, background:['#000000','#ffffff'], layers:[{ type:'glow', x:.5, y:.5, radius:.5, color:'#ff8800' }] });
  const seen = new Set();
  for (let i = 0; i < r.pixels.length; i += 3) seen.add('#' + [...r.pixels.slice(i, i + 3)].map(v => v.toString(16).padStart(2, '0')).join(''));
  assert.ok([...seen].every(c => palette.includes(c)));
  assert.ok(seen.size === 3);
});

test('review warns about tangents, hidden and empty layers, flat values and busy reserves', () => {
  const r = render({ width:200, height:200, seed:1, background:'#202020', reserve:[0,0,1,1], layers:[
    { type:'orb', x:.3, y:.5, radius:.2, color:'#ffffff', name:'a' },
    { type:'orb', x:.7, y:.5, radius:.199, color:'#808080', name:'b' },
    { type:'orb', x:3 > 2 ? 1.9 : 0, y:.5, radius:.01, color:'#ffffff', name:'gone' },
    { type:'rect', x:.4, y:.1, w:.2, h:.2, color:'#212121', name:'faint' },
    { type:'rect', x:.45, y:.15, w:.05, h:.05, color:'#999999', name:'hidden' },
    { type:'rect', x:.44, y:.14, w:.07, h:.07, color:'#555555' }
  ] });
  const all = r.warnings.join('\n');
  for (const pattern of [/"a" and .*"b" nearly touch/, /"gone" paints nothing/, /"faint" barely differs/, /"hidden" is .* hidden/, /Reserved area .* is busy/])
    assert.match(all, pattern);
});

test('reference snippets are valid scenes or layers', () => {
  const dir = new URL('../skills/art-forge/references/', import.meta.url);
  for (const file of readdirSync(dir).filter(f => f.endsWith('.md'))) {
    for (const [, block] of readFileSync(new URL(file, dir), 'utf8').matchAll(/```json\n([\s\S]*?)```/g)) {
      const data = JSON.parse(block);
      const scene = data.layers ? data : { width:320, height:200, seed:1, background:'#334455', layers:Array.isArray(data) ? data : [data] };
      assert.doesNotThrow(() => render(scene), file);
    }
  }
});

test('inspect, variants and palette tools run', t => {
  const dir = mkdtempSync(join(tmpdir(), 'art forge tools '));
  t.after(() => rmSync(dir, { recursive:true, force:true }));
  const run = (script, ...args) => {
    const r = spawnSync(process.execPath, [join(root, 'scripts', script), ...args], { encoding:'utf8' });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout;
  };
  const sceneFile = join(dir, 's.json'), art = join(dir, 'a.png');
  writeFileSync(sceneFile, JSON.stringify({ ...base, layers:[{ type:'ridge', profile:[.5,.6], color:'#ffffff', trees:.1 }] }));
  run('render.mjs', sceneFile, art);
  run('inspect.mjs', 'view', art, join(dir, 'v.png'), '--size', '32', '--grid', 'thirds', '--crop', '0,0,0.5,0.5');
  run('inspect.mjs', 'sheet', join(dir, 'sh.png'), art, art);
  assert.ok(JSON.parse(run('inspect.mjs', 'stats', art)).lightness.p95 > 0.9);
  assert.equal(JSON.parse(run('variants.mjs', sceneFile, join(dir, 'var.png'), '--count', '2', '--layer', '0')).tiles.length, 2);
  assert.deepEqual(JSON.parse(run('palette.mjs', 'ramp', '#000000', '#ffffff', '3')).length, 3);
  assert.ok(JSON.parse(run('palette.mjs', 'contrast', '#000000', '#ffffff')).ratio === 21);
});
