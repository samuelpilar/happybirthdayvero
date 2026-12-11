/* Articulated illustrations, particles and botanical ornaments. */
(function () {
  const rnd = (a, b) => a + Math.random() * (b - a);

  // ------------------------------------------------------------ the butterfly
  // The thorax stays still when the wing pairs fold. Clip all three pieces
  // from the same texture so that even a whole flock shares one bitmap.
  let butterflyCount = 0;
  const butterflyTint = {
    sulphur: 'sepia(.65) saturate(2.2) hue-rotate(6deg)',
    blue: 'sepia(.75) saturate(1.85) hue-rotate(170deg)',
    copper: 'sepia(.72) saturate(2.6) hue-rotate(-30deg)',
    pale: 'sepia(.6) saturate(1.35) hue-rotate(218deg)',
  };
  function butterflySVG(variant = 'hero') {
    const id = 'swallowtail-' + (++butterflyCount);
    const texture = '<image href="assets/chars/swallowtail.webp" x="0" y="8" width="120" height="80"/>';
    const tint = butterflyTint[variant];
    return `<svg viewBox="0 0 120 96" class="bfly-svg" aria-hidden="true" style="${tint ? `filter:${tint}` : ''}">
      <defs>
        <clipPath id="${id}-l"><path d="M0 8H43L56.5 30L56.8 46V88H0Z"/></clipPath>
        <clipPath id="${id}-r"><path d="M120 8H77L63.5 30L63.2 46V88H120Z"/></clipPath>
        <clipPath id="${id}-body"><path d="M43 8H77L63.5 30L63.3 46V67H56.7V46L56.5 30Z"/></clipPath>
      </defs>
      <g class="wing wing-l"><g clip-path="url(#${id}-l)">${texture}</g></g>
      <g class="wing wing-r"><g clip-path="url(#${id}-r)">${texture}</g></g>
      <g clip-path="url(#${id}-body)">${texture}</g>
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
    // Quick upstroke, longer downstroke, then a short glide with the wings open.
    const flap = gsap.timeline({ repeat: -1, repeatDelay: rest ? rnd(1.5, 3.5) : rnd(.2, .45) });
    const beat = rest ? .9 : rnd(.1, .14) / speed;
    const strokes = rest ? 1 : Math.floor(rnd(3, 6));
    for (let i = 0; i < strokes; i++) {
      flap.to(wings, { scaleX: rest ? .58 : rnd(.14, .32), duration: beat * .8, svgOrigin: '60 50', ease: 'sine.inOut' })
        .to(wings, { scaleX: 1, duration: beat * 1.2, svgOrigin: '60 50', ease: 'sine.inOut' });
    }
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

  // One painting, shared by the three articulated parts. Like other
  // illustrations it is decoded only near the pages where he is drawing.
  function knightOverhead() {
    const el = document.createElement('div');
    el.className = 'knight-over';
    const layer = (part) => `<img class="${part}" data-src="assets/chars/knight-overhead.webp" alt="">`;
    el.innerHTML = `${layer('ko-body')}<div class="ko-arm">${layer('ko-sleeve')}${layer('ko-hand')}</div>`;
    return el;
  }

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

  // Small trails of hot gas rise above the logs. Their tips lag behind
  // the fresh flame at the base. The scene clock stops when the page turns.
  function campfire(ctx) {
    const canvas = document.createElement('canvas');
    canvas.className = 'coals';
    canvas.width = 164;
    canvas.height = 119;
    canvas.style.cssText = 'left:440px;top:868px;width:328px;height:238px';
    ctx.add(canvas);
    const g = canvas.getContext('2d');
    if (!g) return;
    const jets = Array.from({ length: 14 }, (_, i) => ({
      x: 17 + 10 * i, y: rnd(93, 111), phase: rnd(0, 6.28),
      height: rnd(28, 76), rate: rnd(7, 12),
    }));
    const clock = { t: 0 };
    function draw() {
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.globalCompositeOperation = 'lighter';
      for (const jet of jets) {
        const wave = clock.t * jet.rate + jet.phase;
        for (let j = 0; j < 12; j++) {
          const u = j / 12, lag = wave - u * 3;
          const x = jet.x + u * (12 * Math.sin(lag) + 7 * Math.sin(lag * 1.47));
          const y = jet.y - u * jet.height * (.8 + .23 * Math.cos(lag));
          const r = 10 * (1 - u) + 1;
          const gradient = g.createRadialGradient(x, y, 0, x, y, r);
          gradient.addColorStop(0, 'rgba(255,125,20,.48)');
          gradient.addColorStop(1, 'rgba(245,77,8,0)');
          g.fillStyle = gradient;
          g.fillRect(x - r, y - r, 2 * r, 2 * r);
        }
      }
    }
    ctx.tl(gsap.to(clock, { t: 60, duration: 60, repeat: -1, ease: 'none', onUpdate: draw }));
  }

  function candle(x, y, w) {
    const el = document.createElement('div');
    el.className = 'flame-top';
    el.style.cssText = `left:${x - w / 2}px;top:${y - w / 2}px;width:${w}px;height:${w}px`;
    el.innerHTML = '<i class="halo"></i><i class="core"></i>';
    return el;
  }

  // A small pressed white anemone (for the cover in the epilogue)
  function pressedFlower(size = 120) {
    const el = document.createElement('div');
    el.className = 'pressed';
    el.style.width = el.style.height = size + 'px';
    return el;
  }

  // Botanical ornament used on pages: a sprig with two anemones
  const sprig = (w = 160) => `<svg class="sprig" viewBox="0 0 160 40" width="${w}" aria-hidden="true">
    <path d="M8,30 C40,26 70,18 80,14 C92,18 120,26 152,30" stroke="#274e13" stroke-width="1.4" fill="none"/>
    <path d="M40,25 q-6,-10 -16,-10 q4,10 16,10Z M58,19 q-2,-12 -12,-14 q0,12 12,14Z M120,25 q6,-10 16,-10 q-4,10 -16,10Z M102,19 q2,-12 12,-14 q0,12 -12,14Z" fill="#274e13" opacity=".7"/>
    <g fill="#f5f2ea" stroke="#274e13" stroke-width="0.9">${[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2; return `<ellipse cx="${80 + Math.cos(a) * 5.5}" cy="${12 + Math.sin(a) * 4.5}" rx="6" ry="3.2" transform="rotate(${(a * 180) / Math.PI} ${80 + Math.cos(a) * 5.5} ${12 + Math.sin(a) * 4.5})"/>`; }).join('')}</g>
    <circle cx="80" cy="12" r="2.2" fill="#b48a3c"/>
  </svg>`;

  const api = { butterfly, butterflySVG, animateButterfly, knightOverhead, particles, candle, campfire, pressedFlower, sprig, lite: false };
  window.Sprites = api;
})();
