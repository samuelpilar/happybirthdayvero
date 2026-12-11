// Ink-and-watercolour illustration toolkit.
// Every helper returns SVG markup. Scenes are composed from these helpers,
// then rasterised once (tools/art/render.mjs) so the page never has to run
// heavy SVG filters while the reader scrolls.

export const W = 1200, H = 1600;

// Palette drawn from "For the Connoisseur": stone-grey ground, moss ink
// (#274e13 is the exact green of her titles), charcoal painted forests pierced
// by light, white wood anemones, the blue of her sleeping-bear painting and
// the old gold of the frames. Copper and violet come from the princess herself.
export const P = {
  paper: '#dcd9cf', paperDeep: '#c9c5b8', stone: '#b7b7b7',
  ink: '#1d261b', moss: '#274e13', mossLight: '#4f6b32', fern: '#5f7d3b', sage: '#8e9d78',
  leaf: '#3c5a2a', leafDark: '#22331c', night: '#161c18', charcoal: '#20261f',
  bark: '#3b3329', barkLight: '#5e5244', mist: '#cfd3c6', mistWarm: '#e3dccb',
  light: '#f3ead0', gold: '#b48a3c', goldLight: '#dcc07a', anemone: '#f5f2ea',
  violet: '#6e5185', lilac: '#b9a6c9', bear: '#34507a', bearDeep: '#24385a',
  copper: '#b8673f', blush: '#d4918a', snow: '#eef0ec', sky: '#c7cdc8', skyWarm: '#e8dcc4',
};

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const lerp = (a, b, t) => a + (b - a) * t;
const f = (n) => Math.round(n * 10) / 10;

// Catmull-Rom spline through points -> cubic bezier path data
export function smooth(pts, closed = false, k = 1) {
  if (pts.length < 2) return '';
  const p = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  let d = `M${f(p[1][0])},${f(p[1][1])}`;
  for (let i = 1; i < p.length - 2; i++) {
    const [x0, y0] = p[i - 1], [x1, y1] = p[i], [x2, y2] = p[i + 1], [x3, y3] = p[i + 2];
    const c1x = x1 + ((x2 - x0) / 6) * k, c1y = y1 + ((y2 - y0) / 6) * k;
    const c2x = x2 - ((x3 - x1) / 6) * k, c2y = y2 - ((y3 - y1) / 6) * k;
    d += `C${f(c1x)},${f(c1y)} ${f(c2x)},${f(c2y)} ${f(x2)},${f(y2)}`;
  }
  return closed ? d + 'Z' : d;
}

export function blobPts(r, cx, cy, rx, ry, n = 11, j = 0.22, rot = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * Math.PI * 2;
    const m = 1 + (r() - 0.5) * 2 * j;
    pts.push([cx + Math.cos(a) * rx * m, cy + Math.sin(a) * ry * m]);
  }
  return pts;
}
export const blob = (r, cx, cy, rx, ry, fill, extra = '', n, j, rot) =>
  `<path d="${smooth(blobPts(r, cx, cy, rx, ry, n, j, rot), true)}" fill="${fill}" ${extra}/>`;

// ---------------------------------------------------------------- filters
export function defs(seed = 1) {
  return `<defs>
  <filter id="wc" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="3" seed="${seed}" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="10" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feGaussianBlur in="d" stdDeviation="0.7" result="db"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="${seed + 7}" result="g"/>
    <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.3 1.45" result="ga"/>
    <feComposite in="db" in2="ga" operator="in" result="gran"/>
    <feMorphology in="db" operator="erode" radius="2.2" result="er"/>
    <feComposite in="db" in2="er" operator="out" result="edge"/>
    <feColorMatrix in="edge" type="matrix" values="0.55 0 0 0 0  0 0.55 0 0 0  0 0 0.55 0 0  0 0 0 0.6 0" result="ed"/>
    <feMerge><feMergeNode in="gran"/><feMergeNode in="ed"/></feMerge>
  </filter>
  <filter id="wcSoft" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="${seed + 3}" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="18" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feGaussianBlur in="d" stdDeviation="2.4" result="db"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed="${seed + 9}" result="g"/>
    <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1 1.3" result="ga"/>
    <feComposite in="db" in2="ga" operator="in"/>
  </filter>
  <filter id="ink" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="${seed + 1}" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="b2"><feGaussianBlur stdDeviation="2"/></filter>
  <filter id="b6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="b14" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="b30" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30"/></filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="${seed + 11}" result="t"/>
    <feColorMatrix type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.12  0 0 0 0 0.1  0 0 0 -0.9 0.55"/>
  </filter>
  <filter id="mottle" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves="4" seed="${seed + 4}" result="t"/>
    <feColorMatrix type="matrix" values="0 0 0 0 0.1  0 0 0 0 0.12  0 0 0 0 0.08  0 0 0 -1.4 0.75"/>
  </filter>
  </defs>`;
}

