/* Craft UI runtime. Copy next to the page and load it after Lucide:
   <script src="https://unpkg.com/lucide@0.469.0/dist/umd/lucide.min.js"></script>
   <script src="craft.js"></script>
   Exposes one global: Craft. */
(function () {
  'use strict';

  /* ---------- Isometric drawing (returns SVG strings) ---------- */
  // World axes: x = length (right-down), y = depth (left-down), z = up.
  const P = (x, y, z) => [(x - y) * 0.866, (x + y) * 0.5 - z];
  const pts = a => a.map(p => P(...p).map(n => n.toFixed(1)).join(',')).join(' ');
  const r1 = n => n.toFixed(1);

  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255]
      .map(v => Math.max(0, Math.min(255, Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)))));
    return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  }

  // Solid block. base = physical colour of the part; faces are shaded automatically.
  function box(x, y, z, w, d, h, base) {
    return `<polygon points="${pts([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]])}" fill="${shade(base, -.28)}"/>` +
      `<polygon points="${pts([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]])}" fill="${shade(base, -.12)}"/>` +
      `<polygon points="${pts([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]])}" fill="${shade(base, .14)}"/>`;
  }

  const ring = (f, r, n = 28) => Array.from({ length: n }, (_, i) => f(Math.cos(i / n * 6.283) * r, Math.sin(i / n * 6.283) * r));
  // Disc facing +y (wheel side) and disc facing +x (sensor eye, front lamp).
  const discY = (cx, y, cz, r, fill) => `<polygon points="${pts(ring((a, b) => [cx + a, y, cz + b], r))}" fill="${fill}"/>`;
  const discX = (x, cy, cz, r, fill) => `<polygon points="${pts(ring((a, b) => [x, cy + a, cz + b], r))}" fill="${fill}"/>`;

  // Cylinder along +y (wheel) or +x (eye). Draw back-to-front.
  function cylY(cx, y0, y1, cz, r, side = '#262d42', face = '#353d57') {
    let s = '';
    for (let y = y0; y <= y1; y += 2) s += discY(cx, y, cz, r, y >= y1 - 1 ? face : side);
    return s;
  }
  function cylX(x0, x1, cy, cz, r, side = '#9aa0aa', face = '#c9ccd3') {
    let s = '';
    for (let x = x0; x <= x1; x += 2) s += discX(x, cy, cz, r, x >= x1 - 1 ? face : side);
    return s;
  }

  // Wheel with hub and spinnable spokes. Call Craft.iso.spin(angle) to rotate all wheels.
  const wheels = [];
  function wheel(cx, y0, y1, cz, r) {
    const id = 'craft-sp' + wheels.length;
    wheels.push({ id, cx, y: y1 + 1, cz, r: r * .55 });
    return cylY(cx, y0, y1, cz, r) + discY(cx, y1 + .5, cz, r * .62, '#e9dcca') + `<g id="${id}"></g>`;
  }
  function spin(a) {
    for (const w of wheels) {
      const el = document.getElementById(w.id);
      if (!el) continue;
      const [x1, y1] = P(w.cx, w.y, w.cz);
      let d = '';
      for (let k = 0; k < 3; k++) {
        const t = a + k * 2.094, [x2, y2] = P(w.cx + Math.cos(t) * w.r, w.y, w.cz + Math.sin(t) * w.r);
        d += `M${r1(x1)} ${r1(y1)}L${r1(x2)} ${r1(y2)}`;
      }
      el.innerHTML = `<path d="${d}" stroke="#18213d" stroke-width="2.2" stroke-linecap="round"/>`;
    }
  }

  // Clickable group. id links the part to the inspector and to its tag.
  const part = (id, inner) => `<g class="part" data-part="${id}">${inner}</g>`;

  // Wire between two 3D points; arcs upward by `lift` px. Pulses when the stage has class "signals".
  function wire(a, b, color, lift = 40) {
    const [x1, y1] = P(...a), [x2, y2] = P(...b);
    const d = `M${r1(x1)} ${r1(y1)} C${r1(x1)} ${r1(y1 - lift)} ${r1(x2)} ${r1(y2 - lift)} ${r1(x2)} ${r1(y2)}`;
    return `<path class="wire base" d="${d}" stroke="${color}"/><path class="wire flow" d="${d}"/>`;
  }

  // Uppercase label with a leader line. dx/dy = offset of the label from the anchor, in px.
  function tag(anchor, dx, dy, text, id) {
    const [x, y] = P(...anchor), tx = x + dx, ty = y + dy;
    return `<g class="svgtag" data-part="${id}"><line x1="${r1(x)}" y1="${r1(y)}" x2="${r1(tx)}" y2="${r1(ty)}"/>` +
      `<circle cx="${r1(x)}" cy="${r1(y)}" r="2.6"/><rect x="${r1(tx)}" y="${r1(ty - 11)}" height="22" rx="6" width="60"/>` +
      `<text x="${r1(tx + 8)}" y="${r1(ty + 4)}">${text}</text></g>`;
  }

  // Navy pill showing a live value. Update it with Craft.set(id, text).
  function readout(anchor, dx, dy, id, text = '—') {
    const [x, y] = P(...anchor);
    return `<g class="ro"><rect x="${r1(x + dx)}" y="${r1(y + dy - 10)}" width="74" height="20" rx="10"/>` +
      `<text id="${id}" x="${r1(x + dx + 37)}" y="${r1(y + dy + 4)}" text-anchor="middle">${text}</text></g>`;
  }

  // Render a scene string into an <svg>, size the tag boxes, draw spokes.
  function render(svg, markup) {
    svg.innerHTML = markup;
    svg.querySelectorAll('.svgtag').forEach(g => g.querySelector('rect').setAttribute('width', g.querySelector('text').getBBox().width + 16));
    spin(0);
  }

  /* ---------- Page helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
  const icons = () => window.lucide && window.lucide.createIcons();

  // Syntax highlight for C/Arduino/JS-like code. Returns HTML for a <pre class="code">.
  const KW = /\b(void|int|long|const|let|var|if|else|for|while|return|float|bool|true|false|function|class|new|import|from|def)\b/g;
  function highlight(lines) {
    return lines.map(line => {
      const esc = line.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      const i = esc.search(/\/\/|#\s/);
      const src = i < 0 ? esc : esc.slice(0, i), cm = i < 0 ? '' : esc.slice(i);
      const body = src.replace(KW, '<span class="kw">$1</span>')
        .replace(/\b([A-Za-z_]\w*)(?=\()/g, '<span class="fn">$1</span>')
        .replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="param">$1</span>');
      return `<span class="l">${body}${cm ? `<span class="cm">${cm}</span>` : ''}</span>`;
    }).join('');
  }

  // Tabs: buttons with .tab[data-tab]. Calls onChange(name) on click and once at start.
  function tabs(root, onChange) {
    const all = $$('.tab', root);
    all.forEach(t => t.addEventListener('click', () => {
      all.forEach(x => x.setAttribute('aria-selected', x === t));
      onChange(t.dataset.tab);
    }));
    const first = all.find(t => t.getAttribute('aria-selected') === 'true') || all[0];
    if (first) onChange(first.dataset.tab);
  }

  // Click any [data-part] inside root (parts and tags) to select it.
  function selectable(root, onSelect) {
    const pick = id => {
      $$('[data-part]', root).forEach(g => g.classList.toggle('sel', g.dataset.part === id));
      onSelect(id);
    };
    root.addEventListener('click', e => { const g = e.target.closest('[data-part]'); if (g) pick(g.dataset.part); });
    return pick;
  }

  // Toggle button with aria-pressed; calls fn(on).
  function toggle(btn, fn) {
    btn.addEventListener('click', () => {
      const on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', on);
      fn(on);
    });
  }

  // "NOV 29, 2026 / 17:40:12" mono clock.
  function clock(el) {
    const tick = () => {
      const d = new Date();
      el.innerHTML = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase() + '<br>' + d.toTimeString().slice(0, 8);
    };
    tick(); setInterval(tick, 1000);
  }

  // Manual night mode. The page never follows the OS theme.
  function themeToggle(btn) {
    btn.addEventListener('click', () => {
      const r = document.documentElement, dark = r.dataset.theme === 'dark';
      r.dataset.theme = dark ? 'light' : 'dark';
      btn.innerHTML = `<i data-lucide="${dark ? 'moon' : 'sun'}"></i>`;
      icons();
    });
  }

  // Original logo mark (wheel + chip). Pass any <svg viewBox="0 0 52 52">.
  const LOGO = '<rect x="3" y="3" width="46" height="46" rx="12" fill="none" stroke="var(--navy)" stroke-width="4"/>' +
    '<circle cx="26" cy="26" r="11" fill="none" stroke="var(--navy)" stroke-width="4"/><circle cx="26" cy="26" r="3.5" fill="var(--teal)"/>' +
    '<path d="M26 3v8M26 41v8M3 26h8M41 26h8" stroke="var(--navy)" stroke-width="4"/>';
  const logo = svg => { svg.setAttribute('viewBox', '0 0 52 52'); svg.innerHTML = LOGO; };

  // Call once at the end: draws icons and logos, hides #loader.
  function ready() {
    $$('svg.logo').forEach(logo);
    icons();
    const l = document.getElementById('loader');
    if (l) setTimeout(() => l.classList.add('gone'), 1100);
  }

  window.Craft = {
    iso: { P, pts, shade, box, discX, discY, cylX, cylY, wheel, spin, part, wire, tag, readout, render },
    $, $$, set, icons, highlight, tabs, selectable, toggle, clock, themeToggle, logo, ready,
  };
})();
