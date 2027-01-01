/* ==========================================================================
   Quiet UI: working tables for plain HTML pages
   Sorts by any column, searches as you type, marks the matches and filters.
   For React, use the TanStack Table recipe in references/usability.md.

   <section data-table>
     <input type="search" data-table-search>
     <button data-table-filter="status" value="" aria-pressed="true">All</button>
     <button data-table-filter="status" value="failing" aria-pressed="false">Failing</button>
     <select data-table-filter="owner"><option value="">Any owner</option>…</select>
     <button data-table-clear hidden>Clear</button>
     <span data-table-count role="status"></span>
     <table>
       <thead><tr>
         <th aria-sort="descending"><button class="q-sort">Opened</button></th>   the starting order
         <th data-first="descending"><button class="q-sort">Runs</button></th>    first click: biggest first
       </tr></thead>
       <tbody>
         <tr data-status="failing" data-owner="Ana Ruiz">        what the filters compare
           <td data-value="1735100000"><time>2 h ago</time></td>  what sorting compares, if not the text
           <td><span data-search>Ana Ruiz</span></td>             what search reads and marks
         </tr>
       </tbody>
     </table>
     <div data-table-empty hidden>No matches…</div>
   </section>
   ========================================================================== */
(() => {
  // Ignores case and accents. Keeps the length, so match positions stay right
  const fold = (s) => s.split('').map((c) => c.normalize('NFD')[0].toLowerCase()).join('');
  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

  function mark(el, words) {
    el.querySelectorAll('mark').forEach((m) => m.replaceWith(m.textContent));
    el.normalize();
    if (!words.length) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const text = node.data, folded = fold(text), hit = new Array(text.length).fill(false);
      for (const word of words) {
        for (let i = folded.indexOf(word); i > -1; i = folded.indexOf(word, i + 1)) hit.fill(true, i, i + word.length);
      }
      if (!hit.includes(true)) continue;
      const out = document.createDocumentFragment();
      for (let i = 0, j; i < text.length; i = j) {
        for (j = i; j < text.length && hit[j] === hit[i]; j++);
        const part = text.slice(i, j);
        if (hit[i]) out.append(Object.assign(document.createElement('mark'), { className: 'q-mark', textContent: part }));
        else out.append(part);
      }
      node.replaceWith(out);
    }
  }

  function setup(root) {
    const $ = (name) => root.querySelector(`[data-table-${name}]`);
    const search = $('search'), count = $('count'), clear = $('clear'), empty = $('empty');
    const filters = [...root.querySelectorAll('[data-table-filter]')];
    const chips = filters.filter((f) => f.tagName === 'BUTTON');
    const heads = [...root.querySelectorAll('thead th')];
    const body = root.querySelector('tbody');
    const rows = [...body.rows].map((tr) => ({ tr, fields: [...tr.querySelectorAll('[data-search]')] }));
    rows.forEach((row) => { row.text = fold(row.fields.map((f) => f.textContent).join('\n')); });

    const valueOf = (tr, col) => tr.cells[col].dataset.value ?? tr.cells[col].textContent.trim();

    function sort() {
      const col = heads.findIndex((th) => /^(asc|desc)ending$/.test(th.getAttribute('aria-sort')));
      if (col < 0) return;
      const dir = heads[col].getAttribute('aria-sort') === 'ascending' ? 1 : -1;
      const sorted = [...rows].sort((a, b) => {
        const x = valueOf(a.tr, col), y = valueOf(b.tr, col);
        if (x === '' || y === '') return (x === '') - (y === ''); // blanks last, both ways
        return dir * (isNaN(x) || isNaN(y) ? collator.compare(x, y) : x - y);
      });
      body.append(...sorted.map((row) => row.tr));
    }

    function filter() {
      const words = fold(search?.value ?? '').split(/\s+/).filter(Boolean);
      const active = filters
        .map((f) => [f.dataset.tableFilter, f.tagName === 'BUTTON' && f.getAttribute('aria-pressed') !== 'true' ? '' : f.value])
        .filter(([, value]) => value);
      let shown = 0;
      for (const { tr, fields, text } of rows) {
        const match = words.every((w) => text.includes(w)) && active.every(([key, value]) => tr.dataset[key] === value);
        tr.hidden = !match;
        shown += match;
        fields.forEach((f) => mark(f, match ? words : []));
      }
      const narrowed = words.length > 0 || active.length > 0;
      if (count) count.textContent = narrowed ? `${shown} of ${rows.length}` : String(rows.length);
      if (clear) clear.hidden = !narrowed;
      if (empty) empty.hidden = shown > 0;
      root.querySelector('table').hidden = shown === 0 && Boolean(empty);
    }

    const press = (chip) => chips
      .filter((c) => c.dataset.tableFilter === chip.dataset.tableFilter)
      .forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));

    heads.forEach((th) => th.querySelector('.q-sort')?.addEventListener('click', () => {
      const now = th.getAttribute('aria-sort');
      const next = now ? (now === 'ascending' ? 'descending' : 'ascending') : th.dataset.first ?? 'ascending';
      heads.forEach((h) => h.removeAttribute('aria-sort'));
      th.setAttribute('aria-sort', next);
      sort();
    }));
    search?.addEventListener('input', filter);
    filters.forEach((f) => f.addEventListener(f.tagName === 'BUTTON' ? 'click' : 'change', () => {
      if (f.tagName === 'BUTTON') press(f);
      filter();
    }));
    root.addEventListener('click', (e) => {
      if (!e.target.closest('[data-table-clear], [data-table-reset]')) return;
      if (search) search.value = '';
      filters.forEach((f) => { if (f.tagName === 'SELECT') f.value = ''; else if (f.value === '') press(f); });
      filter();
      search?.focus();
    });
    sort();
    filter();
  }

  document.querySelectorAll('[data-table]').forEach(setup);
})();