export const grain = (op = 0.5, w = W, h = H) =>
  `<rect width="${w}" height="${h}" filter="url(#grain)" opacity="${op * 0.8}" style="mix-blend-mode:multiply"/>` +
  `<rect width="${w}" height="${h}" filter="url(#mottle)" opacity="${op * 0.35}" style="mix-blend-mode:multiply"/>`;

// Northern spruce silhouettes for distant tree lines
export function spruceLine(r, y, h, color, { count = 34, op = 1, filter = 'wcSoft', x0 = -40, x1 = W + 40, fillBelow = true } = {}) {
  let s = '';
  for (let i = 0; i < count; i++) {
    const x = lerp(x0, x1, i / (count - 1)) + (r() - 0.5) * 24;
    const th = h * (0.45 + r() * 0.75), tw = th * (0.16 + r() * 0.08);
    const pts = [[x, y - th]];
    const tiers = 6;
    for (let k = 1; k <= tiers; k++) {
      const t = k / tiers, yy = y - th + th * t, ww = tw * t;
      pts.push([x + ww * (0.9 + r() * 0.3), yy - th * 0.03]); pts.push([x + ww * 0.45, yy - th * 0.06]);
    }
    pts.push([x + tw * 0.1, y + 4]); pts.push([x - tw * 0.1, y + 4]);
    for (let k = tiers; k >= 1; k--) {
      const t = k / tiers, yy = y - th + th * t, ww = tw * t;
      pts.push([x - ww * 0.45, yy - th * 0.06]); pts.push([x - ww * (0.9 + r() * 0.3), yy - th * 0.03]);
    }
    s += `<path d="M${pts.map((p) => p.map((v) => Math.round(v)).join(',')).join('L')}Z" fill="${color}"/>`;
  }
  if (fillBelow) s += `<rect x="-50" y="${y - h * 0.14}" width="${W + 100}" height="${H}" fill="${color}"/>`;
  return `<g opacity="${op}" filter="url(#${filter})">${s}</g>`;
}

// Large soft washes (for skies and backgrounds)
export function washes(r, n, x0, y0, x1, y1, colors, op = 0.35, size = 1) {
  let s = '';
  for (let i = 0; i < n; i++) s += blob(r, lerp(x0, x1, r()), lerp(y0, y1, r()), (90 + r() * 160) * size, (50 + r() * 90) * size, colors[i % colors.length], `opacity="${(op * (0.5 + r() * 0.6)).toFixed(2)}"`, 10, 0.3);
  return `<g filter="url(#wcSoft)">${s}</g>`;
}

export function lin(id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) {
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
}
export function rad(id, stops, cx = 0.5, cy = 0.5, r = 0.5) {
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
}

