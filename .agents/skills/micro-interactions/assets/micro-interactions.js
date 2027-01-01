/* Optional helpers for micro-interactions.css. No dependencies.
   Each one commits the final state first. Motion is only drawn on top, so
   an interrupted or reduced-motion run still ends in the right place. */
(() => {
  const system = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => system.matches || document.documentElement.dataset.motion === 'reduce';

  function tokens(element) {
    const style = getComputedStyle(element);
    const read = name => style.getPropertyValue(name).trim();
    const time = name => parseFloat(read(name)) * (read(name).endsWith('ms') ? 1 : 1000);
    return { enter: time('--mi-enter'), exit: time('--mi-exit'), easing: read('--mi-ease'), blur: `blur(${read('--mi-blur')})` };
  }

  // Show one [data-when] child of an .mi-swap.
  function show(swap, name) {
    for (const child of swap.children) child.toggleAttribute('data-active', child.dataset.when === name);
  }

  // Change a number the person is adjusting. direction: 1 up, -1 down.
  function digits(element, value, direction = 1) {
    const next = String(value);
    const previous = element.dataset.value ?? element.textContent;
    if (next === previous) return;
    element.dataset.value = next;
    element.textContent = next; // Also drops any run in progress.
    if (still()) return;

    const { enter, exit, easing, blur } = tokens(element);
    const old = previous.padStart(next.length).slice(-next.length);
    const layer = (cell, text) => {
      const span = document.createElement('span');
      span.textContent = text;
      cell.append(span);
      return span;
    };
    element.textContent = '';
    const runs = [...next].map((character, index) => {
      const cell = layer(element, '');
      if (character === old[index]) return void (cell.textContent = character);
      const away = sign => ({ transform: `translateY(${sign * direction * 55}%)`, filter: blur, opacity: 0 });
      const rest = { transform: 'none', filter: 'blur(0)', opacity: 1 };
      layer(cell, old[index]).animate([rest, away(-1)], { duration: exit, easing, fill: 'forwards' });
      return layer(cell, character).animate([away(1), rest], { duration: enter, delay: exit / 3, easing, fill: 'backwards' }).finished;
    });
    const cells = element.firstChild;
    Promise.allSettled(runs).then(() => {
      if (element.firstChild === cells) element.textContent = next;
    });
  }

  // Wire a role="tablist" to its panels, with a travelling marker.
  function tabs(list, panels) {
    const options = [...list.querySelectorAll('[role="tab"]')];
    const panelOf = tab => document.getElementById(tab.getAttribute('aria-controls'));
    let current = options.find(tab => tab.getAttribute('aria-selected') === 'true') ?? options[0];
    let runs = [];

    function place() {
      list.style.setProperty('--mi-x', `${current.offsetLeft}px`);
      list.style.setProperty('--mi-w', `${current.offsetWidth}px`);
    }
    function settle() {
      runs.forEach(run => run.cancel());
      runs = [];
      panels.style.overflow = '';
      panels.querySelectorAll('[data-leaving]').forEach(panel => {
        panel.hidden = true;
        panel.inert = false;
        panel.removeAttribute('data-leaving');
      });
    }
    function mark() {
      options.forEach(tab => {
        tab.setAttribute('aria-selected', tab === current);
        tab.tabIndex = tab === current ? 0 : -1;
      });
      place();
    }
    function select(tab) {
      if (tab === current) return;
      const from = panels.getBoundingClientRect().height; // Mid-run height if interrupted.
      settle();
      const leaving = panelOf(current);
      const entering = panelOf(tab);
      current = tab;
      mark();
      leaving.hidden = true;
      entering.hidden = false;
      if (still()) return;

      const { enter, exit, easing, blur } = tokens(panels);
      const to = panels.getBoundingClientRect().height;
      leaving.hidden = false;
      leaving.inert = true;
      leaving.setAttribute('data-leaving', '');
      panels.style.overflow = 'clip';
      const rest = { opacity: 1, filter: 'blur(0)' };
      const gone = { opacity: 0, filter: blur };
      runs = [
        panels.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: enter, easing }),
        leaving.animate([rest, gone], { duration: exit, easing, fill: 'forwards' }),
        entering.animate([gone, rest], { duration: enter, easing })
      ];
      const mine = runs;
      Promise.allSettled(mine.map(run => run.finished)).then(() => { if (mine === runs) settle(); });
    }

    options.forEach(tab => { panelOf(tab).hidden = tab !== current; });
    mark();
    list.addEventListener('click', event => {
      const tab = event.target.closest('[role="tab"]');
      if (tab) select(tab);
    });
    list.addEventListener('keydown', event => {
      const forward = getComputedStyle(list).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
      const backward = forward === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
      const index = options.indexOf(current);
      const target = { [forward]: index + 1, [backward]: index - 1, Home: 0, End: -1 }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      const tab = options.at(target % options.length);
      select(tab);
      tab.focus();
    });
    // Resizing should reposition the marker without a glide.
    new ResizeObserver(() => {
      list.removeAttribute('data-ready');
      place();
      list.offsetWidth;
      list.setAttribute('data-ready', '');
    }).observe(list);
  }

  // Let the neighbours of an added or removed item close the gap.
  function reflow(container, mutate) {
    const before = new Map([...container.children].map(item => [item, item.getBoundingClientRect().top]));
    mutate();
    if (still()) return;
    const { enter, easing } = tokens(container);
    const moves = [...container.children].map(item => [item, before.get(item) - item.getBoundingClientRect().top]);
    for (const [item, distance] of moves) {
      if (Number.isNaN(distance)) item.animate([{ opacity: 0 }, { opacity: 1 }], { duration: enter, easing });
      else if (distance) item.animate([{ transform: `translateY(${distance}px)` }, { transform: 'none' }], { duration: enter, easing });
    }
  }

  // Manage the <li> items of an .mi-stack. Announce messages in a separate
  // role="status" element so that restacking never repeats them.
  function stack(list, { gap = 8 } = {}) {
    function arrange() {
      let offset = 0;
      [...list.children].filter(item => !item.hasAttribute('data-leaving')).reverse().forEach((item, index) => {
        item.style.setProperty('--mi-i', index);
        item.style.setProperty('--mi-y', `${offset}px`);
        item.toggleAttribute('data-buried', index > 2);
        offset += item.offsetHeight + gap;
      });
    }
    function add(item) {
      list.append(item);
      arrange();
    }
    function remove(item, fallback) {
      if (!item.isConnected || item.hasAttribute('data-leaving')) return;
      const hadFocus = item.contains(document.activeElement);
      item.setAttribute('data-leaving', '');
      item.inert = true;
      arrange();
      if (hadFocus) {
        const next = [...list.children].findLast(other => !other.hasAttribute('data-leaving'));
        (next?.querySelector('button, a[href]') ?? fallback)?.focus();
      }
      setTimeout(() => item.remove(), still() ? 0 : tokens(list).exit);
    }
    new ResizeObserver(arrange).observe(list);
    return { add, remove };
  }

  window.microInteractions = { show, digits, tabs, reflow, stack, still };
})();
