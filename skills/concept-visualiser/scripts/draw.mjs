#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { check } from './spec.mjs';
import { draw, page } from './render.mjs';

const HELP = `Usage: node draw.mjs picture.json [OUT.svg] [OUT.html] [OUT.png] [--dark] [--force]

Checks the picture, lays it out and writes each output you name. With no output it only checks.
  .svg    an image for documents, READMEs and slides
  .html   a page; pictures with steps get Back and Next
  .png    needs Chrome, Chromium or Edge already installed (or CHROME=/path/to/it)
  --dark  dark colours (a page follows the reader's setting without it)
  --force replace existing files`;

function browser() {
  const names = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'chrome.exe', 'msedge.exe'], env = process.env;
  const list = [env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    ...[env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean).flatMap(d => [path.join(d, 'Google/Chrome/Application/chrome.exe'), path.join(d, 'Microsoft/Edge/Application/msedge.exe')]),
    ...(env.PATH ?? '').split(path.delimiter).filter(Boolean).flatMap(d => names.map(n => path.join(d, n)))];
  return list.find(f => f && fs.existsSync(f));
}
function png(r, out) {
  const exe = browser(); if (!exe) throw new Error('PNG needs Chrome, Chromium or Edge. None was found; use the .svg or .html, or set CHROME');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'concept-'));
  try {
    const html = path.join(dir, 'p.html'), shot = path.join(dir, 'p.png'); fs.writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>body{margin:0}svg{display:block}</style>${r.svg}`);
    try { execFileSync(exe, ['--headless', '--disable-gpu', '--hide-scrollbars', '--no-first-run', `--user-data-dir=${path.join(dir, 'profile')}`, '--force-device-scale-factor=2', `--window-size=${r.w},${r.h}`, `--screenshot=${shot}`, pathToFileURL(html).href], { stdio: 'ignore', timeout: 45000, killSignal: 'SIGKILL' }); } catch (e) { if (!fs.existsSync(shot)) throw new Error(`the browser could not take the picture (${e.code ?? e.message})`); }
    fs.copyFileSync(shot, out);
  } finally { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
}

try {
  const args = process.argv.slice(2), flags = args.filter(a => a.startsWith('--')), pos = args.filter(a => !a.startsWith('--')), bad = flags.find(f => !['--dark', '--force', '--help'].includes(f));
  if (bad) throw new Error(`Unknown option ${bad}`);
  if (flags.includes('--help') || !pos.length) console.log(HELP);
  else {
    const [input, ...outs] = pos, wrong = outs.find(o => !/\.(svg|html|png)$/i.test(o)); if (wrong) throw new Error(`${wrong} must end in .svg, .html or .png`);
    const p = JSON.parse(fs.readFileSync(input, 'utf8')), { errors, warnings } = check(p);
    if (errors.length) throw new Error(`${errors.length} problem(s); nothing was written\n  ${errors.join('\n  ')}`);
    if (!flags.includes('--force')) for (const o of outs) if (fs.existsSync(o)) throw new Error(`${o} already exists. Choose another name or pass --force`);
    const theme = flags.includes('--dark') ? 'dark' : 'light', r = draw(p, theme);
    for (const o of outs) { if (/svg$/i.test(o)) fs.writeFileSync(o, r.svg + '\n'); else if (/html$/i.test(o)) fs.writeFileSync(o, page(p, { dark: theme === 'dark' })); else png(r, o); }
    console.log(JSON.stringify({ wrote: outs, size: `${r.w}x${r.h}`, steps: r.steps.length, warnings: [...warnings, ...r.notes] }, null, 2));
  }
} catch (e) { console.error(`Error: ${e.message}`); process.exitCode = 1; }