// ---------------------------------------------------------------- nature
export function sky(id, top, bottom, mid) {
  const stops = mid ? [[0, top], [0.55, mid], [1, bottom]] : [[0, top], [1, bottom]];
  return `<defs>${lin(id, stops)}</defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
}

export function mist(y, h, color, op = 0.7) {
  return `<rect x="-100" y="${y}" width="${W + 200}" height="${h}" fill="${color}" opacity="${op}" filter="url(#b30)"/>`;
}

// Rolling ground band
export function hill(r, y, amp, color, { n = 7, filter = 'wc', extra = '', bottom = H + 60 } = {}) {
  const pts = [[-80, bottom]];
  for (let i = 0; i <= n; i++) pts.push([-80 + ((W + 160) * i) / n, y + (r() - 0.5) * 2 * amp]);
  pts.push([W + 80, bottom]);
  const top = pts.slice(1, -1);
  const d = `M-80,${bottom} L${f(top[0][0])},${f(top[0][1])}` + smooth(top).slice(smooth(top).indexOf('C')) + `L${W + 80},${bottom}Z`;
  return `<path d="${d}" fill="${color}" ${filter ? `filter="url(#${filter})"` : ''} ${extra}/>`;
}

// A distant silhouette tree line
export function treeLine(r, y, h, color, { count = 26, op = 1, filter = 'wcSoft' } = {}) {
  let s = '';
  for (let i = 0; i < count; i++) {
    const x = -40 + ((W + 80) * i) / count + (r() - 0.5) * 30;
    const th = h * (0.6 + r() * 0.6), tw = 18 + r() * 30;
    s += blob(r, x, y - th * 0.55, tw, th * 0.55, color, '', 9, 0.3);
    s += `<rect x="${f(x - 2)}" y="${f(y - th * 0.3)}" width="4" height="${f(th * 0.4)}" fill="${color}"/>`;
  }
  s += `<rect x="-50" y="${y - 6}" width="${W + 100}" height="${H}" fill="${color}"/>`;
  return `<g opacity="${op}" filter="url(#${filter})">${s}</g>`;
}

function taper(pts, w0, w1) {
  // filled tapered stroke along a polyline
  const L = [], R = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
    const w = lerp(w0, w1, i / (pts.length - 1)) / 2;
    L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]); R.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  return smooth(L) + 'L' + smooth(R.reverse()).slice(1) + 'Z';
}
export function stroke(pts, w0, w1, fill, extra = '') {
  return `<path d="${taper(pts, w0, w1)}" fill="${fill}" ${extra}/>`;
}

function branch(r, x, y, ang, len, w, depth, col, out, tips) {
  const pts = [[x, y]]; let cx = x, cy = y, a = ang;
  const segs = 4;
  for (let i = 0; i < segs; i++) {
    a += (r() - 0.5) * 0.5; cx += Math.sin(a) * (len / segs); cy -= Math.cos(a) * (len / segs); pts.push([cx, cy]);
  }
  out.push(stroke(pts, w, w * 0.45, col));
  if (depth <= 0 || w < 1.4) { tips.push([cx, cy]); return; }
  const kids = 2 + (r() < 0.4 ? 1 : 0);
  for (let k = 0; k < kids; k++) {
    const t = 0.55 + r() * 0.45; const i = Math.min(segs, Math.round(t * segs));
    branch(r, pts[i][0], pts[i][1], a + (r() - 0.5) * 1.5, len * (0.55 + r() * 0.25), w * 0.55, depth - 1, col, out, tips);
  }
}

// Tree in her painting's manner: dark crooked trunks, spreading branches, clumped crown.
export function tree(r, x, baseY, h, w, {
  trunk = P.charcoal, crown = [P.leafDark, P.leaf], crownOp = 0.95, lean = 0, depth = 3, crownSize = 1, rim = null, bare = false,
} = {}) {
  const out = []; const tips = [];
  const pts = []; const segs = 7;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs; pts.push([x + lean * h * t * t + Math.sin(t * 5 + r() * 2) * w * 0.15, baseY - h * t * 0.62]);
  }
  // root flare
  out.push(stroke([[x - w * 1.1, baseY + 4], [x - w * 0.4, baseY - h * 0.03], [x, baseY - h * 0.08]], w * 0.6, w * 0.3, trunk));
  out.push(stroke([[x + w * 1.2, baseY + 4], [x + w * 0.4, baseY - h * 0.03], [x, baseY - h * 0.08]], w * 0.6, w * 0.3, trunk));
  out.push(stroke(pts, w, w * 0.5, trunk));
  const top = pts[segs];
  const nb = 3 + Math.floor(r() * 3);
  for (let i = 0; i < nb; i++) {
    const t = 0.55 + (i / nb) * 0.45; const p = pts[Math.round(t * segs)];
    const side = i % 2 ? 1 : -1;
    branch(r, p[0], p[1], side * (0.5 + r() * 0.6) + lean, h * 0.28 * crownSize, w * 0.5, depth, trunk, out, tips);
  }
  branch(r, top[0], top[1], lean * 0.5, h * 0.3 * crownSize, w * 0.45, depth, trunk, out, tips);
  let crownS = '';
  if (!bare) {
    let under = '';
    for (const [tx, ty] of tips) under += blob(r, tx, ty, 30 * crownSize, 22 * crownSize, crown[0], `opacity="${crownOp * 0.8}"`, 9, 0.35);
    crownS = `<g filter="url(#wcSoft)">${under}</g>`;
    let d = '';
    for (const [tx, ty] of tips) d += dabs(r, tx, ty, 44 * crownSize, 32 * crownSize, crown, { n: 40, size: crownSize * 1.1, lightCols: rim ? [rim, crown[crown.length - 1]] : null, op: crownOp });
    crownS += `<g filter="url(#ink)">${d}</g>`;
  }
  return `<g filter="url(#wc)">${out.join('')}</g>${crownS}`;
}

// Leafy shrub/foliage clump
export function bush(r, x, y, rx, ry, colors, { n = 9, op = 1, filter = 'wc' } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI, d = r();
    s += blob(r, x + Math.cos(a) * rx * d * 0.8, y - Math.sin(a) * ry * d * 0.8, rx * (0.3 + r() * 0.3), ry * (0.3 + r() * 0.3), colors[i % colors.length], `opacity="${op}"`, 9, 0.3);
  }
  return `<g filter="url(#${filter})">${s}</g>`;
}

// Fern frond: a curved rachis with paired leaflets
export function fern(r, x, y, len, ang, { color = P.fern, dark = P.leaf, curl = 0.35, side = 1, w = 1 } = {}) {
  const pts = []; let a = ang, cx = x, cy = y; const n = 18;
  for (let i = 0; i <= n; i++) {
    pts.push([cx, cy]); a += (curl * side) / n * (0.6 + i / n);
    cx += Math.sin(a) * (len / n); cy -= Math.cos(a) * (len / n);
  }
  let s = stroke(pts, 4 * w, 1, dark);
  for (let i = 2; i < n; i++) {
    const [px, py] = pts[i]; const t = i / n; const L = len * 0.26 * Math.sin(Math.PI * Math.min(1, t * 1.15)) * (1 - t * 0.3);
    const [qx, qy] = pts[i + 1]; const da = Math.atan2(qx - px, -(qy - py));
    for (const sd of [-1, 1]) {
      const la = da + sd * (1.05 + r() * 0.2);
      const ex = px + Math.sin(la) * L, ey = py - Math.cos(la) * L;
      const mx = (px + ex) / 2 + Math.sin(la + sd * 0.4) * L * 0.08, my = (py + ey) / 2 - Math.cos(la + sd * 0.4) * L * 0.08;
      s += `<path d="M${f(px)},${f(py)} Q${f(mx + Math.cos(la) * 9 * w)},${f(my + Math.sin(la) * 9 * w)} ${f(ex)},${f(ey)} Q${f(mx - Math.cos(la) * 9 * w)},${f(my - Math.sin(la) * 9 * w)} ${f(px)},${f(py)}Z" fill="${r() < 0.3 ? dark : color}"/>`;
    }
  }
  return s;
}
export function fernClump(r, x, y, size, opts = {}) {
  let s = '';
  const n = opts.n || 7;
  for (let i = 0; i < n; i++) {
    const ang = -1.1 + (i / (n - 1)) * 2.2 + (r() - 0.5) * 0.3;
    s += fern(r, x + (r() - 0.5) * size * 0.2, y, size * (0.7 + r() * 0.4), ang, { w: 1.5, ...opts, side: ang < 0 ? -1 : 1 });
  }
  return `<g filter="url(#wc)">${s}</g>`;
}

export function grass(r, x0, x1, y, h, colors, { n = 60, lean = 0 } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, r()), hh = h * (0.5 + r() * 0.7), l = lean + (r() - 0.5) * 0.6;
    s += stroke([[x, y + r() * 10], [x + l * hh * 0.4, y - hh * 0.5], [x + l * hh, y - hh]], 4 + r() * 3, 0.6, colors[i % colors.length]);
  }
  return `<g filter="url(#ink)">${s}</g>`;
}

// Wood anemone (from the last photograph in her book)
export function anemone(r, x, y, s = 1, { stem = 70, tilt = 0, petals = 6, open = 1, col = P.anemone, leaves = true } = {}) {
  const hx = x + Math.sin(tilt) * stem * s, hy = y - stem * s;
  let o = stroke([[x, y], [lerp(x, hx, 0.5) + 6 * s, lerp(y, hy, 0.5)], [hx, hy]], 3 * s, 2 * s, P.leaf);
  if (leaves) {
    const ly = y - stem * s * 0.45, lx = lerp(x, hx, 0.45);
    for (let k = 0; k < 3; k++) {
      const a = -1.6 + k * 1.6 + (r() - 0.5) * 0.4;
      for (let j = -1; j <= 1; j++) {
        const aa = a + j * 0.35, L = (16 + r() * 6) * s;
        o += `<path d="M${f(lx)},${f(ly)} Q${f(lx + Math.cos(aa - 0.3) * L * 0.6)},${f(ly + Math.sin(aa - 0.3) * L * 0.6)} ${f(lx + Math.cos(aa) * L)},${f(ly + Math.sin(aa) * L)} Q${f(lx + Math.cos(aa + 0.3) * L * 0.6)},${f(ly + Math.sin(aa + 0.3) * L * 0.6)} ${f(lx)},${f(ly)}Z" fill="${P.fern}"/>`;
      }
    }
  }
  const pr = 13 * s * open, pw = 7 * s;
  let fl = '';
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2 + r() * 0.2;
    fl += `<ellipse cx="${f(hx + Math.cos(a) * pr * 0.55)}" cy="${f(hy + Math.sin(a) * pr * 0.42)}" rx="${f(pr * 0.62)}" ry="${f(pw * 0.8)}" transform="rotate(${f((a * 180) / Math.PI)} ${f(hx + Math.cos(a) * pr * 0.55)} ${f(hy + Math.sin(a) * pr * 0.42)})" fill="${col}" stroke="#cfc6d6" stroke-width="${0.8 * s}"/>`;
  }
  fl += `<circle cx="${f(hx)}" cy="${f(hy)}" r="${f(3.6 * s)}" fill="#d9b44a"/>`;
  for (let i = 0; i < 7; i++) fl += `<circle cx="${f(hx + (r() - 0.5) * 6 * s)}" cy="${f(hy + (r() - 0.5) * 5 * s)}" r="${f(0.9 * s)}" fill="#8a6a1e"/>`;
  return `<g filter="url(#ink)">${o}</g><g>${fl}</g>`;
}
export function anemoneField(r, x0, x1, y0, y1, count, s = 1, opts = {}) {
  let o = '';
  const items = [];
  for (let i = 0; i < count; i++) items.push([lerp(x0, x1, r()), lerp(y0, y1, r())]);
  items.sort((a, b) => a[1] - b[1]);
  for (const [x, y] of items) {
    const sc = s * (0.55 + ((y - y0) / Math.max(1, y1 - y0)) * 0.6);
    o += anemone(r, x, y, sc, { stem: 50 + r() * 40, tilt: (r() - 0.5) * 0.6, ...opts });
  }
  return o;
}

// Mock-orange / "jasmine" blossom cluster (her photograph)
export function jasmine(r, x, y, s = 1, n = 5) {
  let o = '';
  for (let i = 0; i < n; i++) {
    const cx = x + (r() - 0.5) * 50 * s, cy = y + (r() - 0.5) * 34 * s, rr = (8 + r() * 4) * s;
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + r();
      o += `<ellipse cx="${f(cx + Math.cos(a) * rr * 0.6)}" cy="${f(cy + Math.sin(a) * rr * 0.6)}" rx="${f(rr * 0.62)}" ry="${f(rr * 0.5)}" transform="rotate(${f((a * 180) / Math.PI)} ${f(cx + Math.cos(a) * rr * 0.6)} ${f(cy + Math.sin(a) * rr * 0.6)})" fill="${P.anemone}" stroke="#d6d2c2" stroke-width="0.8"/>`;
    }
    o += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(2.2 * s)}" fill="#e0c15c"/>`;
  }
  return o;
}

