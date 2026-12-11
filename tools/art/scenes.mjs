import {
  W, H, P, rng, lerp, smooth, blob, blobPts, sky, mist, hill, treeLine, tree, bush, fern, fernClump, grass,
  anemone, anemoneField, spruceLine, washes, dabs, crown, groundStrokes, jasmine, stone, mushrooms, shafts, glow, log, label, grain, stroke, lin, rad,
} from './lib.mjs';

const R = (s) => rng(s);

// ---------------------------------------------------------------- shared pieces
function forestBackdrop(r, { light = P.light, deep = P.night, horizon = 900, shaftX = 600, warm = false } = {}) {
  let s = sky('sk' + horizon, deep, warm ? '#c8b893' : '#8f9a88', warm ? '#5c5b44' : '#3d4a3c');
  s += glow(shaftX, horizon - 120, 420, 520, light, 0.75, 'bg' + horizon);
  s += treeLine(r, horizon, 360, '#4a5646', { count: 22, op: 0.55 });
  s += mist(horizon - 140, 220, P.mist, 0.35);
  s += treeLine(r, horizon + 80, 420, '#2e382d', { count: 18, op: 0.85 });
  return s;
}
function trunks(r, xs, baseY, h, opts = {}) {
  return xs.map((x, i) => tree(r, x, baseY + (i % 2) * 30, h * (0.85 + r() * 0.3), opts.w || 26 + r() * 16, { lean: (r() - 0.5) * 0.25, ...opts })).join('');
}
function floor(r, y, col1 = '#33422c', col2 = '#43573a') {
  return hill(r, y, 18, col1, { n: 6 }) + hill(r, y + 60, 24, col2, { n: 8 });
}

