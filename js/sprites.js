/* Living sprites: small SVG characters and particles that move at runtime.
   Everything here is drawn in the same ink-and-wash language as the painted
   scenes, so that what moves and what stays still belong to one picture. */
(function () {
  const INK = '#1d261b';
  const rnd = (a, b) => a + Math.random() * (b - a);
  const r1 = (n) => Math.round(n * 10) / 10;

  // ------------------------------------------------------------ the butterfly
  // Ivory wings veined in her moss green, charcoal tips with three white dots,
  // and a violet eye on each hind wing: the same pattern on every page.
  function butterflySVG(variant = 'hero') {
    const pal = {
      hero: { wing: '#f4f0e4', vein: '#274e13', tip: '#232a22', eye: '#6e5185', ring: '#b48a3c' },
      sulphur: { wing: '#efe3a8', vein: '#6b5a22', tip: '#6b5a22', eye: '#c9803f', ring: '#efe3a8' },
      blue: { wing: '#a9bfdc', vein: '#2d3e66', tip: '#2d3e66', eye: '#f4f0e4', ring: '#2d3e66' },
      copper: { wing: '#e3a978', vein: '#6e3a1e', tip: '#3a2414', eye: '#f4f0e4', ring: '#3a2414' },
      pale: { wing: '#ede7f1', vein: '#7a6a8a', tip: '#7a6a8a', eye: '#b9a6c9', ring: '#ede7f1' },
    }[variant];
    const half = `
      <path d="M61 47Q90 36 104 48Q113 58 101 69Q99 79 91 78L88 88L83 80Q72 82 61 57Z"
        fill="${pal.vein}" stroke="${INK}" stroke-width="1.4"/>
      <path d="M62 52Q90 37 102 51Q107 62 97 66Q94 77 82 74Q69 70 62 52" fill="${pal.wing}"/>
      <path d="M62 52Q87 53 102 57M64 53Q78 59 83 74" fill="none" stroke="${pal.vein}"/>
      <circle cx="90" cy="63" r="8" fill="${pal.ring}"/>
      <circle cx="90" cy="63" r="6" fill="${pal.eye}"/>
      <circle cx="88" cy="61" r="2" fill="#fff9df"/>
      <path d="M60 49C70 26 100 3 114 9C126 17 109 46 96 49Q81 55 60 54Z" fill="${pal.tip}" stroke="${INK}" stroke-width="1.5"/>
      <path d="M62 50Q77 22 100 16Q93 26 110 30Q101 51 62 52" fill="${pal.wing}"/>
      <path d="M62 51Q73 35 99 24L87 40Z" fill="${pal.ring}" opacity=".38"/>
      <path d="M62 51Q80 33 99 24M63 51L108 29M63 52Q87 48 105 38M84 35L87 22M89 39L98 45"
        stroke="${pal.vein}" stroke-width="1.2" fill="none"/>
      <g fill="${pal.wing}">
        <circle cx="105" cy="16" r="3"/><circle cx="112" cy="21" r="2.2"/><circle cx="106" cy="25" r="1.6"/>
        <path d="M95 71l3-3 1 3-3 3ZM79 76l2-2 2 2-2 2Z"/>
      </g>`;
    return `<svg viewBox="0 0 120 96" class="bfly-svg" aria-hidden="true">
      <g class="wing wing-l"><g transform="translate(120 0) scale(-1 1)">${half}</g></g>
      <g class="wing wing-r">${half}</g>
      <ellipse cx="60" cy="54" rx="3.2" ry="15" fill="#2b2a24"/>
      <circle cx="60" cy="38" r="3.6" fill="#2b2a24"/>
      <path d="M59,36 C55,26 50,22 46,20 M61,36 C65,26 70,22 74,20" stroke="#2b2a24" stroke-width="1.2" fill="none"/>
    </svg>`;
  }

  function butterfly({ variant = 'hero', size = 70, x = 0, y = 0, rest = false, label } = {}) {
    const el = document.createElement('div');
    el.className = 'bfly' + (variant === 'hero' ? ' bfly-hero' : '');
    el.style.cssText = `width:${size}px;height:${size * 0.8}px;left:${x}px;top:${y}px`;
    el.innerHTML = butterflySVG(variant);
    if (label) el.dataset.label = label;
    el._rest = rest;
    return el;
  }

  // Flapping + wandering. Returns a gsap timeline (paused until the page is live).
  function animateButterfly(el, { area = null, rest = false, speed = 1, tilt = 0 } = {}) {
    const wings = el.querySelectorAll('.wing');
    const svg = el.querySelector('svg');
    const tl = gsap.timeline({ paused: true });
    const flap = gsap.timeline({ repeat: -1, yoyo: true });
    flap.to(wings, { scaleX: rest ? 0.56 : 0.18, duration: rest ? 0.9 : rnd(0.11, 0.16) / speed, ease: 'sine.inOut', transformOrigin: '50% 50%', svgOrigin: '60 50' });
    if (rest) flap.repeatDelay(rnd(1.5, 3.5));
    tl.add(flap, 0);
    gsap.set(svg, { rotation: tilt });
    if (area && !rest) {
      // Bank through a closed figure eight. Start at the painted position,
      // then join the orbit without touching layout on every frame.
      const [ax, ay, aw, ah] = area;
      const cx = ax + aw * rnd(.4, .6) - parseFloat(el.style.left);
      const cy = ay + ah * rnd(.4, .6) - parseFloat(el.style.top);
      const direction = Math.random() < 0.5 ? 1 : -1;
      const period = rnd(9, 14) / speed;
      const wander = gsap.timeline();
      wander.to(el, { x: cx, y: cy, duration: 2 / speed, ease: 'sine.inOut' });
      // One sine cycle horizontally and two vertically, with softer turns.
      const orbit = gsap.timeline({ repeat: -1 });
      for (const [axis, radius, cycles] of [['x', direction * aw * .39, 1], ['y', -ah * .4, 2]]) {
        const center = axis === 'x' ? cx : cy;
        const duration = period / (4 * cycles);
        for (let j = 0; j < 4 * cycles; j++) {
          orbit.to(el, { [axis]: center + radius * [1, 0, -1, 0][j % 4],
            duration, ease: j % 2 ? 'sine.in' : 'sine.out' }, j * duration);
        }
      }
      const bank = direction * 28;
      orbit.fromTo(svg, { rotation: tilt + bank }, { rotation: tilt - bank,
        duration: period / 2, repeat: 1, yoyo: true, ease: 'sine.inOut', immediateRender: false }, 0);
      wander.to(svg, { rotation: tilt + bank, duration: 1 / speed }, '<');
      wander.add(orbit);
      tl.add(wander, 0);
      const bob = gsap.to(svg, { y: -14, duration: rnd(0.5, 0.8), repeat: -1, yoyo: true, ease: 'sine.inOut' });
      tl.add(bob, 0);
    }
    return tl;
  }

  // ------------------------------------------------------------ the knight
  // A paper-doll rig drawn in profile, facing right. Never a face: the visor
  // slit is only shadow, from every angle, on every page.
  const STEEL = '#9aa1a6', STEEL_FAR = '#6f777c', STEEL_HI = '#dfe3e3', CLOAK = '#34507a', CLOAK_IN = '#24385a';
  const POSES = {
    stand: { lean: 0, hN: 4, kN: 0, hF: -5, kF: 0, sN: 8, eN: 18, sF: -10, eF: 14, head: 0, hip: [0, 0] },
    walk: { lean: 4, hN: 24, kN: 10, hF: -20, kF: 28, sN: -18, eN: 22, sF: 22, eF: 30, head: 2, hip: [0, -3] },
    offer: { lean: 2, hN: 6, kN: 0, hF: -8, kF: 4, sN: 72, eN: 12, sF: -6, eF: 18, head: 6, hip: [0, 0] },
    sit: { lean: 6, hN: 88, kN: 92, hF: 80, kF: 86, sN: 34, eN: 56, sF: 20, eF: 60, head: 4, hip: [0, 0] },
    stir: { lean: 14, hN: 88, kN: 92, hF: 80, kF: 86, sN: 48, eN: 34, sF: 20, eF: 64, head: 14, hip: [0, 0] },
    kneel: { lean: 4, hN: 90, kN: 90, hF: 4, kF: 94, sN: 40, eN: 62, sF: -4, eF: 30, head: 16, hip: [0, 0] },
  };
  const L = { thigh: 48, shin: 46, foot: 24, torso: 72, upper: 40, fore: 36 };
  const dir = (a) => [Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)];
  const add = (p, a, l) => { const d = dir(a); return [p[0] + d[0] * l, p[1] + d[1] * l]; };

  function plate(a, b, wa, wb, fill, hi = true) {
    const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m, ny = dx / m;
    const p = [[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]];
    let s = `<path d="M${r1(p[0][0])},${r1(p[0][1])} L${r1(p[1][0])},${r1(p[1][1])} A${wb},${wb} 0 0 1 ${r1(p[2][0])},${r1(p[2][1])} L${r1(p[3][0])},${r1(p[3][1])} A${wa},${wa} 0 0 1 ${r1(p[0][0])},${r1(p[0][1])}Z" fill="${fill}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
    if (hi) s += `<path d="M${r1(a[0] + nx * wa * 0.45)},${r1(a[1] + ny * wa * 0.45)} L${r1(b[0] + nx * wb * 0.45)},${r1(b[1] + ny * wb * 0.45)}" stroke="${STEEL_HI}" stroke-width="2" opacity=".8" stroke-linecap="round"/>`;
    return s;
  }
  const joint = (p, r, fill) => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="2.2"/><path d="M${r1(p[0] - r * 0.5)},${r1(p[1] - r * 0.3)} q${r * 0.5},${-r * 0.4} ${r},0" stroke="${STEEL_HI}" stroke-width="1.6" fill="none"/>`;

  function leg(hip, hA, kA, fill, kneelBack = false) {
    const knee = add(hip, hA, L.thigh);
    const ank = add(knee, hA - kA, L.shin);
    const toeDir = kneelBack ? hA - kA - 90 : 90;
    const toe = add(ank, toeDir, L.foot);
    return { knee, ank, svg: plate(hip, knee, 11, 9, fill) + plate(knee, ank, 9, 7, fill) + `<path d="M${r1(ank[0] - 6)},${r1(ank[1] - 4)} L${r1(toe[0])},${r1(toe[1] - 2)} L${r1(toe[0])},${r1(toe[1] + 5)} L${r1(ank[0] - 7)},${r1(ank[1] + 6)}Z" fill="${fill}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` + joint(knee, 9, fill) };
  }
  function arm(sh, sA, eA, fill, holding = '') {
    const el = add(sh, sA, L.upper);
    const wr = add(el, sA + eA, L.fore);
    const hand = add(wr, sA + eA, 7);
    let s = plate(sh, el, 9, 7.5, fill) + plate(el, wr, 7.5, 6.5, fill) + joint(el, 7.5, fill);
    s += `<circle cx="${r1(hand[0])}" cy="${r1(hand[1])}" r="8" fill="${fill}" stroke="${INK}" stroke-width="2.2"/>`;
    if (holding === 'book') s += `<g transform="translate(${r1(hand[0])} ${r1(hand[1])}) rotate(${-sA - eA + 90})"><rect x="-4" y="-16" width="26" height="32" rx="2" fill="#7a3b2e" stroke="${INK}" stroke-width="2"/><path d="M0,-16 v32" stroke="#b48a3c" stroke-width="2"/><rect x="6" y="-8" width="12" height="4" fill="#d9b864"/></g>`;
    if (holding === 'ladle') s += `<path d="M${r1(hand[0])},${r1(hand[1])} l26,46" stroke="#5a4630" stroke-width="5" stroke-linecap="round"/><ellipse cx="${r1(hand[0] + 28)}" cy="${r1(hand[1] + 50)}" rx="9" ry="5" fill="#3a3a3a"/>`;
    if (holding === 'flower') s += `<path d="M${r1(hand[0])},${r1(hand[1])} l10,-34" stroke="#3c5a2a" stroke-width="2.5"/>` + [0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="${r1(hand[0] + 10 + Math.cos(i) * 6)}" cy="${r1(hand[1] - 36 + Math.sin(i) * 6)}" rx="6" ry="3.4" transform="rotate(${i * 60} ${r1(hand[0] + 10 + Math.cos(i) * 6)} ${r1(hand[1] - 36 + Math.sin(i) * 6)})" fill="#f5f2ea" stroke="#bdb6c6"/>`).join('') + `<circle cx="${r1(hand[0] + 10)}" cy="${r1(hand[1] - 36)}" r="2.6" fill="#d9b44a"/>`;
    return { svg: s, hand };
  }

  function knightSVG(pose = 'stand', o = {}) {
    const P = POSES[pose];
    const hip = P.hip;
    const neck = add(hip, 180 - P.lean, L.torso);
    const shN = [neck[0] + 2, neck[1] + 8], shF = [neck[0] - 6, neck[1] + 6];
    const kneelBack = pose === 'kneel';
    const legF = leg([hip[0] - 4, hip[1]], P.hF, P.kF, STEEL_FAR, kneelBack);
    const legN = leg([hip[0] + 4, hip[1]], P.hN, P.kN, STEEL);
    const armF = arm(shF, P.sF, P.eF, STEEL_FAR);
    const armN = arm(shN, P.sN, P.eN, STEEL, o.holding || '');
    const seated = pose === 'sit' || pose === 'stir' || pose === 'kneel';
    // cloak, behind everything
    const hemY = seated ? hip[1] + 38 : hip[1] + 92, hemX = seated ? hip[0] - 62 : hip[0] - 46;
    const cloak = `<g class="k-cloak" style="transform-origin:${r1(neck[0] - 4)}px ${r1(neck[1] + 6)}px">
      <path d="M${r1(neck[0] - 4)},${r1(neck[1] + 2)} C${r1(neck[0] - 30)},${r1(neck[1] + 30)} ${r1(hemX - 6)},${r1(hemY - 80)} ${r1(hemX)},${r1(hemY)}
        q14,10 26,0 q12,9 24,1 q10,8 22,-2 C${r1(hip[0] + 8)},${r1(hip[1] + 20)} ${r1(neck[0] + 4)},${r1(neck[1] + 40)} ${r1(neck[0] + 6)},${r1(neck[1] + 4)}Z" fill="${CLOAK}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M${r1(neck[0] - 12)},${r1(neck[1] + 20)} C${r1(hemX + 6)},${r1(hemY - 70)} ${r1(hemX + 10)},${r1(hemY - 30)} ${r1(hemX + 14)},${r1(hemY - 4)}" stroke="${CLOAK_IN}" stroke-width="3" fill="none"/>
    </g>`;
    // torso: breastplate and faulds
    const t = (a, l) => add(hip, 180 - P.lean + a, l);
    const c1 = t(-24, 34), c2 = t(-14, 64), c3 = t(18, 66), c4 = t(28, 30);
    const torso = `<path d="M${r1(hip[0] - 14)},${r1(hip[1] - 4)} C${r1(c1[0])},${r1(c1[1])} ${r1(c2[0])},${r1(c2[1])} ${r1(neck[0] - 10)},${r1(neck[1] + 2)} L${r1(neck[0] + 10)},${r1(neck[1] + 2)} C${r1(c3[0])},${r1(c3[1])} ${r1(c4[0])},${r1(c4[1])} ${r1(hip[0] + 15)},${r1(hip[1] - 4)}Z" fill="${STEEL}" stroke="${INK}" stroke-width="2.4"/>
      <path d="M${r1(neck[0] + 4)},${r1(neck[1] + 10)} C${r1(c3[0] - 6)},${r1(c3[1])} ${r1(c4[0] - 4)},${r1(c4[1])} ${r1(hip[0] + 8)},${r1(hip[1] - 8)}" stroke="${STEEL_HI}" stroke-width="2.4" fill="none" opacity=".85"/>
      ${[0, 1, 2].map((i) => `<path d="M${r1(hip[0] - 16 - i)},${r1(hip[1] - 2 + i * 9)} q${17 + i},8 ${34 + i * 2},0" fill="none" stroke="${INK}" stroke-width="2.2"/><path d="M${r1(hip[0] - 16 - i)},${r1(hip[1] - 2 + i * 9)} q${17 + i},8 ${34 + i * 2},0 l0,8 q${-17 - i},8 ${-34 - i * 2},0Z" fill="${i % 2 ? STEEL_FAR : STEEL}" stroke="${INK}" stroke-width="2"/>`).join('')}
      <circle cx="${r1(neck[0] + 4)}" cy="${r1(neck[1] + 10)}" r="6.5" fill="#efe8d6" stroke="${INK}" stroke-width="2"/>
      <path d="M${r1(neck[0] + 1)},${r1(neck[1] + 12)} q3,-5 6,0 q-1,2 -6,0Z M${r1(neck[0] + 1.5)},${r1(neck[1] + 7.5)} a1.4,1.4 0 1,0 0.1,0 M${r1(neck[0] + 6.5)},${r1(neck[1] + 7.5)} a1.4,1.4 0 1,0 0.1,0" fill="${CLOAK}"/>`;
    const pauldron = `<path d="M${r1(shN[0] - 14)},${r1(shN[1] - 6)} q14,-14 28,2 q2,12 -6,18 q-12,-10 -22,-20Z" fill="${STEEL}" stroke="${INK}" stroke-width="2.4"/>`;
    // great helm
    const hx = neck[0] + 2, hy = neck[1] - 2, rot = P.head;
    const helm = `<g class="k-helm" transform="rotate(${rot} ${r1(hx)} ${r1(hy)})">
      <path d="M${r1(hx - 17)},${r1(hy)} L${r1(hx - 18)},${r1(hy - 34)} Q${r1(hx - 16)},${r1(hy - 44)} ${r1(hx)},${r1(hy - 45)} Q${r1(hx + 16)},${r1(hy - 44)} ${r1(hx + 18)},${r1(hy - 34)} L${r1(hx + 19)},${r1(hy)} Q${r1(hx)},${r1(hy + 6)} ${r1(hx - 17)},${r1(hy)}Z" fill="${STEEL}" stroke="${INK}" stroke-width="2.6"/>
      <path d="M${r1(hx - 12)},${r1(hy - 38)} Q${r1(hx - 10)},${r1(hy - 20)} ${r1(hx - 11)},${r1(hy - 4)}" stroke="${STEEL_HI}" stroke-width="3" fill="none" opacity=".85"/>
      <rect x="${r1(hx - 4)}" y="${r1(hy - 29)}" width="${24}" height="5.5" rx="1.5" fill="#0d100e"/>
      <path d="M${r1(hx + 6)},${r1(hy - 44)} V${r1(hy + 2)}" stroke="${INK}" stroke-width="2" opacity=".7"/>
      ${[0, 1, 2].map((i) => [0, 1].map((j) => `<circle cx="${r1(hx + 11 + j * 5)}" cy="${r1(hy - 14 + i * 5)}" r="1.3" fill="#0d100e"/>`).join('')).join('')}
      <path d="M${r1(hx - 18)},${r1(hy - 34)} Q${r1(hx)},${r1(hy - 38)} ${r1(hx + 18)},${r1(hy - 34)}" stroke="${INK}" stroke-width="2" fill="none"/>
      ${o.blush ? `<ellipse class="k-blush" cx="${r1(hx + 10)}" cy="${r1(hy - 17)}" rx="8" ry="4.5" fill="#e48f8a" opacity="0"/>` : ''}
      ${o.flower ? `<g>${[0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="${r1(hx - 14 + Math.cos(i) * 5)}" cy="${r1(hy - 40 + Math.sin(i) * 5)}" rx="5.5" ry="3" transform="rotate(${i * 60} ${r1(hx - 14 + Math.cos(i) * 5)} ${r1(hy - 40 + Math.sin(i) * 5)})" fill="#f5f2ea" stroke="#bdb6c6"/>`).join('')}<circle cx="${r1(hx - 14)}" cy="${r1(hy - 40)}" r="2.4" fill="#d9b44a"/></g>` : ''}
    </g>`;
    // satchel of books + sword
    const satchel = o.satchel ? `<g><path d="M${r1(hip[0] - 34)},${r1(hip[1] - 22)} h30 v34 q-15,8 -30,0Z" fill="#6b4a2e" stroke="${INK}" stroke-width="2.2"/>
      <rect x="${r1(hip[0] - 31)}" y="${r1(hip[1] - 34)}" width="7" height="14" fill="#274e13" stroke="${INK}" stroke-width="1.4"/><rect x="${r1(hip[0] - 23)}" y="${r1(hip[1] - 37)}" width="7" height="17" fill="#7a3b2e" stroke="${INK}" stroke-width="1.4"/><rect x="${r1(hip[0] - 15)}" y="${r1(hip[1] - 32)}" width="6" height="12" fill="#b48a3c" stroke="${INK}" stroke-width="1.4"/>
      <path d="M${r1(hip[0] - 10)},${r1(hip[1] - 40)} l16,-30" stroke="#e8e0c8" stroke-width="7" stroke-linecap="round"/><path d="M${r1(hip[0] - 10)},${r1(hip[1] - 40)} l16,-30" stroke="${INK}" stroke-width="1" stroke-dasharray="2 4" /></g>` : '';
    const sword = o.sword ? `<path d="M${r1(hip[0] - 8)},${r1(hip[1] - 2)} L${r1(hip[0] - 46)},${r1(hip[1] + 70)}" stroke="#4b3420" stroke-width="7" stroke-linecap="round"/><path d="M${r1(hip[0] - 14)},${r1(hip[1] - 12)} l14,8" stroke="#b48a3c" stroke-width="5"/>` : '';

    const armNwrap = `<g class="k-arm" style="transform-origin:${r1(shN[0])}px ${r1(shN[1])}px">${armN.svg}</g>`;
    const body = `${cloak}<g class="k-far">${armF.svg}${legF.svg}</g>${sword}${satchel}${torso}${legN.svg}${pauldron}${helm}${armNwrap}`;
    return `<svg viewBox="-120 -210 240 320" class="knight-svg" aria-hidden="true"><g class="k-body">${body}</g></svg>`;
  }

  function knight({ pose = 'stand', x = 0, y = 0, h = 300, flip = false, ...o } = {}) {
    // (x, y) = position of the feet on the ground, in world units; h = height
    const el = document.createElement('div');
    el.className = 'knight';
    const w = (h * 240) / 320;
    // in the viewBox the ground sits at y≈+96 (standing); seated poses rest at their own base
    const groundY = { stand: 96, walk: 94, offer: 96, sit: 52, stir: 52, kneel: 50 }[pose];
    el.style.cssText = `width:${w}px;height:${h}px;left:${x - w / 2}px;top:${y - ((groundY + 210) / 320) * h}px;${flip ? 'transform:scaleX(-1);' : ''}`;
    el.innerHTML = knightSVG(pose, o);
    return el;
  }

  // Overhead view of the knight at his desk: helm, shoulders, cloak and the drawing hand.
  function knightOverhead() {
    const el = document.createElement('div');
    el.className = 'knight-over';
    el.innerHTML = `<svg viewBox="0 0 600 600" aria-hidden="true">
      <path d="M40,600 C30,470 90,360 220,330 C330,300 420,330 470,400 C520,470 540,540 540,600Z" fill="${CLOAK}" stroke="${INK}" stroke-width="5"/>
      <path d="M110,560 C130,470 180,410 260,390" stroke="${CLOAK_IN}" stroke-width="8" fill="none"/>
      <ellipse cx="160" cy="390" rx="70" ry="52" fill="${STEEL}" stroke="${INK}" stroke-width="5"/>
      <ellipse cx="400" cy="370" rx="74" ry="54" fill="${STEEL}" stroke="${INK}" stroke-width="5"/>
      <path d="M120,370 q40,-30 80,-6 M360,350 q40,-30 80,-6" stroke="${STEEL_HI}" stroke-width="6" fill="none"/>
      <g class="ko-arm" style="transform-origin:420px 360px">
        <path d="M410,350 L470,250 L500,262 L446,372Z" fill="${STEEL}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <circle cx="478" cy="248" r="22" fill="${STEEL}" stroke="${INK}" stroke-width="5"/>
        <path d="M470,240 L520,140 L548,152 L500,256Z" fill="${STEEL}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <g class="ko-hand"><ellipse cx="540" cy="128" rx="26" ry="22" fill="${STEEL}" stroke="${INK}" stroke-width="5"/>
          <path d="M548,118 C580,60 620,20 660,0 C630,40 600,80 556,128Z" fill="#ece6da" stroke="#8a8270" stroke-width="3"/>
          <path d="M552,124 L640,10" stroke="#8a8270" stroke-width="3"/><path d="M546,132 l-12,18" stroke="#111" stroke-width="5" stroke-linecap="round"/></g>
      </g>
      <g class="ko-helm"><circle cx="280" cy="300" r="96" fill="${STEEL}" stroke="${INK}" stroke-width="6"/>
        <circle cx="280" cy="300" r="70" fill="none" stroke="${STEEL_FAR}" stroke-width="4"/>
        <path d="M280,208 V392" stroke="${STEEL_FAR}" stroke-width="7" stroke-linecap="round"/><path d="M214,330 q66,40 132,0" stroke="${STEEL_FAR}" stroke-width="4" fill="none" opacity=".7"/>
        <path d="M230,236 q40,-28 90,-10" stroke="${STEEL_HI}" stroke-width="8" fill="none"/>
        <g>${[0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="${232 + Math.cos(i) * 12}" cy="${236 + Math.sin(i) * 12}" rx="13" ry="7" transform="rotate(${i * 60} ${232 + Math.cos(i) * 12} ${236 + Math.sin(i) * 12})" fill="#f5f2ea" stroke="#bdb6c6"/>`).join('')}<circle cx="232" cy="236" r="6" fill="#d9b44a"/></g>
      </g>
    </svg>`;
    return el;
  }

  // ------------------------------------------------------------ cats that are not hers
  const CATS = { ginger: ['#c9803f', '#9c5a26'], grey: ['#8e8d88', '#5f5e5a'], ink: ['#2b2b2b', '#111'] };
  function catSVG(kind = 'ginger', pose = 'sleep') {
    const [c, d] = CATS[kind];
    const chest = kind === 'ink' ? '#f1ede2' : c;
    if (pose === 'sleep') return `<svg viewBox="0 0 200 110" aria-hidden="true">
      <g class="cat-tail" style="transform-origin:40px 80px"><path d="M40,82 C10,86 6,60 26,52 C34,48 40,54 34,60" stroke="${d}" stroke-width="14" fill="none" stroke-linecap="round"/></g>
      <path d="M30,90 C20,40 90,20 140,40 C170,52 180,80 168,96 C140,104 60,104 30,90Z" fill="${c}" stroke="${INK}" stroke-width="3"/>
      ${kind === 'grey' ? '<path d="M70,40 q10,20 0,40 M100,34 q10,24 0,52 M130,40 q8,20 0,44" stroke="#5f5e5a" stroke-width="6" fill="none"/>' : ''}
      <g class="cat-head"><path d="M128,60 C126,40 150,30 170,40 C186,50 186,74 170,82 C152,90 130,80 128,60Z" fill="${c}" stroke="${INK}" stroke-width="3"/>
      <path class="cat-ear" d="M140,44 L146,22 L158,38Z M168,40 L180,22 L182,46Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M146,62 q6,4 12,0 M164,62 q6,4 12,0" stroke="${INK}" stroke-width="2.4" fill="none"/>
      <path d="M160,70 l3,3 3,-3" stroke="${INK}" stroke-width="2" fill="none"/></g>
    </svg>`;
    return `<svg viewBox="0 0 120 170" aria-hidden="true">
      <g class="cat-tail" style="transform-origin:72px 150px"><path d="M72,150 C110,150 116,118 104,100" stroke="${d}" stroke-width="12" fill="none" stroke-linecap="round"/></g>
      <path d="M30,160 C20,120 30,80 60,74 C90,80 100,120 90,160Z" fill="${c}" stroke="${INK}" stroke-width="3"/>
      <path d="M50,96 C50,120 56,140 60,160 C64,140 70,120 70,96Z" fill="${chest}" opacity="${kind === 'ink' ? 1 : 0.35}"/>
      <g class="cat-head"><path d="M34,56 C32,30 88,30 86,56 C86,78 34,78 34,56Z" fill="${c}" stroke="${INK}" stroke-width="3"/>
      <path class="cat-ear" d="M38,40 L40,14 L58,32Z M82,40 L80,14 L62,32Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="50" cy="52" rx="4" ry="5" fill="#d9c35a"/><ellipse cx="70" cy="52" rx="4" ry="5" fill="#d9c35a"/>
      <ellipse class="cat-pupil" cx="50" cy="52" rx="1.4" ry="4" fill="#111"/><ellipse class="cat-pupil" cx="70" cy="52" rx="1.4" ry="4" fill="#111"/>
      <path d="M57,62 l3,3 3,-3" stroke="${INK}" stroke-width="2" fill="none"/></g>
    </svg>`;
  }
  function cat({ kind = 'ginger', pose = 'sleep', x = 0, y = 0, w = 200 } = {}) {
    const el = document.createElement('div');
    el.className = 'cat cat-' + pose;
    const h = pose === 'sleep' ? (w * 110) / 200 : (w * 170) / 120;
    el.style.cssText = `width:${w}px;height:${h}px;left:${x - w / 2}px;top:${y - h}px`;
    el.innerHTML = catSVG(kind, pose);
    return el;
  }

  // ------------------------------------------------------------ particles
  function particles(kind, n, box, opts = {}) {
    // box: [x, y, w, h] in world units. CSS-animated, randomised per particle.
    const wrap = document.createElement('div');
    wrap.className = 'particles p-' + kind;
    wrap.style.cssText = `left:${box[0]}px;top:${box[1]}px;width:${box[2]}px;height:${box[3]}px`;
    // on phones, fewer of them
    n = Math.max(1, Math.round(n * (api.lite ? 0.45 : 1)));
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      const s = opts.size ? rnd(opts.size[0], opts.size[1]) : rnd(6, 12);
      p.style.cssText = `left:${rnd(0, 100)}%;top:${rnd(0, 100)}%;width:${s}px;height:${s}px;--d:${rnd(opts.dur?.[0] || 4, opts.dur?.[1] || 9).toFixed(2)}s;--dl:${rnd(-10, 0).toFixed(2)}s;--dx:${rnd(-60, 60).toFixed(0)}px;--dy:${rnd(-80, 40).toFixed(0)}px;--fall:${box[3]}px;--sway:${rnd(-40, 40).toFixed(0)}px`;
      wrap.appendChild(p);
    }
    return wrap;
  }

  // A candle flame (side view) or a glow seen from above
  function flame({ x, y, w = 40, top = false } = {}) {
    const el = document.createElement('div');
    el.className = top ? 'flame-top' : 'flame';
    el.style.cssText = `left:${x - w / 2}px;top:${y - (top ? w / 2 : w * 1.8)}px;width:${w}px;height:${top ? w : w * 1.8}px`;
    el.innerHTML = top
      ? `<i class="halo"></i><i class="core"></i>`
      : `<svg viewBox="0 0 40 72"><path class="fl-out" d="M20,2 C30,22 36,38 34,50 C32,64 26,70 20,70 C14,70 8,64 6,50 C4,38 10,22 20,2Z" fill="#f2b04a"/><path class="fl-in" d="M20,26 C25,38 27,46 26,54 C25,62 23,66 20,66 C17,66 15,62 14,54 C13,46 15,38 20,26Z" fill="#fff2c4"/></svg>`;
    return el;
  }

  // A small pressed white anemone (for the cover in the epilogue)
  function pressedFlower(size = 120) {
    const el = document.createElement('div');
    el.className = 'pressed';
    el.style.width = el.style.height = size + 'px';
    el.innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true">
      <path d="M60,62 C64,84 70,100 86,118" stroke="#4f6b32" stroke-width="3" fill="none"/>
      <path d="M70,96 q-24,-6 -30,8 q18,4 30,-8Z M74,100 q20,-14 32,-4 q-14,12 -32,4Z" fill="#6f8a48" opacity=".9"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2; const cx = 60 + Math.cos(a) * 16, cy = 50 + Math.sin(a) * 14; return `<ellipse cx="${cx}" cy="${cy}" rx="19" ry="10" transform="rotate(${(a * 180) / Math.PI} ${cx} ${cy})" fill="#f6f2e9" stroke="#c8bfd0" stroke-width="1.2"/>`; }).join('')}
      <circle cx="60" cy="50" r="7" fill="#d9b44a"/><circle cx="58" cy="48" r="2" fill="#8a6a1e"/><circle cx="63" cy="52" r="1.6" fill="#8a6a1e"/>
    </svg>`;
    return el;
  }

  // Botanical ornament used on pages: a sprig with two anemones
  const sprig = (w = 160) => `<svg class="sprig" viewBox="0 0 160 40" width="${w}" aria-hidden="true">
    <path d="M8,30 C40,26 70,18 80,14 C92,18 120,26 152,30" stroke="#274e13" stroke-width="1.4" fill="none"/>
    <path d="M40,25 q-6,-10 -16,-10 q4,10 16,10Z M58,19 q-2,-12 -12,-14 q0,12 12,14Z M120,25 q6,-10 16,-10 q-4,10 -16,10Z M102,19 q2,-12 12,-14 q0,12 -12,14Z" fill="#274e13" opacity=".7"/>
    <g fill="#f5f2ea" stroke="#274e13" stroke-width="0.9">${[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2; return `<ellipse cx="${80 + Math.cos(a) * 5.5}" cy="${12 + Math.sin(a) * 4.5}" rx="6" ry="3.2" transform="rotate(${(a * 180) / Math.PI} ${80 + Math.cos(a) * 5.5} ${12 + Math.sin(a) * 4.5})"/>`; }).join('')}</g>
    <circle cx="80" cy="12" r="2.2" fill="#b48a3c"/>
  </svg>`;

  const api = { butterfly, butterflySVG, animateButterfly, knight, knightSVG, knightOverhead, cat, particles, flame, pressedFlower, sprig, lite: false };
  window.Sprites = api;
})();
