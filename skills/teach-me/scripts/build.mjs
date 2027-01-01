#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { check, plain } from './check.mjs';

const HELP = `Usage: node build.mjs lesson.html [OUT.html] [OUT.pdf] [--lang en] [--force]

Checks the lesson and puts it in the page design. With no output it only checks.
  lesson.html  the title and content only, or a page this script built earlier
  OUT.html     one file that works offline, with a Save as PDF button
  OUT.pdf      needs Chrome, Chromium or Edge already installed (or CHROME=/path/to/it)
  --lang       language code of the lesson, such as hi or fr
  --force      replace existing files`;
const TEMPLATE = fileURLToPath(new URL('../assets/page.html', import.meta.url));
const TYPES = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml' };

// A finished page can be edited and built again: take back only what was put in.
export const lessonOf = s => (s.match(/<main id="lesson">\n?([\s\S]*?)\n?<\/main>\s*<\/body>/)?.[1] ?? s).trim();
export function page(lesson, { lang = 'en', dir = '.' } = {}) {
  const body = lesson
    .replace(/(<div class="scroll">\s*)?<table\b[\s\S]*?<\/table>/gi, (t, wrapped) => wrapped ? t : `<div class="scroll">${t}</div>`)
    .replace(/<figure\b[\s\S]*?<\/figure>/gi, f => f.replace(/(<div class="stage">\s*)?(?:<svg\b[\s\S]*?<\/svg>|<img\b[^>]*>)/gi, (t, wrapped) => wrapped ? t : `<div class="stage">${t}</div>`))
    .replace(/(<img\b[^>]*\ssrc=")(?!data:)([^"]+)"/gi, (_, a, src) => {
      const type = TYPES[path.extname(src).slice(1).toLowerCase()]; if (!type) throw new Error(`${src} is not a picture type this page can hold`);
      return `${a}data:${type};base64,${fs.readFileSync(path.resolve(dir, src)).toString('base64')}"`;
    });
  const title = plain(lesson.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)[1]).replace(/&/g, '&amp;').replace(/</g, '&lt;'), fill = { lang, title, lesson: body };
  return fs.readFileSync(TEMPLATE, 'utf8').replace(/\{\{(lang|title|lesson)\}\}/g, (_, k) => fill[k]);
}
function browser() {
  const names = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'chrome.exe', 'msedge.exe'], env = process.env;
  const list = [env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    ...[env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean).flatMap(d => [path.join(d, 'Google/Chrome/Application/chrome.exe'), path.join(d, 'Microsoft/Edge/Application/msedge.exe')]),
    ...(env.PATH ?? '').split(path.delimiter).filter(Boolean).flatMap(d => names.map(n => path.join(d, n)))];
  return list.find(f => f && fs.existsSync(f));
}
function pdf(html, out) {
  const exe = browser(); if (!exe) throw new Error('PDF needs Chrome, Chromium or Edge. None was found; open the page and use Save as PDF, or set CHROME');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'teach-'));
  try {
    const src = path.join(dir, 'p.html'), made = path.join(dir, 'p.pdf'); fs.writeFileSync(src, html);
    try { execFileSync(exe, ['--headless', '--disable-gpu', '--no-first-run', `--user-data-dir=${path.join(dir, 'profile')}`, '--no-pdf-header-footer', `--print-to-pdf=${made}`, pathToFileURL(src).href], { stdio: 'ignore', timeout: 45000, killSignal: 'SIGKILL' }); } catch (e) { if (!fs.existsSync(made)) throw new Error(`the browser could not make the PDF (${e.code ?? e.message})`); }
    fs.copyFileSync(made, out);
  } finally { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
}

function main() {
  const pos = [], opt = { lang: 'en' };
  for (let a = process.argv.slice(2), i = 0; i < a.length; i++) {
    if (a[i] === '--force' || a[i] === '--help') opt[a[i].slice(2)] = true;
    else if (a[i] === '--lang') { opt.lang = a[++i] ?? ''; if (!/^[a-z]{2,3}(-\w+)*$/i.test(opt.lang)) throw new Error('--lang needs a code such as en or hi'); }
    else if (a[i].startsWith('--')) throw new Error(`Unknown option ${a[i]}`);
    else pos.push(a[i]);
  }
  if (opt.help || !pos.length) return console.log(HELP);
  const [input, ...outs] = pos, wrong = outs.find(o => !/\.(html|pdf)$/i.test(o)); if (wrong) throw new Error(`${wrong} must end in .html or .pdf`);
  const lesson = lessonOf(fs.readFileSync(input, 'utf8')), { errors, warnings, stats } = check(lesson);
  if (errors.length) throw new Error(`${errors.length} problem(s); nothing was written\n  ${errors.join('\n  ')}`);
  if (!opt.force) for (const o of outs) if (fs.existsSync(o)) throw new Error(`${o} already exists. Choose another name or pass --force`);
  const html = page(lesson, { lang: opt.lang, dir: path.dirname(input) });
  for (const o of outs) if (/html$/i.test(o)) fs.writeFileSync(o, html); else pdf(html, o);
  console.log(JSON.stringify({ wrote: outs, ...stats, warnings }, null, 2));
}
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) try { main(); } catch (e) { console.error(`Error: ${e.message}`); process.exitCode = 1; }