export const SCENES = {
  // -------------------------------------------------------------- I. Beyond the Maps
  beyond: {
    seed: 4,
    layers: {
      bg() {
        const r = R(11);
        let s = sky('skb', '#b9c2bf', '#efe6d0', '#dcdccd');
        s += washes(r, 10, 0, 60, 1200, 600, ['#c9cfc9', '#e2dccb', '#aeb8b4'], 0.45);
        // a faint mapmaker's compass, left in the sky where the map gives up
        s += `<g opacity="0.22" stroke="${P.moss}" fill="none" stroke-width="1.6" filter="url(#ink)">
          <circle cx="980" cy="230" r="92"/><circle cx="980" cy="230" r="70" stroke-dasharray="3 6"/>
          <path d="M980,120 L992,230 L980,340 L968,230Z M870,230 L980,218 L1090,230 L980,242Z" fill="${P.moss}" fill-opacity=".25"/>
          ${label(980, 108, 'N', 26, P.moss)}</g>`;
        s += `<g opacity="0.25">${label(960, 400, 'here the maps end', 30, P.moss, 'middle', 'transform="rotate(-6 960 400)"')}</g>`;
        s += `<path d="M120,1540 C260,1400 330,1300 520,1200 S700,1080 640,980" stroke="${P.moss}" stroke-width="3" stroke-dasharray="2 16" stroke-linecap="round" fill="none" opacity="0.35"/>`;
        s += glow(600, 860, 520, 300, '#f6eed8', 0.8, 'hz');
        s += spruceLine(r, 830, 150, '#aab3a6', { count: 46, op: 0.75 });
        s += mist(790, 120, '#f1ecdf', 0.7);
        s += spruceLine(r, 920, 230, '#82917c', { count: 34, op: 0.9 });
        s += mist(900, 110, '#ece6d6', 0.55);
        s += spruceLine(r, 1030, 330, '#55674d', { count: 24, op: 1 });
        s += mist(1000, 90, '#e8e1cf', 0.25);
        // the forest proper, a gap of light in the middle where the path enters
        s += trunks(r, [-10, 150, 290], 1180, 640, { crown: ['#22331c', '#2c4224', '#1c2a19', '#3b5530'], w: 30, rim: '#8fa46a' });
        s += trunks(r, [900, 1040, 1190], 1180, 680, { crown: ['#22331c', '#2c4224', '#1c2a19', '#3b5530'], w: 30, rim: '#8fa46a' });
        s += shafts(r, 600, 760, 0.12, 6, 600, { op: 0.4, spread: 240 });
        s += hill(r, 1150, 20, '#3e5232', { n: 6 });
        s += groundStrokes(r, -20, 1220, 1150, 1620, ['#2f4428', '#4a6339', '#5f7a45', '#3a5130', '#738a52'], 900);
        s += `<path d="M596,1150 C612,1200 640,1240 610,1290 C570,1350 470,1380 450,1450 C430,1520 470,1580 480,1650 L740,1650 C700,1580 640,1520 660,1460 C690,1390 760,1350 730,1280 C700,1220 640,1200 620,1150Z" fill="#d6cdb0" filter="url(#wcSoft)" opacity="0.8"/>`;
        s += grain(0.55);
        return s;
      },
      cloud() {
        // "Pink Cloud" - the title of her first collection - drifting over the forest
        const r = R(5);
        let s = '';
        for (let i = 0; i < 9; i++) s += blob(r, 300 + (r() - 0.5) * 240, 300 + (r() - 0.5) * 50, 70 + r() * 60, 34 + r() * 26, i % 3 ? '#e7c9c4' : '#d9b6bc', 'opacity="0.8"', 9, 0.3);
        s += blob(r, 300, 330, 190, 30, '#f2e4dc', 'opacity="0.6"', 9, 0.2);
        return `<g filter="url(#wcSoft)">${s}</g>`;
      },
      fg() {
        const r = R(21);
        let s = grass(r, -20, 380, 1610, 150, ['#3c5530', '#2d4426', '#557040'], { n: 70, lean: 0.25 });
        s += grass(r, 820, 1220, 1610, 160, ['#3c5530', '#2d4426', '#557040'], { n: 70, lean: -0.25 });
        s += fernClump(r, 80, 1620, 260, { n: 6 });
        s += fernClump(r, 1130, 1630, 280, { n: 6 });
        s += anemoneField(r, 140, 400, 1480, 1590, 7, 1.3);
        s += anemoneField(r, 820, 1080, 1480, 1590, 6, 1.3);
        return s;
      },
    },
  },

  // -------------------------------------------------------------- frontispiece
  frame: {
    seed: 6,
    layers: {
      bg() {
        const r = R(61);
        let s = `<rect width="${W}" height="${H}" fill="#d9d5ca"/>` + washes(r, 8, 0, 0, W, H, ['#cfcbbf', '#e4e0d4', '#c6c3b6'], 0.5);
        // the painting inside the frame: a dark wood with light breaking through (an homage, not a copy)
        const x0 = 250, y0 = 360, x1 = 950, y1 = 1180;
        s += `<defs><clipPath id="win"><path d="M${x0},${y1} L${x0},${y0 + 140} Q${x0},${y0} 600,${y0 - 40} Q${x1},${y0} ${x1},${y0 + 140} L${x1},${y1}Z"/></clipPath></defs>`;
        let pin = sky('skf', '#121612', '#6d7a62', '#2c3529');
        pin += glow(640, 760, 260, 360, '#efe6c8', 0.85, 'fg1');
        pin += spruceLine(r, 900, 260, '#59664f', { count: 20, op: 0.8 });
        pin += mist(820, 140, '#e7e1cc', 0.4);
        pin += trunks(r, [300, 380, 470, 560, 700, 790, 880, 930], 1080, 560, { crown: ['#151c14', '#1f2a1b', '#2b3a25'], w: 16, rim: '#5f704b' });
        pin += shafts(r, 640, 560, -0.15, 5, 560, { op: 0.45, spread: 200 });
        pin += groundStrokes(r, 240, 960, 1060, 1190, ['#2b3b24', '#45603a', '#6a8550', '#1e2a1a'], 420, 0.8);
        s += `<g clip-path="url(#win)">${pin}</g>`;
        // old gilt frame, like the frames in her book
        const fr = (o, col, w) => `<path d="M${x0 - o},${y1 + o} L${x0 - o},${y0 + 140} Q${x0 - o},${y0 - o} 600,${y0 - 40 - o} Q${x1 + o},${y0 - o} ${x1 + o},${y0 + 140} L${x1 + o},${y1 + o}Z" fill="none" stroke="${col}" stroke-width="${w}"/>`;
        s += `<g filter="url(#wc)">${fr(26, '#8a6a2c', 52)}${fr(14, '#c9a65a', 14)}${fr(34, '#e0c47c', 4)}${fr(4, '#5b4520', 6)}${fr(46, '#6d5422', 6)}</g>`;
        s += `<g filter="url(#ink)" fill="#e6cd8a" opacity="0.8">${Array.from({ length: 28 }, (_, i) => { const t = i / 27; const y = lerp(y1 + 20, y0 + 150, t); return `<circle cx="${x0 - 26}" cy="${y.toFixed(0)}" r="3"/><circle cx="${x1 + 26}" cy="${y.toFixed(0)}" r="3"/>`; }).join('')}</g>`;
        s += `<path d="M560,${y0 - 92} q40,-50 80,0 q-40,26 -80,0Z" fill="#d8b866" stroke="#6d5422" stroke-width="3" filter="url(#wc)"/>`;
        s += grain(0.45);
        return s;
      },
      fg() {
        const r = R(62);
        let s = fernClump(r, 200, 1420, 300, { n: 7 });
        s += fernClump(r, 1010, 1440, 250, { n: 6, color: P.sage });
        s += `<g filter="url(#ink)">${Array.from({ length: 10 }, (_, i) => fern(r, 990 + i * 3, 1180 - i * 60, 70, -0.6 + r() * 0.3, { w: 0.5, color: P.mossLight, dark: P.leaf })).join('')}</g>`;
        s += anemoneField(r, 260, 960, 1260, 1400, 11, 1.25);
        s += `<g filter="url(#ink)">${jasmine(r, 210, 1200, 1.2, 6)}</g>`;
        return s;
      },
    },
  },

  // -------------------------------------------------------------- II. the nymph
  nymph: {
    seed: 8,
    layers: {
      bg() {
        const r = R(81);
        let s = forestRoom(r, { mood: 'day', lightX: 820, horizon: 960 });
        s += trunks(r, [60, 210], 1200, 900, { crown: CROWN.day, w: 40, rim: '#8fa46a' });
        s += trunks(r, [1120], 1200, 920, { crown: CROWN.day, w: 46, rim: '#8fa46a' });
        s += shafts(r, 820, 300, -0.25, 6, 900, { op: 0.45, spread: 260 });
        s += floorDay(r, 1150);
        // a puddle that holds the sky
        s += `<g filter="url(#wcSoft)"><ellipse cx="300" cy="1420" rx="220" ry="52" fill="#3b4a3d"/><ellipse cx="300" cy="1418" rx="196" ry="42" fill="#cdd5cf"/><ellipse cx="270" cy="1412" rx="120" ry="18" fill="#eef0e6"/><ellipse cx="360" cy="1424" rx="60" ry="10" fill="#e9c7c4" opacity=".8"/></g>`;
        s += anemoneField(r, 520, 1150, 1320, 1560, 14, 1.2);
        s += grain(0.5);
        return s;
      },
      fg() {
        const r = R(82);
        let s = fernClump(r, 700, 1330, 380, { n: 9 });
        s += fernClump(r, 990, 1380, 330, { n: 7, color: P.sage, dark: P.leaf });
        s += fernClump(r, 470, 1400, 300, { n: 7 });
        s += fernClump(r, 60, 1640, 320, { n: 6 });
        s += anemoneField(r, 520, 1100, 1480, 1600, 8, 1.5);
        return s;
      },
    },
  },

  hollow: {
    seed: 9,
    layers: {
      bg() {
        const r = R(91);
        let s = forestRoom(r, { mood: 'day', lightX: 1000, horizon: 900 });
        // the great oak
        s += `<g filter="url(#wc)"><path d="M260,1420 C300,1200 330,900 300,600 C280,380 330,120 380,-40 L860,-40 C840,160 880,420 860,640 C840,920 880,1200 960,1420Z" fill="#3a3128"/>`;
        for (let i = 0; i < 40; i++) { const x = 320 + r() * 560, y = r() * 1400; s += stroke([[x, y], [x + (r() - 0.5) * 30, y + 60 + r() * 120]], 4, 1, i % 3 ? '#251f19' : '#5a4c3d'); }
        s += `<path d="M260,1420 C180,1440 80,1480 20,1540 L360,1540 Z M960,1420 C1040,1440 1150,1460 1210,1520 L860,1540Z" fill="#3a3128"/></g>`;
        // the hollow, stuffed with rolled poems
        s += `<g filter="url(#wc)"><path d="${smooth(blobPts(r, 590, 820, 150, 200, 12, 0.12), true)}" fill="#120f0c"/><path d="${smooth(blobPts(r, 590, 820, 170, 222, 12, 0.08), true)}" fill="none" stroke="#6d5c48" stroke-width="16"/></g>`;
        const scroll = (x, y, a, l, rib) => `<g transform="rotate(${a} ${x} ${y})" filter="url(#ink)"><rect x="${x - l / 2}" y="${y - 16}" width="${l}" height="32" rx="14" fill="#e9e1cc" stroke="#8d7d62" stroke-width="2"/><ellipse cx="${x + l / 2}" cy="${y}" rx="8" ry="16" fill="#d3c7aa" stroke="#8d7d62" stroke-width="2"/><path d="M${x - 6},${y - 16} v32" stroke="${rib}" stroke-width="7"/><path d="M${x - 6},${y + 14} l-14,34 m14,-34 l10,36" stroke="${rib}" stroke-width="4"/></g>`;
        s += scroll(560, 880, -12, 170, '#6e5185') + scroll(620, 830, 8, 150, P.moss) + scroll(580, 760, -4, 180, '#b8673f') + scroll(640, 950, 14, 130, '#6e5185') + scroll(540, 700, 20, 120, P.moss);
        // mossy bed in the roots (the cats come later)
        s += floorDay(r, 1380);
        s += `<g filter="url(#wcSoft)">${blob(r, 760, 1450, 260, 60, '#5d7a40')}${blob(r, 760, 1440, 220, 40, '#7a9653', 'opacity=".8"')}</g>`;
        // her lipstick, left on a root
        s += `<g transform="rotate(-70 330 1500)" filter="url(#ink)"><rect x="300" y="1488" width="40" height="24" rx="3" fill="#b9a16a" stroke="${P.ink}" stroke-width="2"/><path d="M340,1491 h18 l10,8 v6 l-10,4 h-18Z" fill="#9b2f3a" stroke="${P.ink}" stroke-width="2"/></g>`;
        s += mushrooms(r, 1060, 1470, 1.4, 3) + mushrooms(r, 170, 1560, 1.1, 2, '#b07a3a');
        s += grain(0.5);
        return s;
      },
      fg() {
        const r = R(92);
        return fernClump(r, 1150, 1650, 360, { n: 7 }) + fernClump(r, 40, 1660, 300, { n: 6, color: P.sage }) + anemoneField(r, 380, 1150, 1520, 1600, 7, 1.4);
      },
    },
  },

  // -------------------------------------------------------------- III. the knight
  road: {
    seed: 12,
    layers: {
      bg() {
        const r = R(121);
        let s = sky('skr', '#8aa0a8', '#f2dcae', '#e7d3a8');
        s += washes(r, 9, 0, 80, W, 700, ['#a9b7b3', '#ead7b0', '#d9c3a0'], 0.4);
        s += glow(830, 820, 300, 220, '#fff1c8', 0.95, 'sun');
        s += `<circle cx="830" cy="800" r="64" fill="#fbecc4" filter="url(#b6)"/>`;
        s += hill(r, 900, 6, '#b8b08a', { n: 10 }) + hill(r, 940, 8, '#a39b72', { n: 9 });
        // an ombú, the lone tree of the plains
        s += tree(r, 250, 960, 300, 26, { crown: ['#4c5a36', '#5f6e40', '#3c4a2c'], rim: '#a7b07a', crownSize: 1.4, depth: 2 });
        s += hill(r, 1000, 14, '#a69863', { n: 8 });
        s += groundStrokes(r, -20, 1220, 980, 1620, ['#b39f66', '#c9b57d', '#8f824f', '#d8c793', '#7b7445'], 900);
        // the long road north
        s += `<path d="M590,955 L610,955 C640,1100 760,1300 980,1650 L360,1650 C470,1320 560,1100 590,955Z" fill="#d9c9a0" filter="url(#wcSoft)" opacity=".85"/>`;
        // signpost
        s += `<g filter="url(#wc)"><rect x="896" y="1010" width="16" height="330" fill="#5a4630"/><path d="M904,1060 h150 l30,26 -30,26 h-150Z" fill="#a88b5e" stroke="${P.ink}" stroke-width="3"/><path d="M904,1140 h-130 l-26,22 26,22 h130Z" fill="#9a7d52" stroke="${P.ink}" stroke-width="3"/></g>`;
        s += label(990, 1097, 'North', 32, '#2b2416') + label(838, 1173, 'South', 28, '#2b2416');
        s += grain(0.5);
        return s;
      },
      fg() {
        const r = R(122);
        // pampas grass plumes
        let s = grass(r, -40, 420, 1620, 360, ['#8f8550', '#b0a46a', '#6f6a3e'], { n: 90, lean: 0.2 });
        s += grass(r, 860, 1240, 1620, 380, ['#8f8550', '#b0a46a', '#6f6a3e'], { n: 90, lean: -0.15 });
        const plume = (x, y, h, a) => `<g transform="rotate(${a} ${x} ${y})"><path d="M${x},${y} q4,${-h * 0.5} 0,${-h}" stroke="#8d8052" stroke-width="4" fill="none"/>${Array.from({ length: 34 }, (_, i) => { const t = i / 33, yy = y - h * (0.72 + t * 0.3), sp = 22 * Math.sin(Math.PI * Math.min(1, t * 1.2)); return `<path d="M${x},${yy.toFixed(0)} q${(sp * (i % 2 ? 1 : -1)).toFixed(0)},-10 ${(sp * 1.4 * (i % 2 ? 1 : -1)).toFixed(0)},-34" stroke="${i % 3 ? '#f1e7cb' : '#d8caa0'}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>`; }).join('')}</g>`;
        s += `<g filter="url(#ink)">${plume(80, 1500, 420, -8)}${plume(170, 1540, 470, -2)}${plume(300, 1560, 380, 8)}${plume(1000, 1520, 430, 6)}${plume(1110, 1560, 480, -4)}</g>`;
        return s;
      },
    },
  },

  edge: {
    seed: 13,
    layers: {
      bg() {
        const r = R(131);
        let s = sky('ske', '#b7c0bc', '#ebe1c9', '#d8d6c6');
        s += washes(r, 8, 0, 60, W, 600, ['#c3cbc6', '#e5dcc8'], 0.4);
        s += spruceLine(r, 880, 200, '#93a08c', { count: 36, op: 0.8 });
        s += mist(840, 120, '#efe9da', 0.6);
        // the forest wall on the right, a dark doorway of light
        s += trunks(r, [700, 800, 930, 1050, 1160], 1200, 980, { crown: CROWN.day, w: 34, rim: '#8fa46a' });
        s += `<path d="M760,1200 C770,1000 860,900 880,860 C900,900 960,1000 980,1200Z" fill="#e9e3c9" filter="url(#b14)" opacity=".6"/>`;
        s += shafts(r, 880, 700, 0.05, 4, 520, { op: 0.4, spread: 120 });
        s += hill(r, 1180, 16, '#55693f', { n: 7 });
        s += groundStrokes(r, -20, 1220, 1170, 1620, ['#4a6339', '#5f7a45', '#738a52', '#8b9e63', '#3a5130'], 900);
        s += `<path d="M860,1190 C880,1260 760,1330 640,1400 S460,1540 420,1650 L700,1650 C720,1520 880,1420 930,1330 S900,1230 900,1190Z" fill="#d6cdb0" filter="url(#wcSoft)" opacity=".75"/>`;
        // the root that says nothing
        s += `<g filter="url(#wc)">${stroke([[600, 1470], [680, 1420], [760, 1440], [830, 1470]], 26, 12, '#4a3a2a')}</g>`;
        // last milestone, with a sword left against it
        s += stone(r, 300, 1330, 170, 260, { col: '#9b9a8e', mossy: 0.8 });
        s += label(300, 1180, 'here', 26, '#3d3e33') + label(300, 1212, 'the maps', 26, '#3d3e33') + label(300, 1244, 'end', 26, '#3d3e33');
        s += `<g transform="rotate(-14 420 1330)" filter="url(#ink)"><rect x="412" y="960" width="16" height="330" fill="#c7cdd0" stroke="${P.ink}" stroke-width="2.5"/><path d="M412,960 L420,930 L428,960Z" fill="#c7cdd0" stroke="${P.ink}" stroke-width="2.5"/><rect x="380" y="1290" width="80" height="16" rx="4" fill="#8a6a2c" stroke="${P.ink}" stroke-width="2.5"/><rect x="413" y="1306" width="14" height="64" fill="#4b3420" stroke="${P.ink}" stroke-width="2.5"/><circle cx="420" cy="1378" r="12" fill="#b48a3c" stroke="${P.ink}" stroke-width="2.5"/></g>`;
        s += grain(0.5);
        return s;
      },
      fg() {
        const r = R(132);
        return fernClump(r, 1150, 1660, 340, { n: 7 }) + fernClump(r, 60, 1650, 280, { n: 6, color: P.sage }) + anemoneField(r, 100, 560, 1470, 1600, 8, 1.4) + grass(r, 480, 1100, 1630, 90, ['#4a6339', '#5f7a45', '#3a5130'], { n: 60 });
      },
    },
  },

  // -------------------------------------------------------------- IV. meeting
  meeting: {
    seed: 15,
    layers: {
      bg() {
        const r = R(151);
        let s = forestRoom(r, { mood: 'day', lightX: 640, horizon: 940 });
        s += trunks(r, [40, 170], 1180, 940, { crown: CROWN.day, w: 38, rim: '#8fa46a' });
        s += trunks(r, [1080, 1190], 1180, 960, { crown: CROWN.day, w: 40, rim: '#8fa46a' });
        s += shafts(r, 640, 260, 0.05, 6, 900, { op: 0.4, spread: 300 });
        s += floorDay(r, 1160);
        s += anemoneField(r, 120, 1150, 1200, 1300, 12, 0.9);
        s += grain(0.5);
        return s;
      },
      log() {
        const r = R(152);
        let s = log(r, 380, 1150, 860, 200);
        // an open book resting on the log
        s += `<g filter="url(#ink)" transform="rotate(-4 830 1160)"><path d="M700,1166 Q765,1140 830,1162 Q895,1140 960,1166 L960,1196 Q895,1172 830,1192 Q765,1172 700,1196Z" fill="#efe8d6" stroke="#6f6247" stroke-width="2.5"/><path d="M830,1162 V1192" stroke="#6f6247" stroke-width="2"/>${Array.from({ length: 4 }, (_, i) => `<path d="M${716},${1166 + i * 6} Q765,${1150 + i * 6} 818,${1166 + i * 6}" stroke="#9c9077" stroke-width="1.2" fill="none"/><path d="M842,${1166 + i * 6} Q895,${1150 + i * 6} 944,${1166 + i * 6}" stroke="#9c9077" stroke-width="1.2" fill="none"/>`).join('')}</g>`;
        s += fernClump(r, 1120, 1360, 240, { n: 6 });
        return s;
      },
      fg() {
        const r = R(153);
        return fernClump(r, 40, 1660, 320, { n: 7 }) + fernClump(r, 1170, 1660, 300, { n: 6, color: P.sage }) + anemoneField(r, 160, 1100, 1450, 1600, 10, 1.4) + grass(r, 200, 1000, 1640, 80, ['#4a6339', '#5f7a45', '#3a5130'], { n: 50 });
      },
    },
  },

  // -------------------------------------------------------------- V. secret garden
  herbarium: {
    seed: 17,
    layers: {
      bg() {
        const r = R(171);
        let s = `<rect width="${W}" height="${H}" fill="#2a3826"/>` + groundStrokes(r, -40, 1240, -20, 1640, ['#2f4428', '#3a5130', '#4a6339', '#22331c', '#5f7a45'], 1600, 1.3);
        s += glow(600, 700, 700, 800, '#f2e7c6', 0.35, 'hgl');
        // the herbarium sheet
        s += `<g transform="rotate(-2.5 600 800)"><rect x="120" y="120" width="960" height="1360" fill="#000" opacity=".35" filter="url(#b14)" transform="translate(14 22)"/><rect x="120" y="120" width="960" height="1360" fill="#e8e1cd" filter="url(#wc)"/>`;
        s += `<rect x="120" y="120" width="960" height="1360" fill="none" stroke="#b9ad8c" stroke-width="3"/><rect x="150" y="150" width="900" height="1300" fill="none" stroke="#c9bd9a" stroke-width="1.5"/>`;
        s += label(600, 230, 'Herbarium', 54, P.moss, 'middle', 'font-weight="600"') + label(600, 278, 'one flower for every poem', 28, '#6b6a50');
        s += `<path d="M380,300 h440" stroke="#b9ad8c" stroke-width="1.5"/>`;
        // specimens in a 3 x 3 grid, each taped down with paper strips
        const cells = [[300, 520], [600, 520], [900, 520], [300, 880], [600, 880], [900, 880], [300, 1240], [600, 1240], [900, 1240]];
        const tape = (x, y, a) => `<rect x="${x - 34}" y="${y - 10}" width="68" height="20" fill="#d8cfb2" opacity=".85" transform="rotate(${a} ${x} ${y})"/>`;
        const sp = [
          () => anemone(r, 300, 650, 2.1, { stem: 90, petals: 6, tilt: 0.1 }),
          () => `<g filter="url(#ink)">${fern(r, 600, 680, 250, 0.05, { curl: 0.5, color: '#6f8a48', dark: '#3c5a2a' })}</g>`,
          () => `<g filter="url(#ink)">${stroke([[900, 680], [905, 560], [900, 400]], 4, 2, '#4f6b32')}${[0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="${910 + (i % 2) * -18}" cy="${430 + i * 34}" rx="11" ry="9" fill="#f4f0e6" stroke="#bdb9a6"/>`).join('')}<path d="M880,680 C820,600 840,470 890,420 C870,520 880,600 900,680Z" fill="#5f7d3b"/></g>`,
          () => `<g filter="url(#ink)">${stroke([[300, 1040], [300, 760]], 4, 2, '#5a4a32')}${[0, 1, 2, 3, 4, 5, 6].map((i) => `<ellipse cx="${300 + (i % 2 ? 30 : -30)}" cy="${790 + i * 34}" rx="34" ry="10" fill="#6f8a48" transform="rotate(${i % 2 ? -28 : 28} ${300 + (i % 2 ? 30 : -30)} ${790 + i * 34})"/>`).join('')}<circle cx="300" cy="760" r="9" fill="#b8673f"/><circle cx="318" cy="770" r="8" fill="#b8673f"/><circle cx="286" cy="772" r="8" fill="#b8673f"/></g>`,
          () => `<g filter="url(#ink)">${stroke([[600, 1040], [606, 900], [600, 780]], 3.5, 2, '#4f6b32')}${jasmine(r, 600, 790, 1.6, 6)}<ellipse cx="560" cy="930" rx="40" ry="16" fill="#5f7d3b" transform="rotate(-30 560 930)"/><ellipse cx="640" cy="960" rx="40" ry="16" fill="#5f7d3b" transform="rotate(30 640 960)"/></g>`,
          () => `<g filter="url(#ink)">${stroke([[900, 1040], [900, 800]], 3, 1.5, '#4f6b32')}${[0, 1, 2, 3, 4].map((i) => `<path d="M900,${800 + i * 4} l${-40 + i * 4},-${30 - i * 3} l${10},${40}Z" fill="#6e5185" opacity=".85" transform="rotate(${i * 72} 900 790)"/>`).join('')}<circle cx="900" cy="790" r="6" fill="#e0c15c"/></g>`,
          () => `<g filter="url(#ink)">${stroke([[300, 1400], [290, 1250], [310, 1120]], 3, 1.5, '#4f6b32')}${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<ellipse cx="${300 + Math.cos(i) * 16}" cy="${1130 + i * 10}" rx="8" ry="5" fill="#d8a7b4"/>`).join('')}<ellipse cx="268" cy="1300" rx="16" ry="44" fill="#5f7d3b" transform="rotate(-20 268 1300)"/></g>`,
          () => `<g filter="url(#ink)">${stroke([[600, 1400], [600, 1150]], 3, 1.5, '#4f6b32')}${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<ellipse cx="${600 + Math.cos(i * 0.7) * 22}" cy="${1140 + Math.sin(i * 0.7) * 22}" rx="12" ry="5" fill="#4f7bb0" transform="rotate(${i * 40} ${600 + Math.cos(i * 0.7) * 22} ${1140 + Math.sin(i * 0.7) * 22})"/>`).join('')}<circle cx="600" cy="1140" r="7" fill="#2d3e66"/></g>`,
          () => `<g filter="url(#wcSoft)">${blob(r, 880, 1220, 90, 40, '#e7c9c4', 'opacity=".9"')}${blob(r, 930, 1210, 70, 34, '#d9b6bc', 'opacity=".9"')}${blob(r, 900, 1240, 110, 26, '#f2e4dc', 'opacity=".8"')}</g>`,
        ];
        sp.forEach((fn, i) => { const [x, y] = cells[i]; s += fn() + tape(x - 40, y + 130, -8) + tape(x + 50, y - 120, 10); s += `<rect x="${x - 95}" y="${y + 160}" width="190" height="40" fill="#f1ebd9" stroke="#b9ad8c" stroke-width="1.5"/>`; });
        s += `</g>`;
        s += grain(0.45);
        return s;
      },
    },
  },

  doorstep: {
    seed: 19,
    layers: {
      bg() {
        const r = R(191);
        let s = forestRoom(r, { mood: 'day', lightX: 300, horizon: 860 });
        // roots of her oak, with a small arched door
        s += `<g filter="url(#wc)"><path d="M380,-40 C420,300 380,700 300,1000 C260,1150 160,1260 40,1320 L1200,1320 C1100,1260 960,1150 930,1000 C880,720 860,300 900,-40Z" fill="#3a3128"/>`;
        for (let i = 0; i < 36; i++) { const x = 380 + r() * 500, y = r() * 1200; s += stroke([[x, y], [x + (r() - 0.5) * 30, y + 60 + r() * 120]], 4, 1, i % 3 ? '#251f19' : '#5a4c3d'); }
        s += `</g><g filter="url(#wc)"><path d="M540,1290 L540,1060 Q640,940 740,1060 L740,1290Z" fill="#6a4a2c" stroke="#251a10" stroke-width="10"/>${[0, 1, 2, 3].map((i) => `<path d="M${570 + i * 46},1080 V1290" stroke="#4c331d" stroke-width="5"/>`).join('')}<circle cx="712" cy="1190" r="9" fill="#b48a3c" stroke="#251a10" stroke-width="3"/></g>`;
        s += `<g filter="url(#ink)"><rect x="560" y="890" width="160" height="70" rx="6" fill="#e9e1cc" stroke="#6b5a40" stroke-width="3"/>${label(640, 920, 'Please knock.', 22, '#3b3324')}${label(640, 948, 'No surprises.', 22, '#3b3324')}<path d="M590,890 l20,-40 M690,890 l-20,-40" stroke="#6b5a40" stroke-width="2"/></g>`;
        s += floorDay(r, 1290);
        // a stump wash-stand, every dish clean and stacked
        s += `<g filter="url(#wc)"><path d="M120,1420 L130,1300 L330,1300 L340,1420Z" fill="#5a4a38"/><ellipse cx="230" cy="1300" rx="102" ry="26" fill="#8c7356"/>${[0, 1, 2, 3].map((i) => `<ellipse cx="230" cy="${1288 - i * 12}" rx="${72 - i * 2}" ry="14" fill="#f1ede2" stroke="#8d8a7c" stroke-width="2"/>`).join('')}<path d="M276,1250 q30,-4 30,26 q0,24 -30,24" fill="none" stroke="#8d8a7c" stroke-width="5"/><path d="M250,1230 h50 v52 q-25,10 -50,0Z" fill="#e7e3d6" stroke="#8d8a7c" stroke-width="2"/></g>`;
        // mushroom shelf with perfume
        s += `<g filter="url(#wc)"><path d="M880,1170 q120,-80 240,0Z" fill="#a0603a" stroke="${P.ink}" stroke-width="3"/><rect x="990" y="1170" width="18" height="140" fill="#e6dcc4"/>
          <rect x="912" y="1104" width="44" height="60" rx="8" fill="#e3b8c4" opacity=".9" stroke="${P.ink}" stroke-width="2"/><rect x="924" y="1090" width="20" height="16" fill="#b48a3c"/>
          <rect x="1030" y="1094" width="40" height="70" rx="5" fill="#c9d4d0" opacity=".9" stroke="${P.ink}" stroke-width="2"/><rect x="1040" y="1080" width="20" height="16" fill="#2b2b2b"/></g>`;
        s += label(934, 1210, 'too sweet', 18, '#3b3324', 'middle', 'transform="rotate(-6 934 1210)"');
        s += mushrooms(r, 820, 1330, 1.2, 3);
        s += grain(0.5);
        return s;
      },
      bear() {
        // a sleeping blue stone bear, after the painting in her book
        const r = R(193);
        let s = `<g filter="url(#wc)"><path d="M760,1520 C760,1420 820,1360 900,1350 C930,1310 980,1300 1020,1330 C1080,1320 1130,1370 1140,1420 C1190,1440 1200,1490 1180,1530Z" fill="${P.bear}"/>
          <path d="M800,1500 C820,1440 880,1410 940,1420" stroke="${P.bearDeep}" stroke-width="10" fill="none"/>
          <circle cx="1040" cy="1328" r="22" fill="${P.bear}" stroke="${P.bearDeep}" stroke-width="4"/>
          <path d="M1112,1420 q16,-8 30,0" stroke="#162236" stroke-width="5" fill="none"/>
          ${blob(r, 940, 1370, 120, 26, '#5f7d3b', 'opacity=".85"', 10, 0.4)}${blob(r, 880, 1360, 40, 14, '#7a9653', 'opacity=".9"', 8, 0.4)}</g>`;
        s += fernClump(r, 720, 1560, 200, { n: 5 });
        return s;
      },
      fg() {
        const r = R(192);
        return fernClump(r, 30, 1660, 300, { n: 6, color: P.sage }) + anemoneField(r, 380, 760, 1440, 1600, 7, 1.4);
      },
    },
  },

  hearth: {
    seed: 21,
    layers: {
      bg() {
        const r = R(211);
        let s = forestRoom(r, { mood: 'night', lightX: 600, horizon: 920 });
        s += trunks(r, [70, 200], 1180, 900, { crown: CROWN.night, w: 38, rim: '#4f5f45' });
        s += trunks(r, [1050, 1180], 1180, 900, { crown: CROWN.night, w: 40, rim: '#4f5f45' });
        s += glow(600, 1300, 620, 420, '#f0b060', 0.55, 'fire');
        s += floorNight(r, 1180);
        s += glow(600, 1330, 420, 160, '#ffcf7a', 0.5, 'fire2');
        // stones ring, logs, tripod and pot
        s += `<g filter="url(#wc)">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => blob(r, 600 + Math.cos((i / 8) * Math.PI * 2) * 130, 1380 + Math.sin((i / 8) * Math.PI * 2) * 36, 30, 18, '#6b6a62')).join('')}
          ${stroke([[500, 1385], [700, 1365]], 26, 22, '#4a3626')}${stroke([[520, 1360], [690, 1395]], 24, 20, '#3e2d20')}
          <path d="M520,1380 L600,1080 L680,1380 M600,1080 L560,1390" stroke="#2a2018" stroke-width="10" fill="none"/>
          <path d="M600,1080 v80" stroke="#1a1a1a" stroke-width="3"/>
          <path d="M540,1170 h120 q0,90 -60,90 q-60,0 -60,-90Z" fill="#2c2c2c" stroke="#111" stroke-width="4"/><ellipse cx="600" cy="1170" rx="60" ry="12" fill="#5c4a30"/></g>`;
        // her bowl of buckwheat
        s += `<g filter="url(#wc)"><path d="M860,1420 q70,60 140,0Z" fill="#c9b79a" stroke="${P.ink}" stroke-width="3"/><ellipse cx="930" cy="1420" rx="70" ry="14" fill="#7a5a36"/>${Array.from({ length: 30 }, () => `<circle cx="${(880 + r() * 100).toFixed(0)}" cy="${(1414 + r() * 10).toFixed(0)}" r="2.4" fill="#4a3420"/>`).join('')}</g>`;
        s += grain(0.5);
        return s;
      },
      fg() {
        const r = R(212);
        return fernClump(r, 1020, 1350, 360, { n: 8, color: '#3f5530', dark: '#26341f' }) + fernClump(r, 1180, 1440, 300, { n: 6, color: '#3a4e2c', dark: '#22301c' }) + fernClump(r, 40, 1660, 300, { n: 6, color: '#3f5530', dark: '#26341f' });
      },
    },
  },

  // -------------------------------------------------------------- VI. wings
  wings: {
    seed: 23,
    layers: {
      bg() {
        const r = R(231);
        let s = forestRoom(r, { mood: 'dusk', lightX: 620, horizon: 900 });
        s += trunks(r, [40, 170, 290], 1200, 980, { crown: CROWN.dusk, w: 34, rim: '#b9a56a' });
        s += trunks(r, [920, 1050, 1180], 1200, 980, { crown: CROWN.dusk, w: 36, rim: '#b9a56a' });
        s += shafts(r, 620, 120, 0.02, 9, 1200, { op: 0.42, spread: 360, col: '#fff0c8' });
        s += floorDusk(r, 1180);
        s += glow(620, 1280, 460, 160, '#fff1cc', 0.6, 'pool');
        s += anemoneField(r, 140, 1080, 1220, 1420, 26, 1.0);
        s += grain(0.5);
        return s;
      },
      fg() {
        const r = R(232);
        return fernClump(r, 700, 1350, 380, { n: 9, color: '#6c7a3e', dark: '#3b4626' }) + fernClump(r, 420, 1400, 320, { n: 7, color: '#7d8a48', dark: '#3b4626' }) + fernClump(r, 990, 1430, 330, { n: 7, color: '#6c7a3e', dark: '#3b4626' }) + anemoneField(r, 160, 1100, 1470, 1600, 10, 1.5);
      },
    },
  },

  stems: {
    seed: 24,
    layers: {
      bg() {
        const r = R(241);
        let s = sky('skst', '#2b3625', '#7b8758', '#4e5d3a');
        for (let i = 0; i < 26; i++) s += `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * H * 0.8).toFixed(0)}" r="${(30 + r() * 90).toFixed(0)}" fill="${['#c9c58e', '#e8dfb0', '#9aa66a', '#f1e8c4'][i % 4]}" opacity="${(0.12 + r() * 0.25).toFixed(2)}" filter="url(#b14)"/>`;
        s += washes(r, 8, 0, 900, W, 1600, ['#33442a', '#2a3822', '#46583a'], 0.6, 1.4);
        // tall stems for butterflies to rest on
        s += `<g filter="url(#ink)">`;
        s += stroke([[230, 1640], [250, 1200], [220, 820]], 7, 3, '#3c5a2a') + anemone(r, 220, 820, 2.4, { stem: 1, leaves: false });
        s += fern(r, 520, 1650, 1000, 0.1, { curl: 0.6, color: '#6f8a48', dark: '#3c5a2a', w: 1.6 });
        s += stroke([[820, 1650], [830, 1100], [880, 640]], 6, 2.5, '#4f6b32') + jasmine(r, 880, 640, 2.2, 5);
        s += stroke([[1030, 1650], [1010, 1250], [1060, 980]], 6, 2.5, '#4f6b32') + anemone(r, 1060, 980, 2.0, { stem: 1, leaves: false, tilt: 0.2 });
        s += `</g>`;
        s += grass(r, -20, 1220, 1650, 260, ['#3a5130', '#4a6339', '#2c3f25'], { n: 90 });
        s += grain(0.45);
        return s;
      },
    },
  },

  // -------------------------------------------------------------- VII. the impossible gift
  snow: {
    seed: 26,
    layers: {
      bg() {
        const r = R(261);
        let s = forestRoom(r, { mood: 'winter', lightX: 760, horizon: 960 });
        for (const [x, h] of [[60, 820], [200, 700], [1010, 760], [1150, 880]]) s += spruce(r, x, 1240, h, { col: '#2c3a33', snow: true });
        s += floorWinter(r, 1200);
        // a sundial in the snow, a small crown carved at noon
        s += stone(r, 600, 1460, 170, 220, { col: '#a7a69c', mossy: 0 });
        s += `<g filter="url(#wc)"><ellipse cx="600" cy="1246" rx="150" ry="42" fill="#c9c7ba" stroke="#5f5d54" stroke-width="4"/><ellipse cx="600" cy="1240" rx="150" ry="30" fill="#f4f4f2" opacity=".75"/></g>`;
        s += `<g filter="url(#ink)" stroke="#4a4840" stroke-width="3" fill="none">${Array.from({ length: 12 }, (_, i) => { const a = Math.PI + (i / 11) * Math.PI; return `<path d="M${(600 + Math.cos(a) * 110).toFixed(0)},${(1246 + Math.sin(a) * 30).toFixed(0)} L${(600 + Math.cos(a) * 128).toFixed(0)},${(1246 + Math.sin(a) * 35).toFixed(0)}"/>`; }).join('')}<path d="M600,1246 L600,1150 L640,1246Z" fill="#6a6658"/><path d="M584,1206 l6,-10 l6,8 l6,-10 l6,8 l6,-10 l6,10 v8 h-36Z" fill="#b48a3c" stroke="#5b4520" stroke-width="2"/></g>`;
        s += grain(0.4);
        return s;
      },
    },
  },

  gifts: {
    seed: 27,
    layers: {
      bg() {
        const r = R(271);
        let s = forestRoom(r, { mood: 'winter', lightX: 600, horizon: 980, dim: true });
        for (const [x, h] of [[30, 860], [170, 760], [1040, 820], [1180, 900]]) s += spruce(r, x, 1260, h, { col: '#26332d', snow: true });
        s += floorWinter(r, 1220);
        s += stone(r, 600, 1450, 330, 170, { col: '#8e8d84', mossy: 0.4, moss: '#6f7d5a' });
        s += `<g filter="url(#wcSoft)">${blob(r, 600, 1286, 150, 22, '#f4f4f2', 'opacity=".85"')}</g>`;
        s += grain(0.4);
        return s;
      },
    },
  },

  // -------------------------------------------------------------- IX. the birthday
  birthday: {
    seed: 29,
    layers: {
      bg() {
        const r = R(291);
        let s = forestRoom(r, { mood: 'winter', lightX: 600, horizon: 940, morning: true });
        for (const [x, h] of [[40, 960], [200, 860], [1000, 880], [1160, 980]]) s += spruce(r, x, 1240, h, { col: '#2b3a32', snow: true });
        s += shafts(r, 600, 100, 0, 8, 1200, { op: 0.4, spread: 420, col: '#fff6e4' });
        s += floorWinter(r, 1200);
        // a ring of anemones blooming in the snow
        for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; s += anemone(r, 600 + Math.cos(a) * 360, 1410 + Math.sin(a) * 90, 0.9 + (Math.sin(a) + 1) * 0.35, { stem: 40 + r() * 20, leaves: i % 2 === 0 }); }
        // garlands of white flowers between the trees
        const garland = (x0, y0, x1, y1, sag) => {
          let g = `<path d="M${x0},${y0} Q${(x0 + x1) / 2},${(y0 + y1) / 2 + sag} ${x1},${y1}" stroke="#3f5a2a" stroke-width="6" fill="none" filter="url(#ink)"/>`;
          for (let i = 0; i <= 16; i++) { const t = i / 16, x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * (x0 + x1) / 2 + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * ((y0 + y1) / 2 + sag) + t * t * y1; g += `<g filter="url(#ink)">${jasmine(r, x, y, 0.8, 2)}</g>` + `<ellipse cx="${x.toFixed(0)}" cy="${(y + 10).toFixed(0)}" rx="12" ry="5" fill="#5f7d3b" transform="rotate(${(r() * 60 - 30).toFixed(0)} ${x.toFixed(0)} ${(y + 10).toFixed(0)})"/>`; }
          return g;
        };
        s += garland(180, 520, 1020, 540, 220) + garland(60, 760, 560, 700, 120) + garland(640, 700, 1150, 780, 120);
        s += grain(0.4);
        return s;
      },
      fg() {
        const r = R(292);
        return `<g filter="url(#wcSoft)">${blob(r, 120, 1620, 300, 90, '#f4f5f2')}${blob(r, 1100, 1630, 300, 90, '#eef0ec')}</g>` + anemoneField(r, 60, 360, 1500, 1590, 6, 1.5) + anemoneField(r, 860, 1160, 1500, 1590, 6, 1.5);
      },
    },
  },

  // -------------------------------------------------------------- X. the wish
  letter: {
    seed: 31,
    layers: {
      bg() {
        const r = R(311);
        let s = forestRoom(r, { mood: 'dusk', lightX: 860, horizon: 820 });
        s += trunks(r, [60, 220, 1100], 1000, 820, { crown: CROWN.dusk, w: 30, rim: '#b9a56a' });
        s += floorDusk(r, 990);
        s += stone(r, 600, 1500, 820, 420, { col: '#7d806f', mossy: 1.2, moss: '#6b7d45' });
        s += `<g filter="url(#wcSoft)">${blob(r, 600, 1110, 360, 50, '#7f9150', 'opacity=".9"', 12, 0.3)}</g>`;
        s += anemone(r, 870, 1150, 1.8, { stem: 80 }) + anemone(r, 930, 1170, 1.4, { stem: 60 });
        s += grain(0.45);
        return s;
      },
    },
  },

  kneel: {
    seed: 33,
    layers: {
      bg() {
        const r = R(331);
        let s = forestRoom(r, { mood: 'dusk', lightX: 760, horizon: 920 });
        s += trunks(r, [40, 180], 1200, 960, { crown: CROWN.dusk, w: 36, rim: '#b9a56a' });
        s += trunks(r, [1160], 1200, 980, { crown: CROWN.dusk, w: 40, rim: '#b9a56a' });
        s += shafts(r, 760, 200, -0.12, 7, 1000, { op: 0.4, spread: 300, col: '#fff0c8' });
        s += floorDusk(r, 1180);
        s += anemoneField(r, 120, 1150, 1220, 1420, 20, 1.0);
        s += grain(0.5);
        return s;
      },
      fg() {
        const r = R(332);
        return fernClump(r, 880, 1330, 380, { n: 9, color: '#6c7a3e', dark: '#3b4626' }) + fernClump(r, 1120, 1380, 320, { n: 7, color: '#7d8a48', dark: '#3b4626' }) + fernClump(r, 40, 1660, 300, { n: 6, color: '#6c7a3e', dark: '#3b4626' }) + anemoneField(r, 200, 1000, 1480, 1600, 9, 1.5);
      },
    },
  },

  // -------------------------------------------------------------- the knight's desk (top-down)
  desk: {
    seed: 35, w: 1800, h: 1800,
    quality: { bg: 82 },
    layers: {
      bg() {
        const r = R(351);
        const DW = 1800, DH = 1800;
        let s = `<rect width="${DW}" height="${DH}" fill="#3a2a1d"/>`;
        // walnut planks with grain
        for (let k = 0; k < 7; k++) {
          const y = k * 270 - 60, c = ['#3e2d1f', '#45321f', '#392a1c', '#4a3623'][k % 4];
          s += `<rect x="-20" y="${y}" width="${DW + 40}" height="268" fill="${c}"/>`;
          let g = '';
          for (let i = 0; i < 26; i++) {
            const yy = y + 10 + r() * 250, pts = []; let ph = r() * 6;
            for (let x = -40; x <= DW + 40; x += 120) pts.push([x, yy + Math.sin(x / 260 + ph) * (4 + r() * 6)]);
            g += `<path d="${smooth(pts)}" stroke="${r() < 0.5 ? '#2a1d13' : '#5b4430'}" stroke-width="${(1 + r() * 2.5).toFixed(1)}" fill="none" opacity="${(0.35 + r() * 0.4).toFixed(2)}"/>`;
          }
          if (r() < 0.8) { const kx = 200 + r() * 1400, ky = y + 60 + r() * 150; g += `<ellipse cx="${kx}" cy="${ky}" rx="22" ry="11" fill="#2a1d13" opacity=".6"/><ellipse cx="${kx}" cy="${ky}" rx="44" ry="20" fill="none" stroke="#2a1d13" stroke-width="2" opacity=".4"/>`; }
          s += `<g filter="url(#ink)">${g}</g><path d="M-20,${y + 268} H${DW + 20}" stroke="#1f160e" stroke-width="5"/>`;
        }
        s += `<rect width="${DW}" height="${DH}" filter="url(#mottle)" opacity=".5" style="mix-blend-mode:multiply"/>`;
        // candle, top-down: brass dish, wax, drips
        const cx = 1420, cy = 430;
        s += `<g filter="url(#wc)"><circle cx="${cx}" cy="${cy}" r="120" fill="#6d5422"/><circle cx="${cx}" cy="${cy}" r="106" fill="#b48a3c"/><circle cx="${cx}" cy="${cy}" r="88" fill="#8a6a2c"/>
          <path d="M${cx + 100},${cy + 20} q60,10 70,50 q-30,20 -70,-10Z" fill="#b48a3c" stroke="#6d5422" stroke-width="4"/>
          <circle cx="${cx}" cy="${cy}" r="46" fill="#efe6cf"/><circle cx="${cx}" cy="${cy}" r="30" fill="#f8f1dd"/>
          <path d="M${cx + 30},${cy + 30} q16,20 4,44" stroke="#efe6cf" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="4" fill="#2a1d13"/></g>`;
        // inkwell + quill
        s += `<g filter="url(#wc)"><rect x="380" y="440" width="150" height="150" rx="26" fill="#3b4a55" opacity=".9" stroke="#1d2328" stroke-width="5"/><circle cx="455" cy="515" r="44" fill="#101418"/><circle cx="440" cy="500" r="12" fill="#5b6c78" opacity=".7"/></g>`;
        s += `<g filter="url(#ink)" transform="rotate(28 640 620)"><path d="M520,620 C600,560 760,560 860,600 C760,640 600,660 520,620Z" fill="#ece6da" stroke="#8a8270" stroke-width="2"/>${Array.from({ length: 16 }, (_, i) => `<path d="M${560 + i * 18},${612 - (i % 2) * 2} l${8},-${22 - Math.abs(i - 8) * 1.6}" stroke="#bdb5a2" stroke-width="1.5"/>`).join('')}<path d="M520,620 L860,600" stroke="#8a8270" stroke-width="3"/><path d="M500,622 l22,-2" stroke="#1d1d1d" stroke-width="4"/></g>`;
        // a cup of white anemones
        const ux = 1420, uy = 1360;
        s += `<g filter="url(#wc)"><circle cx="${ux}" cy="${uy}" r="112" fill="#d9d2c0"/><circle cx="${ux}" cy="${uy}" r="96" fill="#efe9da"/><circle cx="${ux}" cy="${uy}" r="100" fill="none" stroke="${P.moss}" stroke-width="7"/><circle cx="${ux}" cy="${uy}" r="80" fill="#2a3a35"/>
          <path d="M${ux + 108},${uy - 30} q60,0 60,40 q0,40 -60,40" fill="none" stroke="#d9d2c0" stroke-width="18"/></g>`;
        for (const [dx, dy, sc] of [[-40, -30, 2], [36, -46, 1.8], [10, 30, 2.2], [-70, 40, 1.6], [70, 30, 1.7], [-10, -80, 1.5], [96, -90, 1.4]]) s += anemone(r, ux + dx, uy + dy + 14, sc, { stem: 1, leaves: false });
        s += `<g filter="url(#ink)">${fern(r, ux - 60, uy + 40, 180, -2.2, { w: 0.7 })}${fern(r, ux + 40, uy + 40, 160, 2.4, { w: 0.7, side: -1 })}</g>`;
        // blank sheets where the drawings lie (drawings are placed live, so they match the book)
        const sheet = (x, y, w, h, a) => `<g transform="rotate(${a} ${x + w / 2} ${y + h / 2})"><rect x="${x + 10}" y="${y + 14}" width="${w}" height="${h}" fill="#000" opacity=".35" filter="url(#b6)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e9e3d2"/></g>`;
        for (const sh of DESK_SHEETS) s += sheet(...sh);
        // pencil, ruler, twine
        s += `<g filter="url(#ink)" transform="rotate(-18 520 1420)"><rect x="380" y="1410" width="300" height="18" fill="#2e4a2c" stroke="#111" stroke-width="2"/><path d="M680,1410 l34,9 l-34,9Z" fill="#e0c79c" stroke="#111" stroke-width="2"/><path d="M704,1416 l10,3 l-10,3Z" fill="#222"/></g>`;
        s += `<g filter="url(#ink)" transform="rotate(8 1100 1620)"><rect x="880" y="1600" width="460" height="44" fill="#c8a56a" stroke="#5b4520" stroke-width="3"/>${Array.from({ length: 30 }, (_, i) => `<path d="M${896 + i * 15},1600 v${i % 5 ? 10 : 20}" stroke="#5b4520" stroke-width="2"/>`).join('')}</g>`;
        s += `<g filter="url(#wc)"><circle cx="230" cy="1600" r="62" fill="#b9a27a"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${180 + i * 6},${1560 + i * 4} q50,${20 - i * 4} 100,0" stroke="#8a7350" stroke-width="3" fill="none"/>`).join('')}<path d="M290,1610 C380,1640 420,1700 540,1700" stroke="#b9a27a" stroke-width="5" fill="none"/></g>`;
        // a small blue bear, after the painting in her book
        s += `<g filter="url(#wc)"><ellipse cx="300" cy="880" rx="84" ry="56" fill="${P.bear}"/><circle cx="372" cy="850" r="34" fill="${P.bear}"/><circle cx="364" cy="822" r="11" fill="${P.bearDeep}"/><circle cx="390" cy="828" r="10" fill="${P.bearDeep}"/><ellipse cx="300" cy="866" rx="48" ry="22" fill="#4c6a96" opacity=".6"/><circle cx="398" cy="860" r="5" fill="#101a2c"/></g>`;
        // warm candle-light and soft edges
        s += `<defs>${rad('dv', [[0.45, '#000', 0], [1, '#000', 0.55]])}</defs><rect width="${DW}" height="${DH}" fill="url(#dv)"/>`;
        s += grain(0.4, DW, DH);
        return s;
      },
    },
  },
};

// ---------------------------------------------------------------- helpers used above
const CROWN = {
  day: ['#22331c', '#2c4224', '#1c2a19', '#3b5530'],
  dusk: ['#2c2a1a', '#3d3a22', '#24231a', '#4f4a2a'],
  night: ['#141c16', '#1b261c', '#10160f', '#233023'],
};
// Sheets of paper on the desk: [x, y, w, h, angle] in desk-world units.
export const DESK_SHEETS = [
  [150, 1010, 330, 430, -9], [1000, 120, 300, 390, 7], [1180, 700, 330, 430, 5],
  [80, 120, 260, 340, -4], [560, 1340, 300, 380, 4], [1240, 1050, 210, 280, -6],
  [30, 520, 250, 320, 8], [1520, 760, 240, 320, -10],
];
const MOOD = {
  day: { top: '#25332a', mid: '#617357', hz: '#e4dfc6', light: '#f6eed6', far: ['#9aa694', '#71806a', '#46573f'], mist: '#e9e4d2' },
  dusk: { top: '#2a2720', mid: '#77694c', hz: '#ecd6a2', light: '#ffe8b4', far: ['#ab9c78', '#7c7158', '#4c4a3a'], mist: '#efdfba' },
  night: { top: '#0d1210', mid: '#1c2620', hz: '#33433a', light: '#8aa18e', far: ['#2b3731', '#212b26', '#18201c'], mist: '#3c4a43' },
  winter: { top: '#4f5566', mid: '#9b9eac', hz: '#ece7ea', light: '#fff7ec', far: ['#bfc2ca', '#959aa4', '#677078'], mist: '#f1eef0' },
};
function forestRoom(r, { mood = 'day', lightX = 600, horizon = 900, dim = false, morning = false }) {
  const m = { ...MOOD[mood] };
  if (morning) { m.top = '#7a8496'; m.mid = '#c8c6c9'; m.hz = '#fbf3e6'; }
  let s = sky('sk' + mood + horizon, m.top, m.hz, m.mid);
  s += washes(r, 8, 0, 0, W, horizon, [m.mid, m.top, m.hz], 0.35);
  s += glow(lightX, horizon - 180, 460, 560, m.light, dim ? 0.4 : 0.75, 'fr' + mood + horizon);
  s += spruceLine(r, horizon - 30, 200, m.far[0], { count: 40, op: 0.75 });
  s += mist(horizon - 120, 160, m.mist, 0.5);
  s += spruceLine(r, horizon + 40, 300, m.far[1], { count: 30, op: 0.85 });
  s += mist(horizon - 20, 120, m.mist, 0.35);
  s += spruceLine(r, horizon + 130, 420, m.far[2], { count: 22, op: 0.95 });
  return s;
}
function floorDay(r, y) {
  return hill(r, y, 16, '#3a5130', { n: 6 }) + groundStrokes(r, -20, 1220, y - 10, 1620, ['#2f4428', '#4a6339', '#5f7a45', '#3a5130', '#738a52'], 950);
}
function floorDusk(r, y) {
  return hill(r, y, 16, '#4a4a2a', { n: 6 }) + groundStrokes(r, -20, 1220, y - 10, 1620, ['#3e3f25', '#5b5a32', '#76733f', '#4a4a2c', '#8f8a4e'], 950);
}
function floorNight(r, y) {
  return hill(r, y, 16, '#18221a', { n: 6 }) + groundStrokes(r, -20, 1220, y - 10, 1620, ['#141c16', '#1f2b20', '#2a3a2a', '#1a241b', '#33442f'], 900);
}
function floorWinter(r, y) {
  return hill(r, y, 16, '#dfe3e3', { n: 6 }) + groundStrokes(r, -20, 1220, y - 10, 1620, ['#e8eaea', '#d3d8da', '#f6f6f3', '#c2c8cc', '#ffffff', '#b8bfc6'], 800);
}
function spruce(r, x, baseY, h, { col = '#2b3a32', snow = false } = {}) {
  const tiers = 11; let s = '', sn = '';
  s += `<rect x="${x - 7}" y="${baseY - h * 0.2}" width="14" height="${h * 0.22}" fill="#2a221b"/>`;
  for (let k = 0; k < tiers; k++) {
    const t = k / (tiers - 1), y = baseY - h + h * t * 0.92, w = 18 + t * h * 0.26;
    const pts = [[x, y - h * 0.05]];
    for (let i = 0; i <= 6; i++) { const u = i / 6; pts.push([x + w * u, y + h * 0.07 * u + (i % 2 ? -h * 0.012 : h * 0.01)]); }
    for (let i = 6; i >= 0; i--) { const u = i / 6; pts.push([x - w * u, y + h * 0.07 * u + (i % 2 ? -h * 0.012 : h * 0.01)]); }
    s += `<path d="M${pts.map((p) => p.map((v) => v.toFixed(0)).join(',')).join('L')}Z" fill="${col}"/>`;
    if (snow) sn += `<path d="M${(x - w * 0.8).toFixed(0)},${(y + h * 0.05).toFixed(0)} Q${x},${(y - h * 0.035).toFixed(0)} ${(x + w * 0.8).toFixed(0)},${(y + h * 0.05).toFixed(0)} Q${x},${(y + h * 0.015).toFixed(0)} ${(x - w * 0.8).toFixed(0)},${(y + h * 0.05).toFixed(0)}Z" fill="#f2f3f1" opacity=".92"/>`;
  }
  return `<g filter="url(#wc)">${s}${sn}</g>`;
}
