// MUEngine documentation: contents tree and search (data in nav.js).
(function () {
  const here = document.body.dataset.page;
  const side = document.getElementById('side');
  const el = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null && v !== false) e.setAttribute(k, v === true ? '' : v);
    for (const k of kids) if (k !== null && k !== undefined) e.append(k);
    return e;
  };
  const onPage = file => file === here;

  // ---------------------------------------------------------------- contents tree
  // Section > page > heading > sub-heading. Only the branch you are in starts open.
  function headingList(file, list, depth) {
    const ul = el('ul', { class: 'tree-l' + depth });
    for (const h of list) {
      const href = (onPage(file) ? '' : file) + '#' + h.id;
      const a = el('a', { href, 'data-id': onPage(file) ? h.id : null }, h.title);
      if (h.children?.length) {
        const d = el('details', {}, el('summary', {}, a), headingList(file, h.children, depth + 1));
        ul.append(el('li', {}, d));
      } else ul.append(el('li', {}, a));
    }
    return ul;
  }
  for (const sec of window.DOC_NAV || []) {
    const mine = sec.pages.some(p => onPage(p.file));
    const ul = el('ul', { class: 'tree-l0' });
    for (const p of sec.pages) {
      const a = el('a', { href: p.file, class: onPage(p.file) ? 'current' : null }, p.title);
      if (p.headings.length) ul.append(el('li', {}, el('details', { open: onPage(p.file) }, el('summary', {}, a), headingList(p.file, p.headings, 1))));
      else ul.append(el('li', {}, a));
    }
    side.append(el('details', { class: 'sec', open: mine || undefined }, el('summary', {}, sec.title), ul));
  }
  side.append(el('div', { class: 'side-foot' }, el('button', { type: 'button', id: 'expand' }, 'Expand all'), el('button', { type: 'button', id: 'collapse' }, 'Collapse all')));
  document.getElementById('expand').onclick = () => side.querySelectorAll('details').forEach(d => { d.open = true; });
  document.getElementById('collapse').onclick = () => side.querySelectorAll('details').forEach(d => { d.open = d.contains(side.querySelector('a.current')) && d.classList.contains('sec'); });
  side.querySelector('a.current')?.scrollIntoView({ block: 'center' });

  // Opens the tree down to a heading and marks it.
  function markHeading(id) {
    side.querySelectorAll('a.here').forEach(a => a.classList.remove('here'));
    const a = side.querySelector(`a[data-id="${CSS.escape(id)}"]`);
    if (!a) return;
    a.classList.add('here');
    for (let d = a.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
    const r = a.getBoundingClientRect(), sr = side.getBoundingClientRect();
    if (r.top < sr.top || r.bottom > sr.bottom) a.scrollIntoView({ block: 'nearest' });
  }
  if (location.hash) markHeading(decodeURIComponent(location.hash.slice(1)));
  addEventListener('hashchange', () => markHeading(decodeURIComponent(location.hash.slice(1))));
  // Follow the reading position.
  const heads = [...document.querySelectorAll('main h2[id], main h3[id]')];
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      let cur = null;
      for (const h of heads) { if (h.getBoundingClientRect().top < 90) cur = h; else break; }
      if (cur) {
        side.querySelectorAll('a.here').forEach(a => a.classList.remove('here'));
        side.querySelector(`a[data-id="${CSS.escape(cur.id)}"]`)?.classList.add('here');
      }
    });
  }, { passive: true });

  // ---------------------------------------------------------------- search
  const q = document.getElementById('q'), results = document.getElementById('results');
  const index = (window.DOC_SEARCH || []).map(e => ({ ...e, lt: e.t.toLowerCase(), ls: e.s.toLowerCase(), lx: e.x.toLowerCase() }));
  let hits = [], active = 0;
  function run() {
    const words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) { results.classList.add('hidden'); return; }
    hits = [];
    for (const e of index) {
      let score = 0;
      for (const w of words) {
        if (e.lt === w) score += 100; else if (e.lt.startsWith(w)) score += 40; else if (e.lt.includes(w)) score += 20;
        else if (e.ls.includes(w)) score += 6; else if (e.lx.includes(w)) score += 3; else { score = 0; break; }
      }
      if (score) hits.push([score, e]);
    }
    hits.sort((a, b) => b[0] - a[0] || a[1].t.length - b[1].t.length);
    hits = hits.slice(0, 40).map(h => h[1]);
    active = 0;
    draw();
  }
  function draw() {
    results.innerHTML = '';
    if (!hits.length) results.append(el('div', { class: 'none' }, 'Nothing found.'));
    hits.forEach((e, i) => results.append(el('a', { href: e.u, class: i === active ? 'active' : null },
      el('b', {}, e.t), el('span', { class: 'where' }, e.s), el('span', { class: 'snip' }, e.x))));
    results.classList.remove('hidden');
    results.querySelector('.active')?.scrollIntoView({ block: 'nearest' });
  }
  q.addEventListener('input', run);
  q.addEventListener('focus', () => { if (q.value.trim()) run(); });
  q.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); active = Math.min(hits.length - 1, active + 1); draw(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); active = Math.max(0, active - 1); draw(); }
    else if (e.key === 'Enter' && hits[active]) { location.href = hits[active].u; results.classList.add('hidden'); }
    else if (e.key === 'Escape') { q.value = ''; results.classList.add('hidden'); q.blur(); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.search')) results.classList.add('hidden'); });
  results.addEventListener('click', () => results.classList.add('hidden'));
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); q.focus(); q.select(); }
  });
})();
