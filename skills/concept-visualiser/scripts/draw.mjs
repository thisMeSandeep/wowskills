#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { check } from './spec.mjs';
import { draw, page } from './render.mjs';

const HELP = `Usage: node draw.mjs picture.json [OUT.svg] [OUT.html] [OUT.png] [--dark] [--force] [--picture=N]

Checks the picture, lays it out and writes each output you name. With no output it only checks.
  .svg    an image for documents, READMEs and slides
  .html   an endless canvas to pan and zoom; pictures with steps get Back and Next
  .png    needs Chrome, Chromium or Edge already installed (or CHROME=/path/to/it)
  --dark  dark colours (a page follows the reader's setting without it)
  --force replace existing files
  --picture=N  draw only the Nth picture of a board`;

function browser() {
  const names = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'chrome.exe', 'msedge.exe'], env = process.env;
  const list = [env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    ...[env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean).flatMap(d => [path.join(d, 'Google/Chrome/Application/chrome.exe'), path.join(d, 'Microsoft/Edge/Application/msedge.exe')]),
    ...(env.PATH ?? '').split(path.delimiter).filter(Boolean).flatMap(d => names.map(n => path.join(d, n)))];
  return list.find(f => f && fs.existsSync(f));
}
function png(r, out) {
  const side = Math.max(r.w, r.h), exe = browser(); if (side > 16000) throw new Error(`the image is ${r.w} x ${r.h}, too large for a PNG; use the .html, or --picture=N for a board`); if (!exe) throw new Error('PNG needs Chrome, Chromium or Edge. None was found; use the .svg or .html, or set CHROME');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'concept-'));
  try {
    const html = path.join(dir, 'p.html'), shot = path.join(dir, 'p.png'); fs.writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>body{margin:0}svg{display:block}</style>${r.svg}`);
    try { execFileSync(exe, ['--headless', '--disable-gpu', '--hide-scrollbars', '--no-first-run', `--user-data-dir=${path.join(dir, 'profile')}`, `--force-device-scale-factor=${side > 8000 ? 1 : 2}`, `--window-size=${r.w},${r.h}`, `--screenshot=${shot}`, pathToFileURL(html).href], { stdio: 'ignore', timeout: 45000, killSignal: 'SIGKILL' }); } catch (e) { if (!fs.existsSync(shot)) throw new Error(`the browser could not take the picture (${e.code ?? e.message})`); }
    fs.copyFileSync(shot, out);
  } finally { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
}

try {
  const args = process.argv.slice(2), flags = args.filter(a => a.startsWith('--')), pos = args.filter(a => !a.startsWith('--')), bad = flags.find(f => !['--dark', '--force', '--help'].includes(f) && !/^--picture=\d+$/.test(f));
  if (bad) throw new Error(`Unknown option ${bad}`);
  if (flags.includes('--help') || !pos.length) console.log(HELP);
  else {
    const [input, ...outs] = pos, wrong = outs.find(o => !/\.(svg|html|png)$/i.test(o)); if (wrong) throw new Error(`${wrong} must end in .svg, .html or .png`);
    let p = JSON.parse(fs.readFileSync(input, 'utf8')); const nth = flags.find(f => f.startsWith('--picture='))?.slice(10), html = outs.some(o => /html$/i.test(o)), image = !html || outs.some(o => !/html$/i.test(o));
    if (nth) { const q = p?.type === 'board' && Array.isArray(p.pictures) ? p.pictures[nth - 1] : null; if (!q) throw new Error(`there is no picture ${nth}; --picture picks one from a board, counting from 1`); p = q; }
    const { errors, warnings } = check(p, { canvas: html });
    if (errors.length) throw new Error(`${errors.length} problem(s); nothing was written\n  ${errors.join('\n  ')}`);
    if (!flags.includes('--force')) for (const o of outs) if (fs.existsSync(o)) throw new Error(`${o} already exists. Choose another name or pass --force`);
    const theme = flags.includes('--dark') ? 'dark' : 'light', r = image ? draw(p, theme) : null, live = html ? draw(p, 'page') : null, notes = [...new Set([...warnings, ...(r?.notes ?? []), ...(live?.notes ?? [])])];
    for (const o of outs) { if (/svg$/i.test(o)) fs.writeFileSync(o, r.svg + '\n'); else if (/html$/i.test(o)) fs.writeFileSync(o, page(p, { dark: theme === 'dark', drawn: live })); else png(r, o); }
    console.log(JSON.stringify({ wrote: outs, size: r ? `${r.w}x${r.h}` : 'endless canvas', steps: (r ?? live).steps.length, warnings: notes }, null, 2));
  }
} catch (e) { console.error(`Error: ${e.message}`); process.exitCode = 1; }
