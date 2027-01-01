// Example page controls. A project with its own preferences can use those instead.
const root = document.documentElement;
const dark = matchMedia('(prefers-color-scheme: dark)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const theme = document.querySelector('#theme');
const motion = document.querySelector('#motion');
const previews = Array.from(document.querySelectorAll('.preview'), createPreview);
let preferStill = false;

function setTheme() {
  root.dataset.theme = theme.checked ? 'dark' : 'light';
}
function useSystemTheme() {
  theme.checked = dark.matches;
  setTheme();
}
function setMotion() {
  motion.checked = reduced.matches || preferStill;
  motion.disabled = reduced.matches;
  root.dataset.motion = motion.checked ? 'reduce' : 'full';
  previews.forEach(preview => preview.reset());
}
useSystemTheme();
setMotion();
theme.onchange = setTheme;
motion.onchange = () => { preferStill = motion.checked; setMotion(); };
dark.addEventListener('change', useSystemTheme);
reduced.addEventListener('change', setMotion);

// A shared playback handle per illustration. A replay changes only the drawing.
function createPreview(owner) {
  const button = owner.querySelector('button');
  const label = button.querySelector('span');
  const parts = [...owner.querySelectorAll('[data-beat]')];
  let run = null;

  function caption() {
    label.textContent = !motion.checked ? 'Replay' :
      owner.hasAttribute('data-result') ? 'Show original' : 'Show result';
    button.setAttribute('aria-label', label.textContent + ' · ' + owner.querySelector('h2').textContent);
  }
  function reset() {
    run?.forEach(animation => animation.cancel());
    run = null;
    owner.removeAttribute('data-result');
    caption();
  }
  function play() {
    if (run || motion.checked) return;
    const style = getComputedStyle(owner);
    const duration = parseFloat(style.getPropertyValue('--mi-replay')); // ms
    const easing = style.getPropertyValue('--mi-ease').trim();
    run = parts.map(part => {
      const start = Number(part.dataset.beat);
      const rest = { transform: 'none', opacity: 1, easing };
      const result = {
        transform: part.style.getPropertyValue('--move').trim() || 'none',
        opacity: Number(part.style.getPropertyValue('--alpha') || 1),
        easing
      };
      return part.animate([
        { ...rest, offset: 0 }, { ...rest, offset: start },
        { ...result, offset: start + .24 }, { ...result, offset: .76 },
        { ...rest, offset: 1 }
      ], duration);
    });
    const current = run;
    Promise.allSettled(current.map(animation => animation.finished)).then(() => {
      if (current === run) run = null;
    });
  }
  owner.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && matchMedia('(any-hover: hover)').matches) play();
  });
  button.addEventListener('focus', () => { if (button.matches(':focus-visible')) play(); });
  button.addEventListener('click', () => {
    if (motion.checked) {
      owner.toggleAttribute('data-result');
      caption();
    } else play();
  });
  return { reset };
}

window.addEventListener('pagehide', () => previews.forEach(preview => preview.reset()));

const settings = document.querySelector('.settings');
if (settings) {
  const format = settings.querySelector('#format');
  function updateFormat() {
    const mono = settings.querySelector('#mono').checked;
    format.textContent = mono ? 'One channel for a spoken interview.' : 'Two channels for a stereo mix.';
  }
  settings.querySelector('.mi-choice').addEventListener('change', updateFormat);
  updateFormat();

  const copy = settings.querySelector('#copy');
  const status = settings.querySelector('[role="status"]');
  copy.addEventListener('click', async () => {
    if (copy.getAttribute('aria-disabled') === 'true') return;
    copy.setAttribute('aria-disabled', 'true');
    status.textContent = 'Copying…';
    const id = settings.querySelector('code');
    try {
      await navigator.clipboard.writeText(id.textContent);
      status.textContent = 'Copied to clipboard.';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(id);
      status.textContent = 'Copy the selected ID manually.';
    } finally {
      copy.removeAttribute('aria-disabled');
    }
  });
}