export function stone(r, x, y, w, h, { col = '#8b8c82', moss = P.mossLight, mossy = 0.5 } = {}) {
  let s = blob(r, x, y - h / 2, w / 2, h / 2, col, '', 10, 0.16);
  s += blob(r, x - w * 0.1, y - h * 0.68, w * 0.32, h * 0.16, '#a6a79c', 'opacity="0.6"', 8, 0.3);
  if (mossy) s += blob(r, x, y - h * 0.9, w * 0.42 * mossy + 10, h * 0.16, moss, 'opacity="0.85"', 9, 0.4);
  s += `<path d="${smooth(blobPts(r, x, y - h / 2, w / 2, h / 2, 10, 0.16), true)}" fill="none" stroke="${P.ink}" stroke-width="2" opacity="0.6"/>`;
  return `<g filter="url(#wc)">${s}</g>`;
}

export function mushrooms(r, x, y, s = 1, n = 3, cap = '#9a5a3a') {
  let o = '';
  for (let i = 0; i < n; i++) {
    const mx = x + (i - n / 2) * 16 * s + r() * 6, h = (16 + r() * 18) * s, cw = (12 + r() * 8) * s;
    o += `<path d="M${f(mx - 3 * s)},${f(y)} Q${f(mx)},${f(y - h * 0.6)} ${f(mx - 1)},${f(y - h)} L${f(mx + 3 * s)},${f(y - h)} Q${f(mx + 4 * s)},${f(y - h * 0.5)} ${f(mx + 3 * s)},${f(y)}Z" fill="#e8e0cc"/>`;
    o += `<path d="M${f(mx - cw)},${f(y - h + 2)} Q${f(mx)},${f(y - h - cw * 1.1)} ${f(mx + cw)},${f(y - h + 2)}Z" fill="${cap}" stroke="${P.ink}" stroke-width="1.2"/>`;
  }
  return `<g filter="url(#ink)">${o}</g>`;
}

