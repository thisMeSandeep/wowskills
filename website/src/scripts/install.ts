import { agents, command, words } from '../data/install';

const KEY = 'agent';
const known = (id: string | null) => (agents.some(a => a.id === id) ? id! : '');
let agent = '';
try { agent = known(localStorage.getItem(KEY)); } catch {}

/** One choice of agent updates every command on the page. */
function update() {
  for (const el of document.querySelectorAll<HTMLSelectElement>('[data-agent]')) el.value = agent;
  for (const el of document.querySelectorAll<HTMLElement>('[data-command]')) el.replaceChildren(...words(command(el.dataset.command!, agent)).flatMap((w, i) => { const s = document.createElement('span'); s.textContent = w; return i ? [' ', s] : [s]; }));
}

const timers = new WeakMap<HTMLElement, number>();
async function copy(button: HTMLElement) {
  const { copyTarget, copyText, copySkill, what } = button.dataset;
  const target = copyTarget ? document.getElementById(copyTarget) : null;
  const text = copySkill ? command(copySkill, agent) : copyText ?? target?.textContent ?? '';
  let state = 'done';
  try { await navigator.clipboard.writeText(text); }
  catch {
    state = 'failed';
    if (target) getSelection()?.selectAllChildren(target); // leave it selected, ready to copy by hand
  }
  button.dataset.state = state;
  const status = document.getElementById('status')!;
  status.textContent = '';
  setTimeout(() => { status.textContent = state === 'done' ? `Copied ${what}` : `Could not copy ${what}`; }, 50);
  clearTimeout(timers.get(button));
  timers.set(button, window.setTimeout(() => delete button.dataset.state, 1800));
}

export function startInstall() {
  update();
  document.addEventListener('change', e => {
    const el = e.target as HTMLElement;
    if (!el.matches('[data-agent]')) return;
    agent = known((el as HTMLSelectElement).value);
    try { localStorage.setItem(KEY, agent); } catch {}
    update();
  });
  for (const b of document.querySelectorAll<HTMLElement>('[data-copy]')) b.addEventListener('click', () => copy(b));
}
