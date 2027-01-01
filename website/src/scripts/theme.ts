export const currentTheme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

const system = matchMedia('(prefers-color-scheme: dark)');
const saved = () => { try { return localStorage.getItem('theme'); } catch { return null; } };

function apply(theme: string) {
  document.documentElement.dataset.theme = theme;
  for (const b of document.querySelectorAll('[data-theme-toggle]')) b.setAttribute('aria-label', theme === 'dark' ? 'Use light theme' : 'Use dark theme');
  dispatchEvent(new Event('themechange'));
}

export function startTheme() {
  apply(currentTheme());
  system.addEventListener('change', () => { if (!saved()) apply(system.matches ? 'dark' : 'light'); });
  for (const b of document.querySelectorAll('[data-theme-toggle]')) b.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', next); } catch {}
    apply(next);
  });
}