export function shafts(r, x, y, ang, n, len, { col = P.light, op = 0.32, spread = 260 } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const ox = x + (r() - 0.5) * spread, w0 = 10 + r() * 30, w1 = w0 * (2.5 + r() * 2), L = len * (0.6 + r() * 0.5);
    const ex = ox + Math.sin(ang) * L, ey = y + Math.cos(ang) * L;
    s += `<path d="M${f(ox - w0)},${f(y)} L${f(ox + w0)},${f(y)} L${f(ex + w1)},${f(ey)} L${f(ex - w1)},${f(ey)}Z" fill="url(#shaftG)" opacity="${f(op * (0.5 + r() * 0.7))}"/>`;
  }
  return `<defs>${lin('shaftG', [[0, col, 0.95], [1, col, 0]])}</defs><g filter="url(#b14)" style="mix-blend-mode:screen">${s}</g>`;
}

export function glow(x, y, rx, ry, col, op = 0.6, id = 'g' + Math.round(x + y)) {
  return `<defs>${rad(id, [[0, col, 1], [1, col, 0]])}</defs><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})" opacity="${op}"/>`;
}

export function log(r, x, y, w, h) {
  let s = `<path d="M${x},${y} C${x + w * 0.3},${y - h * 0.08} ${x + w * 0.7},${y - h * 0.06} ${x + w},${y - h * 0.15} L${x + w},${y + h * 0.75} C${x + w * 0.7},${y + h * 0.9} ${x + w * 0.3},${y + h * 0.9} ${x},${y + h}Z" fill="${P.bark}"/>`;
  for (let i = 0; i < 14; i++) {
    const yy = y + h * (0.15 + r() * 0.7), xx = x + r() * w * 0.9;
    s += stroke([[xx, yy], [xx + 40 + r() * 80, yy + (r() - 0.5) * 6]], 2.5, 0.6, P.night, 'opacity="0.6"');
  }
  s += `<ellipse cx="${x}" cy="${y + h / 2}" rx="${h * 0.22}" ry="${h / 2}" fill="#8c7356"/>`;
  for (let k = 1; k < 5; k++) s += `<ellipse cx="${x}" cy="${y + h / 2}" rx="${(h * 0.22 * k) / 5}" ry="${(h / 2) * k / 5}" fill="none" stroke="#5e4a36" stroke-width="1.5"/>`;
  s += blob(r, x + w * 0.5, y + 4, w * 0.4, h * 0.12, P.mossLight, 'opacity="0.9"', 12, 0.35);
  s += blob(r, x + w * 0.75, y - 2, w * 0.15, h * 0.1, P.fern, 'opacity="0.9"', 9, 0.35);
  return `<g filter="url(#wc)">${s}</g>`;
}

