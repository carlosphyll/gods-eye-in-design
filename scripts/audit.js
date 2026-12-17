/*
  gods-eye-in-design: audit.js (v1.1.0)
  Read-only measurement of a rendered page, for the rhythm and rigor passes.

  How to run it
  - Browser tools (an "evaluate" or "run JavaScript" action): send the whole file as the
    expression once per page load. If the tool wants a function, send `() => <file contents>`.
    The first run returns the full report. To measure another width, resize the viewport and
    call `window.__godsEye.run({ brief: true })`. There is no need to send the file again
    until the page reloads.
  - DevTools console: paste the whole file and press Enter.
  - Playwright: `await page.evaluate(fs.readFileSync('audit.js', 'utf8'))`, then
    `await page.evaluate(() => window.__godsEye.run({ brief: true }))` after each resize.

  It never clicks, types, focuses, scrolls or changes the page, so it is safe on a page
  where the person is signed in. The last full report is kept in `window.__godsEyeAudit`.

  Options, passed to run() or set before the first run in `window.__godsEyeOptions`:
  - base: spacing grid in px (default 4)
  - brief: return only the summary and three examples per finding (default false)
  - maxExamples: examples kept per finding (default 8)
  - touch: force touch-target rules on or off (default: on below 1024 px or with a coarse pointer)

  Measurements are approximate. Contrast reads backgrounds through ancestors only, so text
  over images, gradients or absolutely positioned layers is reported as "unknown" or may be
  missed. Confirm every finding on screen before reporting it.
*/
(() => {
  'use strict';
  const VERSION = '1.1.0';
  const INTERACTIVE = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=switch],[role=checkbox],[role=radio],[role=tab],[role=menuitem],[tabindex]:not([tabindex="-1"])';
  const FIELDS = 'input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]):not([type=checkbox]):not([type=radio]),select,textarea';
  const COLOR_FN = /(rgba?|hsla?|oklch|oklab|lab|lch|color)\([^()]*\)/g;

  function run(opts) {
    const O = Object.assign({ base: 4, brief: false, maxExamples: 8, maxElements: 8000 }, window.__godsEyeOptions || {}, opts || {});
    // clientWidth is the layout width the page was designed for; on phones, innerWidth grows when content overflows
    const W = document.documentElement.clientWidth || window.innerWidth;
    const H = document.documentElement.clientHeight || window.innerHeight;
    const TOUCH = typeof O.touch === 'boolean' ? O.touch : W < 1024 || matchMedia('(pointer: coarse)').matches;
    const PHONE = W < 768;

    // ---------- helpers ----------
    const cs = el => getComputedStyle(el);
    const px = v => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };
    const r1 = n => Math.round(n * 10) / 10;
    const snip = (t, n = 60) => (t.length > n ? t.slice(0, n - 1) + '…' : t);
    const esc = s => (window.CSS && CSS.escape ? CSS.escape(s) : s);
    const lineHeight = s => (s.lineHeight === 'normal' ? px(s.fontSize) * 1.2 : px(s.lineHeight));

    function sel(el) {
      const parts = [];
      let e = el;
      for (let i = 0; e && e.nodeType === 1 && i < 3; i++, e = e.parentElement) {
        let s = e.tagName.toLowerCase();
        if (e.id) { parts.unshift(s + '#' + esc(e.id)); break; }
        const cls = [...e.classList].filter(c => c.length < 32).slice(0, 2);
        if (cls.length) s += '.' + cls.map(esc).join('.');
        parts.unshift(s);
      }
      return parts.join(' > ');
    }
    function ownText(el) {
      let t = '';
      for (const n of el.childNodes) if (n.nodeType === 3) t += n.nodeValue;
      return t.replace(/\s+/g, ' ').trim();
    }
    function nameOf(el) {
      const al = el.getAttribute('aria-label');
      if (al && al.trim()) return al.trim();
      const lb = el.getAttribute('aria-labelledby');
      if (lb) {
        const t = lb.split(/\s+/).map(id => document.getElementById(id)).filter(Boolean).map(e => e.textContent).join(' ').trim();
        if (t) return t;
      }
      const txt = (el.innerText || el.textContent || '').trim();
      if (txt) return txt;
      if (el.title) return el.title;
      const img = el.querySelector('img[alt]:not([alt=""]),svg title');
      if (img) return img.getAttribute('alt') || img.textContent;
      return '';
    }
    function isVisible(el, s) {
      if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
      if (s.display === 'none' || s.visibility === 'hidden' || s.visibility === 'collapse') return false;
      const r = el.getBoundingClientRect();
      if (r.width <= 2 || r.height <= 2) return false; // also skips visually hidden (sr-only) text
      if (r.right <= 0 || r.bottom + window.scrollY <= 0) return false; // parked off screen, like a skip link before focus
      if (s.clip && s.clip !== 'auto' && /rect\(0(px)?,?\s*0(px)?/.test(s.clip)) return false;
      return true;
    }
    function inFixed(el) {
      for (let e = el; e && e !== document.body; e = e.parentElement) {
        const p = cs(e).position;
        if (p === 'fixed' || p === 'sticky') return true;
      }
      return false;
    }

    // ---------- color ----------
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const colorCache = new Map();
    function parseColor(str) {
      if (!str || str === 'transparent' || str === 'none') return { r: 0, g: 0, b: 0, a: 0 };
      if (colorCache.has(str)) return colorCache.get(str);
      let c;
      const m = str.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
      if (m) {
        const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
        c = { r: +m[1], g: +m[2], b: +m[3], a };
      } else {
        // oklch(), lab(), color(display-p3 ...) and friends: let the canvas convert to sRGB
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = 'rgba(0,0,0,0)';
        ctx.fillStyle = str;
        ctx.fillRect(0, 0, 1, 1);
        const d = ctx.getImageData(0, 0, 1, 1).data;
        c = { r: d[0], g: d[1], b: d[2], a: d[3] / 255 };
      }
      colorCache.set(str, c);
      return c;
    }
    const over = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 });
    const lin = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    const lum = c => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
    const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const hex = c => '#' + [c.r, c.g, c.b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
    function hsl(c) {
      const r = c.r / 255, g = c.g / 255, b = c.b / 255;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
      if (mx === mn) return { h: 0, s: 0, l };
      const d = mx - mn;
      const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      return { h: h * 60, s, l };
    }
    const isSaturated = c => { const x = hsl(c); return c.a > 0.15 && x.s > 0.35 && x.l > 0.15 && x.l < 0.85; };
    const gradientStops = value => (value && value.includes('gradient') ? (value.match(COLOR_FN) || []).map(parseColor).filter(c => c.a > 0.2) : []);

    function pageBase() {
      for (const e of [document.body, document.documentElement]) {
        if (!e) continue;
        const c = parseColor(cs(e).backgroundColor);
        if (c.a > 0.99) return c;
      }
      return { r: 255, g: 255, b: 255, a: 1 };
    }
    const BASE = pageBase();
    function backgroundOf(el) {
      const layers = [];
      let unknown = null;
      for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
        const s = cs(e);
        if (s.backgroundImage && s.backgroundImage !== 'none') unknown = unknown || (s.backgroundImage.includes('gradient') ? 'gradient' : 'image');
        const c = parseColor(s.backgroundColor);
        if (c.a > 0) { layers.push(c); if (c.a > 0.99) break; }
      }
      let bg = BASE;
      for (let i = layers.length - 1; i >= 0; i--) bg = over(layers[i], bg);
      return { color: bg, unknown };
    }
    function opacityChain(el) {
      let o = 1;
      for (let e = el; e && e.nodeType === 1; e = e.parentElement) o *= px(cs(e).opacity);
      return o;
    }
    function splitShadows(v) {
      const out = [];
      let depth = 0, cur = '';
      for (const ch of v) {
        if (ch === '(') depth++;
        if (ch === ')') depth--;
        if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; } else cur += ch;
      }
      if (cur.trim()) out.push(cur.trim());
      return out;
    }
    function coloredGlow(value) {
      if (!value || value === 'none') return null;
      for (const sh of splitShadows(value)) {
        if (/\binset\b/.test(sh)) continue;
        const col = (sh.match(COLOR_FN) || [])[0];
        if (!col) continue;
        const lens = sh.replace(COLOR_FN, '').match(/-?[\d.]+px/g) || [];
        const blur = lens.length >= 3 ? px(lens[2]) : 0;
        const spread = lens.length >= 4 ? px(lens[3]) : 0;
        const c = parseColor(col);
        if (blur + Math.max(0, spread) >= 8 && isSaturated(c)) return { color: hex(c), alpha: r1(c.a), blur };
      }
      return null;
    }
    function clusterHues(samples) {
      // greedy: the heaviest hue starts a cluster; hues within 20 degrees join it
      const clusters = [];
      for (const s of samples.sort((a, b) => b.w - a.w)) {
        const c = clusters.find(k => Math.min(Math.abs(k.h - s.h), 360 - Math.abs(k.h - s.h)) <= 20);
        if (c) c.w += s.w; else clusters.push({ h: s.h, w: s.w });
      }
      return clusters;
    }

    // ---------- findings ----------
    const findings = [];
    const buckets = new Map();
    function add(id, pass, rule, example) {
      if (!buckets.has(id)) { const f = { id, pass, rule, count: 0, examples: [] }; buckets.set(id, f); findings.push(f); }
      const f = buckets.get(id);
      f.count++;
      if (example && f.examples.length < O.maxExamples) f.examples.push(example);
    }

    // ---------- collect elements ----------
    const all = [...document.body.querySelectorAll('*')]
      .filter(el => !['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'META', 'LINK', 'BR', 'WBR'].includes(el.tagName))
      .slice(0, O.maxElements);
    const items = [];
    for (const el of all) {
      const s = cs(el);
      if (!isVisible(el, s)) continue;
      items.push({ el, s, r: el.getBoundingClientRect() });
    }
    const info = new Map(items.map(it => [it.el, it]));

    // ---------- spacing ----------
    const spacing = new Map();
    const offScale = new Map();
    function noteSpace(v, it, prop) {
      v = Math.abs(r1(v));
      if (v < 1 || v > 400) return;
      spacing.set(v, (spacing.get(v) || 0) + 1);
      if (v > 2 && v % O.base !== 0) {
        if (!offScale.has(v)) offScale.set(v, { value: v, count: 0, examples: [] });
        const o = offScale.get(v);
        o.count++;
        if (o.examples.length < 3) o.examples.push(sel(it.el) + ' (' + prop + ')');
      }
    }
    for (const it of items) {
      const s = it.s;
      if (s.display === 'inline') continue;
      for (const p of ['Top', 'Right', 'Bottom', 'Left']) {
        noteSpace(px(s['padding' + p]), it, 'padding-' + p.toLowerCase());
        const m = px(s['margin' + p]);
        // skip margins that only center a block
        const centering = (p === 'Left' || p === 'Right') && Math.abs(px(s.marginLeft) - px(s.marginRight)) < 1 && m > 48;
        if (!centering) noteSpace(m, it, 'margin-' + p.toLowerCase());
      }
      if (/flex|grid/.test(s.display)) {
        if (s.rowGap !== 'normal') noteSpace(px(s.rowGap), it, 'row-gap');
        if (s.columnGap !== 'normal' && s.columnGap !== s.rowGap) noteSpace(px(s.columnGap), it, 'column-gap');
      }
    }
    const spacingValues = [...spacing.entries()].sort((a, b) => b[1] - a[1]).map(([value, count]) => ({ value, count }));
    const inUse = spacingValues.filter(v => v.value >= 4 && v.count >= 2);
    if (inUse.length > 7) add('spacing-too-many-values', 'rhythm', 'Use 3 to 5 spacing values for structure, plus 4 and 12 inside components', { distinct: inUse.length, values: inUse.slice(0, 16).map(v => v.value) });
    const off = [...offScale.values()].sort((a, b) => b.count - a.count);
    if (off.length) {
      const f = { id: 'spacing-off-scale', pass: 'rhythm', rule: 'Spacing on the ' + O.base + ' px grid (count = occurrences; examples = values)', count: off.reduce((n, o) => n + o.count, 0), examples: off.slice(0, O.maxExamples) };
      buckets.set(f.id, f);
      findings.push(f);
    }
    const halfSteps = spacingValues.filter(v => v.value >= 12 && v.value % 4 === 0 && v.value % 8 !== 0);

    // ---------- cards ----------
    function isCard(it) {
      const { el, s, r } = it;
      if (/^(BUTTON|A|INPUT|SELECT|TEXTAREA|IMG|SVG|VIDEO|CANVAS|LABEL)$/i.test(el.tagName)) return false;
      if (r.width < 120 || r.height < 48) return false;
      if (px(s.borderTopLeftRadius) < 4) return false;
      const bg = parseColor(s.backgroundColor);
      const parentBg = el.parentElement ? backgroundOf(el.parentElement).color : BASE;
      const hasBg = bg.a > 0.05 && hex(over(bg, parentBg)) !== hex(parentBg);
      const borders = ['Top', 'Right', 'Bottom', 'Left'].filter(p => px(s['border' + p + 'Width']) > 0 && s['border' + p + 'Style'] !== 'none').length;
      return hasBg || borders >= 3 || (s.boxShadow && s.boxShadow !== 'none');
    }
    const cards = items.filter(isCard);
    const cardSet = new Set(cards.map(c => c.el));
    for (const c of cards) {
      const s = c.s;
      const p = ['Top', 'Right', 'Bottom', 'Left'].map(k => px(s['padding' + k]));
      if (Math.max(...p) - Math.min(...p) > 4 && c.r.height > 64) add('card-uneven-padding', 'rhythm', 'Cards have the same padding on all four sides', { selector: sel(c.el), padding: p.join(' ') });
      // distance to the next card sibling
      let n = c.el.nextElementSibling;
      while (n && !info.has(n)) n = n.nextElementSibling;
      if (n && cardSet.has(n)) {
        const a = c.r, b = info.get(n).r;
        const gap = b.top >= a.bottom - 1 ? b.top - a.bottom : b.left >= a.right - 1 ? b.left - a.right : null;
        const pads = [...p, ...['Top', 'Right', 'Bottom', 'Left'].map(k => px(info.get(n).s['padding' + k]))].filter(v => v > 0);
        const pad = pads.length ? Math.min(...pads) : NaN;
        if (gap !== null && Number.isFinite(pad) && gap < pad) add('cards-closer-than-padding', 'rhythm', 'Space between cards is larger than the padding inside them', { selector: sel(c.el), next: sel(n), gap: r1(gap), padding: r1(pad) });
      }
      // a card stretched to its neighbor's height, with its content at the top
      const kids = [...c.el.children].map(k => info.get(k)).filter(Boolean);
      if (kids.length && !/center|end|space/.test(s.justifyContent) && !/center|end/.test(s.alignContent)) {
        const empty = c.r.bottom - p[2] - px(s.borderBottomWidth) - Math.max(...kids.map(k => k.r.bottom));
        if (empty > Math.max(96, c.r.height * 0.35)) add('card-mostly-empty', 'rhythm', 'Each column flows on its own: no card stretched to its neighbor\'s height', { selector: sel(c.el), emptyPx: Math.round(empty), height: Math.round(c.r.height) });
      }
    }

    // ---------- concentric radius ----------
    for (const it of items) {
      const R = px(it.s.borderTopLeftRadius);
      if (R < 8) continue;
      let looked = 0;
      for (const child of it.el.querySelectorAll('*')) {
        if (++looked > 200) break;
        const ci = info.get(child);
        if (!ci) continue;
        const rc = px(ci.s.borderTopLeftRadius);
        if (rc < 4) continue;
        const dx = ci.r.left - it.r.left, dy = ci.r.top - it.r.top;
        if (dx < 2 || dy < 2 || Math.max(dx, dy) > Math.max(R, 32)) continue;
        const inset = Math.min(dx, dy);
        if (inset < R) {
          const expected = R - inset;
          if (rc > expected + 4) add('radius-not-concentric', 'rhythm', 'Inner radius = outer radius minus the padding between them', { selector: sel(child), outer: R, inset: r1(inset), inner: rc, expected: r1(expected) });
        } else if (rc > R) {
          add('radius-not-concentric', 'rhythm', 'Inner radius no larger than the outer one when the padding exceeds it', { selector: sel(child), outer: R, inset: r1(inset), inner: rc });
        }
        break;
      }
    }

    // ---------- side margin near misses ----------
    const lefts = new Map();
    for (const it of items) {
      const { s, r, el } = it;
      if (!/^(block|flex|grid|table|list-item|flow-root)$/.test(s.display)) continue;
      if (r.width > W * 0.98 || r.left < 0 || r.left > W * 0.6) continue;
      if (!ownText(el) && !cardSet.has(el) && !/^(BUTTON|IMG|INPUT|H[1-6])$/.test(el.tagName)) continue;
      const x = Math.round(r.left);
      if (!lefts.has(x)) lefts.set(x, []);
      lefts.get(x).push(el);
    }
    const leftEntries = [...lefts.entries()].sort((a, b) => b[1].length - a[1].length);
    for (const [x, els] of leftEntries) {
      const major = leftEntries.find(([x2, e2]) => x2 !== x && Math.abs(x2 - x) <= 6 && e2.length >= 3 && e2.length > els.length);
      if (major) add('alignment-near-miss', 'rhythm', 'One side margin: blocks start on the same vertical line', { left: x, mainLine: major[0], off: x - major[0], count: els.length, example: sel(els[0]) });
    }

    // ---------- text: contrast, size, type scale, line length ----------
    const fontSizes = new Map();
    for (const it of items) {
      const { el, s, r } = it;
      const t = ownText(el);
      if (!t) continue;
      const size = px(s.fontSize);
      fontSizes.set(r1(size), (fontSizes.get(r1(size)) || 0) + t.length);
      const disabled = el.closest(':disabled,[aria-disabled="true"],[inert]');
      if (size < 11 && !disabled) add('text-too-small', 'rigor', 'Functional text at 11 px or larger', { selector: sel(el), text: snip(t, 40), size: r1(size) });
      if (disabled) continue;
      const bg = backgroundOf(el);
      const op = opacityChain(el);
      let fg = over(parseColor(s.color), bg.color);
      if (op < 1) fg = over({ ...fg, a: op }, bg.color);
      const ratio = contrast(fg, bg.color);
      const weight = parseInt(s.fontWeight, 10) || 400;
      const large = size >= 24 || (size >= 18.66 && weight >= 700);
      const need = large ? 3 : 4.5;
      if (bg.unknown && ratio < need) add('contrast-unknown', 'rigor', 'Text over an image or gradient: check contrast by hand', { selector: sel(el), text: snip(t, 40), over: bg.unknown });
      else if (ratio < need) add('contrast-low', 'rigor', 'Text contrast 4.5:1 (3:1 for large text)', { selector: sel(el), text: snip(t, 40), ratio: r1(ratio), needs: need, fg: hex(fg), bg: hex(bg.color), size: r1(size) });
      const lh = lineHeight(s);
      if (s.textAlign === 'center' && t.length > 60 && !/^H[1-6]$/.test(el.tagName) && r.height > lh * 1.5) add('centered-paragraph', 'rhythm', 'Centered text longer than one line: fine at the top of a marketing page and in empty states, not elsewhere', { selector: sel(el), text: snip(t, 40), inFirstScreen: r.top + window.scrollY < H });
      if ((el.tagName === 'P' || el.tagName === 'LI') && t.length > 160) {
        const lines = Math.max(1, Math.round(r.height / lh));
        const cpl = Math.round(t.length / lines);
        if (lines > 1 && cpl > 85) add('line-too-long', 'rhythm', 'Running text at 60 to 75 characters per line', { selector: sel(el), charsPerLine: cpl });
      }
      if (t.length > 10 && r.width < 80 && r.height > lh * 2.5 && !/^(BUTTON|A)$/.test(el.tagName)) add('squeezed-text', 'rhythm', 'Text squeezed into a narrow column (the layout needs its own arrangement at this width)', { selector: sel(el), width: Math.round(r.width), text: snip(t, 30) });
    }
    const typeScale = [...fontSizes.entries()].sort((a, b) => a[0] - b[0]).map(([size, chars]) => ({ size, chars }));
    const ratios = typeScale.slice(1).map((t, i) => Math.round(t.size / typeScale[i].size * 1000) / 1000);
    const usedSizes = typeScale.filter(t => t.chars >= 20);
    const closePairs = [];
    for (let i = 1; i < usedSizes.length; i++) if (usedSizes[i].size / usedSizes[i - 1].size < 1.1) closePairs.push(usedSizes[i - 1].size + ' / ' + usedSizes[i].size);
    if (closePairs.length) add('type-sizes-too-close', 'rigor', 'Neighboring text sizes at least 1.1 apart (1.125 to 1.2 on work screens)', { pairs: closePairs.slice(0, 8) });
    if (usedSizes.length > 7) add('too-many-type-sizes', 'rigor', 'A short type scale: no more than about 6 or 7 text sizes', { sizes: usedSizes.map(t => t.size) });

    // ---------- interactive targets ----------
    const targets = [];
    for (const el of document.body.querySelectorAll(INTERACTIVE)) {
      const it = info.get(el);
      if (!it) continue;
      let r = it.r;
      if (el.tagName === 'A' && it.s.display === 'inline' && el.parentElement) {
        // links inside a sentence are exempt; a row of links separated by dots is not a sentence
        const words = ownText(el.parentElement).match(/\p{L}{2,}/gu) || [];
        if (words.length >= 4) continue;
      }
      if (el.tagName === 'INPUT' && /checkbox|radio/.test(el.type)) {
        const lab = el.closest('label') || (el.id && document.querySelector('label[for="' + esc(el.id) + '"]'));
        if (lab && info.get(lab)) r = info.get(lab).r;
      }
      targets.push({ el, r });
    }
    const minTarget = TOUCH ? 44 : 24;
    const center = r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    const distToRect = (p, r) => Math.hypot(Math.max(r.left - p.x, 0, p.x - r.right), Math.max(r.top - p.y, 0, p.y - r.bottom));
    for (const t of targets) {
      if (t.r.width >= minTarget && t.r.height >= minTarget) continue;
      if (!TOUCH) {
        // WCAG 2.5.8 spacing exception: a 24 px circle on the target touches no other target
        const c = center(t.r);
        const crowded = targets.some(u => {
          if (u === t || u.el.contains(t.el) || t.el.contains(u.el)) return false;
          const small = u.r.width < 24 || u.r.height < 24;
          return small ? Math.hypot(center(u.r).x - c.x, center(u.r).y - c.y) < 24 : distToRect(c, u.r) < 12;
        });
        if (!crowded) continue;
      }
      add('target-too-small', 'rigor', TOUCH ? 'Touch targets at least 44 px (48 for primary buttons)' : 'Pointer targets at least 24 px, or spaced so a 24 px circle on each touches no other', { selector: sel(t.el), size: r1(t.r.width) + 'x' + r1(t.r.height) });
    }
    if (TOUCH) {
      const list = targets.slice(0, 400).map(t => ({ ...t, fixed: inFixed(t.el) }));
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        const a = list[i], b = list[j];
        if (a.fixed !== b.fixed) continue; // a fixed bar and the content scrolling under it
        if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
        const dx = Math.max(0, b.r.left - a.r.right, a.r.left - b.r.right);
        const dy = Math.max(0, b.r.top - a.r.bottom, a.r.top - b.r.bottom);
        const d = Math.max(dx, dy);
        if (d >= 8) continue;
        // neighbors in one column need room when either is short; neighbors in one row when either is narrow
        const sameRow = a.r.top < b.r.bottom && b.r.top < a.r.bottom;
        const sameCol = a.r.left < b.r.right && b.r.left < a.r.right;
        if (!sameRow && !sameCol) continue;
        const small = sameRow && sameCol ? true : sameRow ? Math.min(a.r.width, b.r.width) < 48 : Math.min(a.r.height, b.r.height) < 48;
        if (small) add('targets-too-close', 'rigor', '8 px between neighboring touch targets', { a: sel(a.el), b: sel(b.el), gap: r1(d) });
      }
    }
    if (PHONE) {
      for (const el of document.body.querySelectorAll(FIELDS)) {
        const it = info.get(el);
        if (it && px(it.s.fontSize) < 16) add('field-text-under-16px', 'rigor', 'Fields at 16 px or larger on phones (iOS zooms in on smaller ones)', { selector: sel(el), size: r1(px(it.s.fontSize)) });
      }
    }

    // ---------- things that look like controls but aren't ----------
    for (const it of items) {
      const { el, s } = it;
      if (s.cursor !== 'pointer' || el.closest(INTERACTIVE + ',label')) continue;
      const parent = el.parentElement;
      if (parent && cs(parent).cursor === 'pointer' && !parent.closest(INTERACTIVE + ',label')) continue; // report the outermost only
      const hasControl = !!el.querySelector(INTERACTIVE);
      if (hasControl) add('clickable-around-control', 'rigor', 'Only the control acts: the area around it shows a pointer', { selector: sel(el), text: snip(nameOf(el), 40) });
      else add('looks-clickable-not-control', 'rigor', 'Pointer cursor on something that is not a button, link or form control: keyboard and screen-reader users cannot use it', { selector: sel(el), text: snip(nameOf(el), 40) });
    }
    for (const el of document.body.querySelectorAll('[class*="switch"],[class*="toggle"],[class*="checkbox"],[class*="radio"]')) {
      const it = info.get(el);
      if (!it || it.r.width > 80 || it.r.height > 48) continue; // a wrapper, not the control
      if (el.matches(INTERACTIVE) || el.closest(INTERACTIVE + ',label') || el.querySelector(INTERACTIVE)) continue;
      add('fake-control', 'rigor', 'A switch, checkbox or radio drawn with a plain element: no role, state or keyboard access', { selector: sel(el) });
    }

    // ---------- accessible names and labels ----------
    for (const el of document.body.querySelectorAll('a[href],button,[role=button],[role=link],[role=switch]')) {
      if (info.get(el) && !nameOf(el)) add('control-without-name', 'rigor', 'Every button, link and switch has an accessible name', { selector: sel(el) });
    }
    for (const el of document.body.querySelectorAll(FIELDS)) {
      const it = info.get(el);
      if (!it) continue;
      const labelled = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.title || el.closest('label') || (el.id && document.querySelector('label[for="' + esc(el.id) + '"]'));
      if (!labelled) add(el.placeholder ? 'field-placeholder-only' : 'field-without-label', 'rigor', 'Form fields have a visible label, not only a placeholder', { selector: sel(el), placeholder: el.placeholder || undefined });
      // non-text contrast: the field's edge must be visible (WCAG 1.4.11)
      const around = el.parentElement ? backgroundOf(el.parentElement).color : BASE;
      const fill = over(parseColor(it.s.backgroundColor), around);
      const bw = Math.max(px(it.s.borderTopWidth), px(it.s.borderBottomWidth));
      const edge = bw > 0 && it.s.borderBottomStyle !== 'none' ? contrast(over(parseColor(it.s.borderBottomColor), around), around) : 0;
      if (contrast(fill, around) < 3 && edge < 3) add('field-edge-low-contrast', 'rigor', 'Field boundary at 3:1 against its background (WCAG 1.4.11)', { selector: sel(el), border: r1(edge), fill: r1(contrast(fill, around)) });
    }
    for (const el of document.body.querySelectorAll('img:not([alt])')) if (info.get(el)) add('image-without-alt', 'rigor', 'Images have alt text (alt="" if decorative)', { selector: sel(el) });

    // ---------- focus and stylesheets ----------
    for (const t of targets) {
      for (let a = t.el.parentElement, depth = 0; a && depth < 6 && a !== document.body; a = a.parentElement, depth++) {
        const s = cs(a);
        const clipX = /hidden|clip/.test(s.overflowX), clipY = /hidden|clip/.test(s.overflowY);
        if (!clipX && !clipY) continue;
        const ar = a.getBoundingClientRect();
        const tight = (clipX && (t.r.left - ar.left < 3 || ar.right - t.r.right < 3)) || (clipY && (t.r.top - ar.top < 3 || ar.bottom - t.r.bottom < 3));
        if (tight && px(cs(t.el).outlineOffset) >= 0) add('focus-ring-may-clip', 'rigor', 'Focus ring not clipped by overflow: hidden (use an inset ring)', { selector: sel(t.el), clippedBy: sel(a) });
        break;
      }
    }
    const sheets = { outlineRemoved: [], focusVisibleRules: 0, reducedMotion: false, unreadable: 0 };
    (function walk(list) {
      for (const sh of list) {
        let rules;
        try { rules = sh.cssRules; } catch (e) { sheets.unreadable++; continue; }
        if (!rules) continue;
        (function inner(rs) {
          for (const r of rs) {
            const cond = r.conditionText || (r.media && r.media.mediaText) || '';
            if (/prefers-reduced-motion/.test(cond)) sheets.reducedMotion = true;
            if (!r.selectorText) { if (r.cssRules) inner(r.cssRules); continue; }
            if (!/:focus/.test(r.selectorText)) continue;
            if (/:focus-visible/.test(r.selectorText)) sheets.focusVisibleRules++;
            const st = r.style;
            const removed = st.outlineStyle === 'none' || st.outline === 'none' || st.outline === '0' || st.outlineWidth === '0px' || st.outlineWidth === '0' || st.outlineColor === 'transparent';
            if (removed && !st.boxShadow && !st.borderColor && !st.backgroundColor) sheets.outlineRemoved.push(snip(r.selectorText, 100));
          }
        })(rules);
      }
    })(document.styleSheets);
    if (sheets.outlineRemoved.length) add('focus-outline-removed', 'rigor', 'Keyboard focus stays visible: no outline removal without a replacement', { selectors: sheets.outlineRemoved.slice(0, 6) });

    // ---------- wayfinding ----------
    const h1s = [...document.querySelectorAll('h1')].filter(h => info.get(h)).map(h => snip(h.innerText.trim(), 60));
    const rendered = el => (el.checkVisibility ? el.checkVisibility({ visibilityProperty: true }) : !!el.getClientRects().length);
    const firstFocusable = [...document.body.querySelectorAll(INTERACTIVE)].find(el => !el.closest('[inert],[aria-hidden="true"]') && el.tabIndex >= 0 && !el.disabled && rendered(el));
    const skipLink = (() => {
      if (!firstFocusable || firstFocusable.tagName !== 'A') return false;
      const href = firstFocusable.getAttribute('href') || '';
      if (!/^#./.test(href)) return false; // href="#" goes nowhere
      let target = null;
      try { target = document.getElementById(decodeURIComponent(href.slice(1))); } catch (e) { target = null; }
      if (!target) return false;
      return /skip|jump|main|content|conte[uú]do|contenu|inhalt|saltar|pular/i.test(nameOf(firstFocusable)) || !!target.closest('main,[role=main]') || !!target.querySelector('main,[role=main]');
    })();
    const navCount = document.querySelectorAll('nav,[role=navigation]').length;
    const mainCount = document.querySelectorAll('main,[role=main]').length;
    const linkGroup = items.find(it => [...it.el.children].filter(k => k.matches('a[href]') || (k.matches('li') && k.querySelector('a[href]'))).length >= 4);
    const marked = [...document.querySelectorAll('[aria-current]:not([aria-current="false"])')];
    const wayfinding = {
      title: document.title,
      h1: h1s,
      skipLink,
      firstFocusable: firstFocusable ? sel(firstFocusable) : null,
      main: mainCount,
      nav: navCount,
      ariaCurrent: marked.map(e => snip(nameOf(e), 40))
    };
    const title = document.title.trim();
    if (!title) add('no-document-title', 'rigor', 'Document <title> names the screen', {});
    else if (!/[·|:–—]|\s-\s/.test(title) && (!h1s.length || !title.toLowerCase().includes(h1s[0].toLowerCase().slice(0, 40)))) add('title-not-screen', 'rigor', 'Document <title> names this page (on a home page: the product plus what it does), not only the product', { title, h1: h1s[0] || null });
    if (!h1s.length) add('no-h1', 'rigor', 'A visible page title (h1) says where the person is', {});
    if (h1s.length > 1) add('several-h1', 'rigor', 'One h1 per screen', { h1: h1s });
    if (!skipLink) add('no-skip-link', 'rigor', '"Skip to content" link on the first Tab', { firstFocusable: wayfinding.firstFocusable });
    if (!mainCount) add('no-main-landmark', 'rigor', 'The main content sits in a main element', {});
    if (!navCount && linkGroup) add('no-nav-landmark', 'rigor', 'Navigation sits in a nav element', { group: sel(linkGroup.el) });
    // the current item must be marked when the menu links to this page, or when it is styled as current
    const navLinks = [...document.querySelectorAll('nav a[href],[role=navigation] a[href]'), ...(linkGroup ? linkGroup.el.querySelectorAll('a[href]') : [])];
    const here = location.href.split('#')[0];
    const linksHere = navLinks.some(a => !/^#/.test(a.getAttribute('href') || '#') && a.href.split('#')[0] === here);
    const styledCurrent = [...document.querySelectorAll('a.active, a.current, a.selected, a.is-active, a.on')].filter(a => info.get(a) && !a.hasAttribute('aria-current'));
    if (!marked.length && (linksHere || styledCurrent.length)) add('no-active-nav-item', 'rigor', 'Current menu item marked with aria-current, not only styled', styledCurrent.length ? { styledOnly: sel(styledCurrent[0]) } : {});
    // a menu that disappears at this width with nothing to open it
    for (const nav of [...document.querySelectorAll('nav,[role=navigation]')]) {
      const links = [...nav.querySelectorAll('a[href]')];
      if (links.length < 2 || links.some(a => info.get(a))) continue;
      const toggle = [...document.body.querySelectorAll('button,[role=button],summary')].some(b => info.get(b) && (b.hasAttribute('aria-expanded') || b.hasAttribute('aria-controls') || /menu|navigation|☰/i.test(nameOf(b))));
      if (!toggle) add('nav-hidden-no-toggle', 'rigor', 'The menu stays reachable at every width (a menu button when the links are hidden)', { nav: sel(nav), links: links.length });
    }
    for (const el of new Set([...marked, ...document.querySelectorAll('a.active, a.current, a.selected, a.is-active, a.on')])) {
      const it = info.get(el);
      if (!it) continue;
      let hidden = it.r.left < -1 || it.r.right > W + 1;
      for (let a = el.parentElement; a && a !== document.body && !hidden; a = a.parentElement) {
        if (!/auto|scroll|hidden|clip/.test(cs(a).overflowX)) continue;
        const ar = a.getBoundingClientRect();
        hidden = it.r.left < ar.left - 1 || it.r.right > ar.right + 1;
      }
      if (hidden) add('active-nav-item-off-screen', 'rigor', 'The current menu item is visible without scrolling the menu', { selector: sel(el), text: snip(nameOf(el), 30) });
    }

    // ---------- generated-page decoration ----------
    const ARROW = /(→|➜|➔|⟶|↗|»|->)\s*$/;
    const EMOJI = /\p{Extended_Pictographic}/u;
    let animated = false;
    for (const it of items) {
      const { el, s, r } = it;
      const clip = s.backgroundClip === 'text' || s.webkitBackgroundClip === 'text' || s.getPropertyValue('-webkit-background-clip') === 'text';
      if (clip && s.backgroundImage.includes('gradient')) add('gradient-text', 'rigor', 'Generated-page tell: gradient text', { selector: sel(el), text: snip((el.innerText || '').trim(), 40) });
      else if (s.backgroundImage.includes('gradient') && r.width * r.height > 2000) {
        const stops = gradientStops(s.backgroundImage);
        const violet = stops.some(c => { const x = hsl(c); return x.s > 0.3 && x.h >= 245 && x.h <= 300; });
        if (stops.some(isSaturated)) add(violet ? 'violet-gradient' : 'decorative-gradient', 'rigor', 'Generated-page tell: decorative gradient (keep it only if it is the brand)', { selector: sel(el), colors: stops.slice(0, 4).map(hex) });
      }
      const glow = coloredGlow(s.boxShadow) || coloredGlow(s.textShadow);
      if (glow) add('colored-glow', 'rigor', 'Generated-page tell: colored glow (use a neutral layered shadow)', { selector: sel(el), ...glow });
      if (s.filter && s.filter.includes('drop-shadow')) {
        const col = (s.filter.match(COLOR_FN) || [])[0];
        if (col && isSaturated(parseColor(col))) add('colored-glow', 'rigor', 'Generated-page tell: colored glow (use a neutral layered shadow)', { selector: sel(el), filter: snip(s.filter, 60) });
      }
      if (s.animationName && s.animationName !== 'none') {
        animated = true;
        if (/infinite/.test(s.animationIterationCount)) {
          const small = r.width <= 24 && r.height <= 24;
          add(small ? 'pulsing-dot' : 'infinite-animation', 'rigor', small ? 'Generated-page tell: pulsing dot' : 'Infinite animation (fine for a loading spinner, not for decoration)', { selector: sel(el), animation: s.animationName });
        }
      }
      const t = ownText(el);
      if (t && s.textTransform === 'uppercase' && t.length >= 2 && t.length <= 40) add('uppercase-label', 'rigor', 'Generated-page tell: all-caps label', { selector: sel(el), text: snip(t, 30) });
      if (/^(BUTTON|A)$/.test(el.tagName) || el.getAttribute('role') === 'button') {
        const label = (el.innerText || '').trim();
        if (ARROW.test(label)) add('arrow-in-button', 'rigor', 'Generated-page tell: arrow in button text', { selector: sel(el), text: snip(label, 40) });
        if (EMOJI.test(label)) add('emoji-in-button', 'rigor', 'No emoji in button text', { selector: sel(el), text: snip(label, 40) });
      }
      if (/^H[1-3]$/.test(el.tagName)) {
        const hc = parseColor(s.color);
        for (const child of el.querySelectorAll('span,em,strong,mark,b,i')) {
          const ci = info.get(child);
          if (!ci) continue;
          const cc = parseColor(ci.s.color);
          const childClip = ci.s.backgroundClip === 'text' || ci.s.webkitBackgroundClip === 'text';
          if ((isSaturated(cc) && hex(cc) !== hex(hc)) || childClip) { add('colored-word-in-title', 'rigor', 'Generated-page tell: colored word in the headline', { selector: sel(el), word: snip((child.innerText || '').trim(), 30) }); break; }
        }
        if (EMOJI.test(el.innerText || '')) add('emoji-in-title', 'rigor', 'No decorative emoji in titles', { selector: sel(el) });
      }
    }
    if (animated && !sheets.reducedMotion) add('no-reduced-motion', 'rigor', 'Animations have a prefers-reduced-motion alternative', {});

    // ---------- color roles ----------
    const paint = new Map();
    let samples = 0;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 24; x++) {
      const el = document.elementFromPoint((x + 0.5) * W / 24, (y + 0.5) * H / 16);
      if (!el) continue;
      samples++;
      const c = hex(backgroundOf(el).color);
      paint.set(c, (paint.get(c) || 0) + 1);
    }
    const surfaces = [...paint.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([color, n]) => ({ color, share: Math.round(n / samples * 100) }));
    const hueSamples = [];
    let satTotal = 0;
    const addHue = (c, w) => { if (!isSaturated(c)) return; hueSamples.push({ h: hsl(c).h, w }); satTotal += w; };
    for (const it of items) {
      const { el, s, r } = it;
      const area = Math.min(r.width * r.height, W * 200) / 400;
      const bg = parseColor(s.backgroundColor);
      if (bg.a > 0.2) addHue(bg, area);
      const stops = gradientStops(s.backgroundImage);
      for (const c of stops) addHue(c, area / stops.length);
      const t = ownText(el);
      if (t) addHue(parseColor(s.color), t.length);
    }
    const accentHues = clusterHues(hueSamples)
      .filter(c => c.w / satTotal >= 0.1)
      .map(c => ({ hue: Math.round(c.h), share: Math.round(c.w / satTotal * 100) }));
    if (accentHues.length >= 3) add('competing-accents', 'rigor', 'Color in three roles: one accent, not several competing hues (status colors with one meaning are fine)', { hues: accentHues });

    // ---------- layout breaks ----------
    for (const it of items) {
      const pastRight = it.r.right > W + 1 && document.documentElement.scrollWidth > W + 1;
      const pastLeft = it.r.left < -1 && it.r.right > 0;
      if ((!pastRight && !pastLeft) || it.r.width > W * 3) continue;
      let scroller = false;
      for (let a = it.el.parentElement; a && a !== document.body; a = a.parentElement) if (/auto|scroll|hidden|clip/.test(cs(a).overflowX)) { scroller = true; break; }
      if (!scroller) add('horizontal-overflow', 'rhythm', 'Nothing sticks out past the viewport edges (layout breaks at this width)', { selector: sel(it.el), left: r1(it.r.left), right: r1(it.r.right), viewport: W });
    }

    // ---------- rows of cards whose actions don't line up ----------
    const rows = new Map();
    for (const c of cards) {
      const key = c.el.parentElement;
      if (!rows.has(key)) rows.set(key, []);
      rows.get(key).push(c);
    }
    for (const group of rows.values()) {
      const sameRow = group.filter(c => Math.abs(c.r.top - group[0].r.top) < 2);
      if (sameRow.length < 2) continue;
      const tops = sameRow.map(c => { const btns = [...c.el.querySelectorAll('button,a[href],[role=button]')].map(b => info.get(b)).filter(Boolean); return btns.length ? btns[btns.length - 1].r.top : null; }).filter(v => v !== null);
      if (tops.length >= 2 && Math.max(...tops) - Math.min(...tops) > 4) add('row-actions-misaligned', 'rhythm', 'Cards side by side keep their buttons on one line', { row: sel(sameRow[0].el.parentElement), spread: Math.round(Math.max(...tops) - Math.min(...tops)) });
    }

    // ---------- controls: font, names, dead links, hover ----------
    const bodyFont = cs(document.body).fontFamily;
    const ctlFonts = new Set();
    for (const el of document.body.querySelectorAll('button,input,select,textarea')) {
      const it = info.get(el);
      const showsText = el.tagName === 'BUTTON' ? !!(el.innerText || '').trim() : true; // icon-only buttons have no text to style
      if (it && showsText && it.s.fontFamily !== bodyFont && !ctlFonts.has(it.s.fontFamily)) { ctlFonts.add(it.s.fontFamily); add('control-font-mismatch', 'rigor', 'Buttons and fields use the product typeface (font: inherit)', { selector: sel(el), font: snip(it.s.fontFamily, 40), body: snip(bodyFont, 40) }); }
    }
    const byName = new Map();
    let buttonIndex = 0;
    for (const el of document.body.querySelectorAll('a[href],button,[role=button]')) {
      if (!info.get(el)) continue;
      const n = nameOf(el).replace(/\s+/g, ' ').toLowerCase();
      if (!n || n.length > 30) continue;
      // links count once per destination; every button counts as its own action
      const key = el.tagName === 'A' ? el.href : 'button#' + buttonIndex++;
      if (!byName.has(n)) byName.set(n, new Set());
      byName.get(n).add(key);
    }
    for (const [n, dests] of byName) if (dests.size >= 2 && /^(choose|select|learn more|read more|more|details|view|open|click here|here|go|continue|get started|buy|start)$/.test(n)) add('same-name-different-actions', 'rigor', 'Same label on different actions: name each by its result ("Choose Team")', { name: n, times: dests.size });
    const deadLinks = [...document.body.querySelectorAll('a[href="#"],a[href^="javascript:"]')].filter(a => info.get(a));
    if (deadLinks.length) add('link-goes-nowhere', 'rigor', 'Links lead somewhere (href="#" goes nowhere)', { count: deadLinks.length, example: sel(deadLinks[0]) });
    let hoverRules = 0;
    (function walk(list) {
      for (const sh of list) {
        let rules;
        try { rules = sh.cssRules; } catch (e) { continue; }
        (function inner(rs) { for (const r of rs || []) { if (r.selectorText && /:hover/.test(r.selectorText)) hoverRules++; else if (r.cssRules) inner(r.cssRules); } })(rules);
      }
    })(document.styleSheets);
    if (!hoverRules && !sheets.unreadable && targets.length) add('no-hover-styles', 'rigor', 'Interactive elements have a hover state', {});

    // ---------- more generated-page tells ----------
    const numbered = items.filter(it => /^0[1-9]\.?$/.test(ownText(it.el)));
    if (numbered.length >= 2) add('section-numbering', 'rigor', 'Generated-page tell: 01, 02, 03 numbering on items with no sequence', { count: numbered.length, example: sel(numbered[0].el) });
    for (const it of items) {
      const t = ownText(it.el);
      if (t && t.length <= 4 && /^\p{Extended_Pictographic}/u.test(t) && !/^(BUTTON|A)$/.test(it.el.tagName)) add('emoji-as-icon', 'rigor', 'Generated-page tell: emoji used as an interface icon', { selector: sel(it.el), text: t });
    }

    // ---------- first screen: what can be acted on without scrolling ----------
    const firstScreenActions = targets
      .filter(t => t.r.top >= 0 && t.r.bottom <= H && (/^(BUTTON|A)$/.test(t.el.tagName) || t.el.getAttribute('role') === 'button'))
      .map(t => {
        const s = cs(t.el);
        const around = t.el.parentElement ? backgroundOf(t.el.parentElement).color : BASE;
        const bg = parseColor(s.backgroundColor);
        const stops = gradientStops(s.backgroundImage);
        const solid = bg.a > 0.5 && contrast(over(bg, around), around) > 1.3;
        return {
          selector: sel(t.el),
          text: snip(nameOf(t.el), 40),
          area: Math.round(t.r.width * t.r.height),
          filled: stops.length > 0 || solid,
          accent: stops.some(isSaturated) || (solid && isSaturated(bg)),
          glow: !!coloredGlow(s.boxShadow)
        };
      })
      .filter(b => b.text)
      .sort((a, b) => (b.accent - a.accent) || (b.glow - a.glow) || (b.filled - a.filled) || (b.area - a.area))
      .slice(0, 6);

    // ---------- report ----------
    const order = { rigor: 0, rhythm: 1, revenue: 2 };
    findings.sort((a, b) => (order[a.pass] - order[b.pass]) || (b.count - a.count));
    const report = {
      tool: 'gods-eye-in-design/audit.js',
      version: VERSION,
      url: location.href,
      viewport: { width: W, height: H, dpr: window.devicePixelRatio, touchRules: TOUCH },
      scanned: { elements: all.length, visible: items.length, cards: cards.length, targets: targets.length },
      summary: findings.map(f => f.pass + ' | ' + f.id + ' x' + f.count + ' | ' + f.rule),
      findings,
      data: {
        wayfinding,
        spacing: { base: O.base, distinctValues: spacingValues.length, mostUsed: spacingValues.slice(0, 12), halfSteps: halfSteps.slice(0, 8) },
        type: { sizes: typeScale, stepRatios: ratios },
        color: { firstScreenSurfaces: surfaces, accentHues },
        firstScreenActions,
        stylesheets: { focusVisibleRules: sheets.focusVisibleRules, reducedMotion: sheets.reducedMotion, unreadable: sheets.unreadable }
      }
    };
    window.__godsEyeAudit = report;
    if (O.brief) return { viewport: report.viewport, summary: report.summary, findings: findings.map(f => ({ id: f.id, count: f.count, examples: f.examples.slice(0, 3) })) };
    return report;
  }

  window.__godsEye = { version: VERSION, run };
  return run();
})()