// Hand-lettered label in the book's italic
export const label = (x, y, txt, size = 26, col = P.moss, anchor = 'middle', extra = '') =>
  `<text x="${x}" y="${y}" font-family="EB Garamond" font-style="italic" font-size="${size}" fill="${col}" text-anchor="${anchor}" ${extra}>${txt}</text>`;

// Painterly foliage: hundreds of small leaf-shaped dabs, lit from one side.
export function dabs(r, cx, cy, rx, ry, colors, { n = 160, size = 1, light = [-0.6, -0.8], lightCols = null, op = 1 } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r());
    const x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
    const lit = (Math.cos(a) * light[0] + Math.sin(a) * light[1]) * d; // -1..1
    const pal = lightCols && lit > 0.35 && r() < 0.8 ? lightCols : colors;
    const c = pal[Math.floor(r() * pal.length)];
    const L = (7 + r() * 9) * size, Wd = (3.5 + r() * 4) * size, rot = r() * 180;
    s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${L.toFixed(1)}" ry="${Wd.toFixed(1)}" transform="rotate(${rot.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${c}" opacity="${(op * (0.75 + r() * 0.25)).toFixed(2)}"/>`;
  }
  return s;
}
// Paint a crown of foliage over a set of branch tips
export function crown(r, tips, colors, lightCols, size = 1, density = 1) {
  let s = '';
  for (const [tx, ty] of tips) s += dabs(r, tx, ty, 46 * size, 34 * size, colors, { n: Math.round(55 * density), size, lightCols });
  return `<g filter="url(#ink)">${s}</g>`;
}
// Short horizontal brush strokes to texture a ground area
export function groundStrokes(r, x0, x1, y0, y1, colors, n = 400, size = 1) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const y = lerp(y0, y1, Math.pow(r(), 0.8)), x = lerp(x0, x1, r());
    const k = (y - y0) / Math.max(1, y1 - y0); const L = (10 + r() * 22) * size * (0.5 + k), w = (2 + r() * 3) * size * (0.5 + k);
    s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${L.toFixed(1)}" ry="${w.toFixed(1)}" transform="rotate(${((r() - 0.5) * 14).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})" fill="${colors[Math.floor(r() * colors.length)]}" opacity="${(0.5 + r() * 0.4).toFixed(2)}"/>`;
  }
  return `<g filter="url(#ink)">${s}</g>`;
}
