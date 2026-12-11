/* Scene definitions: which painted layers each illustration uses, where the
   characters stand, what breathes on its own, and what can be discovered.
   World units: 1200 x 1600 (portrait) unless stated; the desk is 1800 x 1800. */
(function () {
  const S = window.Sprites;
  const rnd = (a, b) => a + Math.random() * (b - a);

  // ------------------------------------------------------------ the princess / nymph
  // Eye boxes are measured on the prepared portraits (percent of the image).
  const FIGURES = {
    nymph: { src: 'assets/chars/nymph.webp', ratio: 869 / 651, lid: '#a3845f', eyes: [[38.4, 23.5, 7.7, 2.2, 6], [53.9, 25.7, 8.9, 2.2, 6]], fade: true },
    princess: { src: 'assets/chars/princess.webp', ratio: 1536 / 998, lid: '#c69c7e', eyes: [[48.4, 9.05, 3.2, 0.8, 4], [53.9, 9.77, 2.8, 0.75, 4]], fade: false },
  };
  function figure(ctx, kind, x, y, w, { light = 'leaflight-warm', lightOp = 0.5, warm = false } = {}) {
    const f = FIGURES[kind];
    const el = document.createElement('div');
    el.className = 'figure figure-' + kind + (f.fade ? ' fade-foot' : '');
    el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${w * f.ratio}px`;
    el.innerHTML = `<img data-src="${f.src}" alt="" draggable="false">` +
      f.eyes.map(([cx, cy, ew, eh, rot]) => `<i class="lid" style="left:${cx - ew * 0.62}%;top:${cy - eh * 1.15}%;width:${ew * 1.24}%;height:${eh * 2.1}%;--lid:${f.lid};transform:rotate(${rot}deg) scaleY(0)"></i>`).join('') +
      (light && !S.lite ? `<i class="dapple" style="background-image:url(assets/light/${light}.webp);-webkit-mask-image:url(${f.src});mask-image:url(${f.src});opacity:${lightOp}${warm ? ';mix-blend-mode:overlay' : ''}"></i>` : '');
    ctx.world.appendChild(el);
    // breathing and blinking
    const lids = el.querySelectorAll('.lid');
    const blink = gsap.timeline({ repeat: -1, repeatDelay: rnd(2.6, 4.2), delay: rnd(0.5, 2) });
    blink.to(lids, { scaleY: 1, duration: 0.07, ease: 'power1.in' }).to(lids, { scaleY: 0, duration: 0.11, ease: 'power1.out' }, '+=0.06');
    if (Math.random() < 0.6) blink.to(lids, { scaleY: 1, duration: 0.07 }, '+=0.25').to(lids, { scaleY: 0, duration: 0.1 }, '+=0.05');
    ctx.tl(blink);
    ctx.tl(gsap.to(el, { scaleY: 1.006, scaleX: 0.998, duration: 3.1, repeat: -1, yoyo: true, ease: 'sine.inOut', transformOrigin: '50% 100%' }));
    return el;
  }

  // ------------------------------------------------------------ helpers
  function put(ctx, el, cls = '') { if (cls) el.classList.add(cls); ctx.world.appendChild(el); return el; }
  function hero(ctx, x, y, { size = 64, rest = false, area = null, tilt = 0, variant = 'hero' } = {}) {
    const b = S.butterfly({ variant, size, x, y });
    put(ctx, b);
    ctx.tl(S.animateButterfly(b, { rest, area, tilt }));
    return b;
  }
  function flock(ctx, n, area, variants = ['sulphur', 'pale', 'blue', 'copper']) {
    for (let i = 0; i < n; i++) {
      const b = S.butterfly({ variant: variants[i % variants.length], size: rnd(34, 50), x: area[0] + Math.random() * area[2], y: area[1] + Math.random() * area[3] });
      put(ctx, b);
      ctx.tl(S.animateButterfly(b, { area, speed: rnd(0.7, 1.1) }));
    }
  }
  function sway(ctx, el, { rot = 0.7, skew = 1.2, dur = 6, origin = '50% 100%' } = {}) {
    ctx.tl(gsap.timeline({ repeat: -1, yoyo: true }).to(el, { rotation: rot, skewX: skew, duration: dur, ease: 'sine.inOut', transformOrigin: origin }));
    gsap.set(el, { rotation: -rot * 0.5, skewX: -skew * 0.5, transformOrigin: origin });
  }
  function light(ctx, src = 'leaflight-warm', op = 0.35, mode = 'soft-light') {
    const el = document.createElement('i');
    el.className = 'scene-light';
    el.style.cssText = `background-image:url(assets/light/${src}.webp);opacity:${op};mix-blend-mode:${mode}`;
    ctx.world.appendChild(el);
    // still light: a moving overlay this large costs a phone more memory than it gives
    return el;
  }
  function knight(ctx, opts, anim = 'idle') {
    const k = S.knight(opts);
    put(ctx, k);
    const cloak = k.querySelector('.k-cloak'), body = k.querySelector('.k-body'), armEl = k.querySelector('.k-arm');
    ctx.tl(gsap.timeline({ repeat: -1, yoyo: true }).to(cloak, { rotation: 2.4, skewX: -3, duration: rnd(2.4, 3.2), ease: 'sine.inOut' }));
    if (anim === 'walk') ctx.tl(gsap.to(body, { y: -5, duration: 0.45, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
    if (anim === 'idle') ctx.tl(gsap.to(body, { y: -1.5, duration: 2.6, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
    if (anim === 'stir') ctx.tl(gsap.to(armEl, { rotation: 9, duration: 0.9, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
    if (anim === 'offer') ctx.tl(gsap.to(armEl, { rotation: -3, duration: 2.2, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
    return k;
  }
  // A hidden discovery: a soft glint that, when touched, unfolds a little note.
  function hotspot(ctx, x, y, r, note, label) {
    const b = document.createElement('button');
    b.className = 'hot';
    b.type = 'button';
    b.setAttribute('aria-label', label || 'Look closer');
    b.style.cssText = `left:${x - r}px;top:${y - r}px;width:${r * 2}px;height:${r * 2}px`;
    b.innerHTML = '<i class="glint"></i>';
    b.dataset.note = note;
    ctx.world.appendChild(b);
    ctx.hot.push(b);
    return b;
  }
  function inkLabel(ctx, x, y, w, text, cls = '') {
    const el = document.createElement('span');
    el.className = 'ink-label ' + cls;
    el.style.cssText = `left:${x - w / 2}px;top:${y}px;width:${w}px`;
    el.textContent = text;
    ctx.world.appendChild(el);
    return el;
  }

  // ------------------------------------------------------------ scenes
  const SCENES = {
    frame: {
      art: ['frame-bg', 'frame-fg'],
      cam: [600, 820, 1.02], drift: [600, 800, 1.08],
      build(ctx) {
        light(ctx, 'leaflight-warm', 0.28);
        hero(ctx, 568, 236, { size: 66, rest: true, tilt: -8 });
        ctx.tl(gsap.to(ctx.layer('frame-fg'), { skewX: 0.8, duration: 5, repeat: -1, yoyo: true, ease: 'sine.inOut', transformOrigin: '50% 100%' }));
        ctx.add(S.particles('firefly', 10, [280, 420, 640, 700], { size: [5, 9] }));
        hotspot(ctx, 600, 760, 120, '“Do you see the light in the darkness, reaching out to you?” — a line from a book the knight keeps on his desk.', 'Look into the painting');
      },
    },
    beyond: {
      art: ['beyond-bg', 'beyond-cloud', 'beyond-fg'],
      cam: [600, 900, 1.0], drift: [600, 960, 1.1],
      build(ctx) {
        ctx.tl(gsap.fromTo(ctx.layer('beyond-cloud'), { x: -30 }, { x: 70, duration: 34, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
        sway(ctx, ctx.layer('beyond-fg'), { rot: 0.35, skew: 1.4, dur: 5.5 });
        const birds = document.createElement('div');
        birds.className = 'birds';
        // The lead bird catches the updraft first. Each follower alternates
        // a short burst of wing beats with a longer glide.
        birds.innerHTML = [[180, 36], [133, 15], [117, 56], [74, 0], [48, 75]].map(([x, y]) =>
          `<svg viewBox="0 0 36 24" aria-hidden="true" style="left:${x}px;top:${y}px;width:42px;height:28px;fill:#30362d">
            <path d="M11 14Q17 11 21 12L25 14L20 15L12 18L14 15Z"/>
            <path class="pinions" d="M18 14Q11 3 0 3Q7 6 15 15L19 15Q25 6 36 2Q24 3 18 14"/>
          </svg>`).join('');
        birds.style.cssText = 'left:-260px;top:520px';
        ctx.add(birds);
        ctx.tl(gsap.fromTo(birds, { x: 0 }, { x: 1700, y: -120, duration: 38, repeat: -1, ease: 'none' }).progress(0.38));
        birds.querySelectorAll('.pinions').forEach((wing, i) => {
          const beat = gsap.timeline({ repeat: -1, repeatDelay: rnd(1, 2.6), delay: i * 0.18 });
          beat.to(wing, { scaleY: -0.6, svgOrigin: '18 14', duration: rnd(.22, .32),
            repeat: 5, yoyo: true, ease: 'sine.inOut' });
          ctx.tl(beat);
        });
        hero(ctx, 600, 1090, { size: 30, area: [540, 1020, 140, 120] });
        ctx.add(S.particles('dust', 14, [420, 760, 360, 460], { size: [3, 6] }));
      },
    },
    nymph: {
      art: ['nymph-bg', '@fig', 'nymph-fg'],
      cam: [700, 820, 1.08], drift: [700, 760, 1.18],
      build(ctx) {
        light(ctx, 'leaflight-warm', 0.3);
        ctx.slot('@fig', () => figure(ctx, 'nymph', 440, 380, 540));
        sway(ctx, ctx.layer('nymph-fg'), { rot: 0.4, skew: 1.6, dur: 6 });
        hero(ctx, 690, 395, { size: 52, rest: true, tilt: 12 });
        ctx.add(S.particles('rain', 40, [0, 0, 1200, 1500], { size: [2, 3], dur: [0.9, 1.6] }));
        const rip = document.createElement('div');
        rip.className = 'ripples';
        rip.style.cssText = 'left:120px;top:1386px;width:360px;height:70px';
        rip.innerHTML = '<i></i><i></i><i></i>';
        ctx.add(rip);
      },
    },
    hollow: {
      art: ['hollow-bg', 'hollow-fg'],
      cam: [640, 980, 1.05], drift: [660, 1060, 1.14],
      build(ctx) {
        light(ctx, 'leaflight-warm', 0.25);
        const c1 = put(ctx, S.cat({ kind: 'ginger', pose: 'sleep', x: 700, y: 1470, w: 230 }));
        const c2 = put(ctx, S.cat({ kind: 'grey', pose: 'sleep', x: 900, y: 1490, w: 210 }));
        const c3 = put(ctx, S.cat({ kind: 'ink', pose: 'sit', x: 1050, y: 1470, w: 120 }));
        ctx.tl(gsap.to(c1.querySelector('.cat-tail'), { rotation: 10, duration: 1.8, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
        ctx.tl(gsap.to([c1, c2].map((c) => c.querySelector('svg')), { scaleY: 1.03, duration: 2.2, repeat: -1, yoyo: true, ease: 'sine.inOut', transformOrigin: '50% 100%', stagger: 0.7 }));
        ctx.tl(gsap.to(c3.querySelector('.cat-tail'), { rotation: -14, duration: 1.1, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
        ctx.tl(gsap.timeline({ repeat: -1, repeatDelay: 3 }).to(c3.querySelectorAll('.cat-pupil'), { scaleY: 0.1, duration: 0.08, transformOrigin: '50% 50%' }).to(c3.querySelectorAll('.cat-pupil'), { scaleY: 1, duration: 0.1 }, '+=0.1'));
        hero(ctx, 860, 540, { size: 34, rest: true, tilt: 70 });
        ctx.add(S.particles('firefly', 12, [200, 600, 800, 800], { size: [5, 9] }));
        hotspot(ctx, 590, 800, 110, 'Pink Cloud — the oldest poems of all. The wind has been asking for years.', 'Look at the rolled poems');
        hotspot(ctx, 330, 1500, 40, 'Her lipstick. She never leaves her hollow without it.', 'Look at the root');
      },
    },
    road: {
      art: ['road-bg', '@k', 'road-fg'],
      cam: [600, 1060, 1.06], drift: [640, 1080, 1.16],
      build(ctx) {
        ctx.slot('@k', () => knight(ctx, { pose: 'walk', x: 640, y: 1215, h: 250, satchel: true, sword: true }, 'walk'));
        sway(ctx, ctx.layer('road-fg'), { rot: 0.5, skew: 2.2, dur: 4.2 });
        ctx.add(S.particles('dust', 12, [380, 1100, 500, 220], { size: [3, 7] }));
      },
    },
    edge: {
      art: ['edge-bg', '@k', 'edge-fg'],
      cam: [600, 1180, 1.04], drift: [640, 1220, 1.14],
      build(ctx) {
        const k = ctx.slot('@k', () => knight(ctx, { pose: 'walk', x: 690, y: 1468, h: 330, satchel: true }, 'walk'));
        gsap.set(k, { rotation: 4, transformOrigin: '50% 100%' });
        sway(ctx, ctx.layer('edge-fg'), { rot: 0.4, skew: 1.4, dur: 5 });
        // the butterfly rests on his helmet, lifts, waits, and comes back
        const b = S.butterfly({ size: 50, x: 690, y: 1150 });
        put(ctx, b);
        ctx.tl(S.animateButterfly(b, { rest: false }));
        ctx.tl(gsap.timeline({ repeat: -1, repeatDelay: 1.5 })
          .to(b, { left: 820, top: 1060, duration: 2.2, ease: 'sine.inOut' })
          .to(b, { left: 860, top: 1000, duration: 2, ease: 'sine.inOut' })
          .to(b, { left: 700, top: 1150, duration: 2.6, ease: 'sine.inOut' }, '+=1.4'));
        ctx.add(S.particles('leaf', 8, [600, 400, 600, 900], { size: [10, 16], dur: [7, 12] }));
        hotspot(ctx, 420, 1160, 70, '“He had no weapons — is that why he earned trust?” — a question from a book the knight keeps. This is his answer.', 'Look at the sword');
      },
    },
    meeting: {
      art: ['meeting-bg', '@fig', 'meeting-log', '@k', 'meeting-fg'],
      cam: [640, 980, 1.05], drift: [660, 960, 1.15],
      build(ctx) {
        light(ctx, 'leaflight-warm', 0.3);
        ctx.slot('@fig', () => figure(ctx, 'nymph', 690, 620, 420));
        ctx.slot('@k', () => knight(ctx, { pose: 'offer', x: 320, y: 1380, h: 440, holding: 'book' }, 'offer'));
        sway(ctx, ctx.layer('meeting-fg'), { rot: 0.35, skew: 1.2, dur: 6 });
        hero(ctx, 560, 900, { size: 46, area: [480, 800, 220, 220] });
        ctx.add(S.particles('dust', 14, [300, 300, 700, 800], { size: [3, 6] }));
      },
    },
    languages: {
      base: 'meeting',
      cam: [620, 900, 1.32], drift: [620, 880, 1.42],
      build(ctx) {
        SCENES.meeting.build(ctx);
        const words = ['hola', 'привет', 'hello', '¿y tu día?', 'как прошёл день?', 'how was your day?', 'доброе утро', 'buenas noches', 'thank you', 'спасибо'];
        const wrap = document.createElement('div');
        wrap.className = 'words';
        wrap.style.cssText = 'left:240px;top:420px;width:760px;height:620px';
        words.forEach((w, i) => {
          const s = document.createElement('span');
          s.textContent = w;
          s.style.cssText = `left:${(i * 37) % 80 + 4}%;top:${(i * 53) % 86 + 4}%;--d:${rnd(7, 12).toFixed(1)}s;--dl:${(-i * 1.3).toFixed(1)}s`;
          wrap.appendChild(s);
        });
        ctx.add(wrap);
      },
    },
    herbarium: {
      art: ['herbarium-bg'],
      cam: [600, 820, 1.0], drift: [600, 860, 1.1],
      build(ctx) {
        // the labels: names of her poems, written in as the page is read
        const names = [['Becoming', 300, 520], ['Roots', 600, 520], ['May', 900, 520], ['Constancy', 300, 880], ['Floral Fragrance', 600, 880], ['Faith', 900, 880], ['Neglected Garden', 300, 1240], ['Sea', 600, 1240], ['Pink Cloud', 900, 1240]];
        const wrap = document.createElement('div');
        wrap.className = 'herb-labels';
        wrap.style.cssText = 'left:0;top:0;width:1200px;height:1600px;transform:rotate(-2.5deg);transform-origin:600px 800px';
        names.forEach(([n, x, y]) => {
          const s = document.createElement('span');
          s.className = 'ink-label herb';
          s.style.cssText = `left:${x - 95}px;top:${y + 164}px;width:190px`;
          s.textContent = n;
          wrap.appendChild(s);
        });
        ctx.add(wrap);
        ctx.scrub = (tl, at, dur) => tl.fromTo(wrap.querySelectorAll('.herb'), { clipPath: 'inset(0 100% 0 0)', opacity: 0.2 }, { clipPath: 'inset(0 0% 0 0)', opacity: 1, stagger: dur / 12, duration: dur / 5, ease: 'power1.out' }, at);
        hero(ctx, 1010, 430, { size: 56, rest: true, tilt: -20 });
        hotspot(ctx, 900, 1220, 80, 'Pink Cloud: where it began. Some of these flowers were planted long ago.', 'Look at the pink cloud');
      },
    },
    doorstep: {
      art: ['doorstep-bg', '@cats', 'doorstep-bear', 'doorstep-fg'],
      cam: [640, 1130, 1.05], drift: [660, 1180, 1.15],
      build(ctx) {
        light(ctx, 'leaflight-warm', 0.28);
        ctx.slot('@cats', () => {
          const a = put(ctx, S.cat({ kind: 'ginger', pose: 'sit', x: 470, y: 1330, w: 110 }));
          const b = put(ctx, S.cat({ kind: 'grey', pose: 'sleep', x: 830, y: 1365, w: 190 }));
          const c = put(ctx, S.cat({ kind: 'ink', pose: 'sit', x: 400, y: 1350, w: 96 }));
          ctx.tl(gsap.to(a.querySelector('.cat-tail'), { rotation: -12, duration: 1.3, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
          ctx.tl(gsap.to(c.querySelector('.cat-head'), { rotation: 8, duration: 2.4, repeat: -1, yoyo: true, ease: 'sine.inOut', transformOrigin: '50% 90%' }));
          ctx.tl(gsap.to(b.querySelector('svg'), { scaleY: 1.035, duration: 2, repeat: -1, yoyo: true, ease: 'sine.inOut', transformOrigin: '50% 100%' }));
        });
        hero(ctx, 690, 860, { size: 40, rest: true, tilt: 10 });
        ctx.add(S.particles('firefly', 8, [300, 800, 700, 500], { size: [5, 8] }));
        hotspot(ctx, 960, 1430, 110, 'A sleeping blue bear, made of stone and moss. The bear will wait. Patiently.', 'Look at the blue stone');
        hotspot(ctx, 230, 1270, 60, 'Every dish clean. Not even in a forest.', 'Look at the dishes');
      },
    },
    hearth: {
      art: ['hearth-bg', '@fig', '@k', 'hearth-fg'],
      cam: [640, 1180, 1.05], drift: [620, 1200, 1.16],
      build(ctx) {
        ctx.slot('@fig', () => figure(ctx, 'nymph', 820, 780, 330, { lightOp: 0.25 }));
        const k = ctx.slot('@k', () => knight(ctx, { pose: 'stir', x: 400, y: 1395, h: 330, holding: 'ladle', blush: true }, 'stir'));
        const blush = k.querySelector('.k-blush');
        ctx.tl(gsap.timeline({ repeat: -1, repeatDelay: 2.5 }).to(blush, { opacity: 0.75, duration: 0.8, ease: 'sine.out' }).to(blush, { opacity: 0, duration: 1.4, ease: 'sine.in' }, '+=1.2'));
        put(ctx, S.flame({ x: 600, y: 1380, w: 90 }), 'fire');
        ctx.add(S.particles('spark', 16, [520, 1080, 160, 300], { size: [3, 5], dur: [1.6, 3] }));
        ctx.add(S.particles('steam', 8, [560, 1000, 90, 170], { size: [26, 46], dur: [3, 5] }));
        const glow = document.createElement('i');
        glow.className = 'fire-glow';
        glow.style.cssText = 'left:200px;top:900px;width:800px;height:700px';
        ctx.add(glow);
        ctx.tl(gsap.to(glow, { opacity: 0.55, duration: 0.18, repeat: -1, yoyo: true, ease: 'rough({strength:2,points:10,randomize:true})' }));
        sway(ctx, ctx.layer('hearth-fg'), { rot: 0.3, skew: 1, dur: 6 });
        hotspot(ctx, 930, 1410, 60, 'Buckwheat. Again.', 'Look at the bowl');
      },
    },
    wings: {
      art: ['wings-bg', '@wings', '@fig', 'wings-fg'],
      cam: [620, 760, 1.06], drift: [620, 720, 1.2],
      build(ctx) {
        light(ctx, 'leaflight-warm', 0.4);
        const w = ctx.slot('@wings', () => {
          const el = document.createElement('div');
          el.className = 'light-wings';
          el.style.cssText = 'left:240px;top:420px;width:760px;height:620px';
          el.innerHTML = `<svg viewBox="0 0 760 620" aria-hidden="true"><defs><radialGradient id="lw" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#fff8dc" stop-opacity=".9"/><stop offset=".6" stop-color="#f3e2b4" stop-opacity=".35"/><stop offset="1" stop-color="#f3e2b4" stop-opacity="0"/></radialGradient></defs>
            <g class="lw-l"><path d="M380,300 C300,120 120,40 40,110 C-10,170 80,300 380,320Z" fill="url(#lw)" stroke="#fff3cc" stroke-opacity=".5"/><path d="M380,330 C260,360 90,480 130,560 C180,620 320,500 380,340Z" fill="url(#lw)" stroke="#fff3cc" stroke-opacity=".5"/></g>
            <g class="lw-r"><path d="M380,300 C460,120 640,40 720,110 C770,170 680,300 380,320Z" fill="url(#lw)" stroke="#fff3cc" stroke-opacity=".5"/><path d="M380,330 C500,360 670,480 630,560 C580,620 440,500 380,340Z" fill="url(#lw)" stroke="#fff3cc" stroke-opacity=".5"/></g></svg>`;
          ctx.world.appendChild(el);
          return el;
        });
        ctx.slot('@fig', () => figure(ctx, 'nymph', 345, 380, 520, { lightOp: 0.55 }));
        const L = w.querySelector('.lw-l'), R = w.querySelector('.lw-r');
        ctx.tl(gsap.timeline({ repeat: -1, yoyo: true }).to([L, R], { opacity: 0.6, duration: 2.4, ease: 'sine.inOut' }));
        ctx.scrub = (tl, at, dur) => tl.fromTo([L, R], { scaleX: 0.15, scaleY: 0.6, svgOrigin: '380 320' }, { scaleX: 1, scaleY: 1, svgOrigin: '380 320', duration: dur * 0.8, ease: 'power2.out' }, at);
        sway(ctx, ctx.layer('wings-fg'), { rot: 0.35, skew: 1.3, dur: 6 });
        hero(ctx, 420, 500, { size: 54, area: [200, 300, 800, 600] });
        flock(ctx, 6, [120, 220, 960, 900]);
        ctx.add(S.particles('dust', 16, [300, 100, 640, 1100], { size: [3, 6] }));
      },
    },
    stems: {
      art: ['stems-bg'],
      cam: [640, 880, 1.0], drift: [640, 900, 1.1],
      build(ctx) {
        ctx.add(S.particles('bokeh', 10, [0, 0, 1200, 1200], { size: [40, 110], dur: [10, 18] }));
        const rest = [
          [220, 790, 'sulphur', 'The warrior', 'One was bold as a warrior.', -10],
          [600, 560, 'pale', 'The fern', 'One was shy as a fern.', 30],
          [880, 600, 'hero', 'The restless one', 'One would not hold still for anything.', 0],
          [1060, 950, 'copper', 'The secret one', 'One landed only when no one was looking.', 14],
        ];
        rest.forEach(([x, y, v, name, note, tilt], i) => {
          const b = S.butterfly({ variant: v, size: 136, x: x - 68, y: y - 95 });
          put(ctx, b);
          if (i === 2) ctx.tl(S.animateButterfly(b, { area: [700, 380, 360, 360] }));
          else ctx.tl(S.animateButterfly(b, { rest: true, tilt }));
          const h = hotspot(ctx, x, y - 40, 85, `${name}. ${note}`, `Look at the ${name.toLowerCase()}`);
          if (i === 3) {
            // she takes off when you come close, and comes back when you look away
            h.addEventListener('pointerenter', () => gsap.to(b, { left: x + 160, top: y - 360, duration: 1.2, ease: 'power2.out' }));
            h.addEventListener('pointerleave', () => gsap.to(b, { left: x - 68, top: y - 95, duration: 2.4, ease: 'sine.inOut', delay: 1.2 }));
          }
        });
      },
    },
    snow: {
      art: ['snow-bg'],
      cam: [600, 1000, 1.04], drift: [600, 1060, 1.14],
      build(ctx) {
        const k = knight(ctx, { pose: 'walk', x: 840, y: 1300, h: 250, satchel: true }, 'walk');
        ctx.tl(gsap.timeline({ repeat: -1 }).to(k, { left: '+=170', duration: 3.4, ease: 'sine.inOut' }).set(k, { scaleX: -1 }).to(k, { left: '-=170', duration: 3.4, ease: 'sine.inOut' }).set(k, { scaleX: 1 }));
        ctx.add(S.particles('snow', 60, [0, -100, 1200, 1700], { size: [4, 10], dur: [6, 12] }));
        hero(ctx, 560, 1120, { size: 30, rest: true, tilt: 0 });
        hotspot(ctx, 600, 1206, 50, 'XII — her hour. A small crown is carved at noon.', 'Look at the sundial');
      },
    },
    gifts: {
      art: ['gifts-bg', '@k'],
      cam: [600, 1060, 1.04], drift: [600, 1000, 1.12],
      build(ctx) {
        ctx.slot('@k', () => knight(ctx, { pose: 'sit', x: 600, y: 1342, h: 340 }, 'idle'));
        ctx.add(S.particles('snow', 30, [0, -100, 1200, 1700], { size: [3, 8], dur: [7, 13] }));
        const ideas = [
          [280, 640, 'crown', 'A crown of stars — but she prefers the crowns she chooses.'],
          [920, 620, 'heart', 'A necklace — but she already wears a small violet heart.'],
          [250, 1000, 'sack', 'The finest buckwheat in all the northern realms. No.'],
          [950, 980, 'flowers', 'Flowers — the merchants refused his coin. Card declined.'],
        ];
        ideas.forEach(([x, y, kind, note], i) => {
          const el = document.createElement('div');
          el.className = 'thought thought-' + kind;
          el.style.cssText = `left:${x - 110}px;top:${y - 110}px`;
          el.innerHTML = THOUGHTS[kind] + '<svg class="strike" viewBox="0 0 220 220"><path d="M30,190 L190,30" /></svg>';
          ctx.add(el);
          ctx.tl(gsap.to(el, { y: -14, duration: rnd(2, 3), repeat: -1, yoyo: true, ease: 'sine.inOut', delay: i * 0.4 }));
          const h = hotspot(ctx, x, y, 100, note, 'Consider a gift');
          h.addEventListener('click', () => el.classList.add('struck'));
        });
      },
    },
    idea: {
      base: 'gifts',
      cam: [600, 1180, 1.32], drift: [600, 1160, 1.45],
      build(ctx) {
        ctx.slot('@k', () => knight(ctx, { pose: 'sit', x: 600, y: 1342, h: 340 }, 'idle'));
        ctx.add(S.particles('snow', 26, [0, -100, 1200, 1700], { size: [3, 8], dur: [7, 13] }));
        hero(ctx, 618, 1218, { size: 44, rest: true, tilt: 8 });
        const bloom = document.createElement('div');
        bloom.className = 'bloom';
        bloom.style.cssText = 'left:430px;top:1370px;width:110px;height:110px';
        bloom.innerHTML = S.pressedFlower(110).innerHTML;
        ctx.add(bloom);
        ctx.scrub = (tl, at, dur) => tl.fromTo(bloom, { scale: 0.1, opacity: 0, rotation: -40, transformOrigin: '50% 60%' }, { scale: 1, opacity: 1, rotation: 0, duration: dur * 0.6, ease: 'back.out(1.6)' }, at + dur * 0.2);
        ctx.add(S.particles('firefly', 6, [380, 1240, 240, 220], { size: [5, 8] }));
      },
    },
    desk: {
      w: 1800, h: 1800,
      art: ['desk-bg'],
      cam: [600, 1400, 1.6], drift: [650, 1370, 1.72],
      build(ctx) {
        buildDesk(ctx, { knight: true, book: true });
        // the drawing he is working on grows as the page is read
        const d = ctx.desk.drawing && ctx.desk.drawing.querySelector('img');
        if (d) {
          gsap.set(d, { clipPath: 'inset(0% 0% 64% 0%)' });
          ctx.scrub = (tl, at, dur) => tl.fromTo(d, { clipPath: 'inset(0% 0% 64% 0%)' }, { clipPath: 'inset(0% 0% 16% 0%)', duration: dur, ease: 'none' }, at);
          ctx.finish = () => gsap.set(d, { clipPath: 'inset(0% 0% 16% 0%)' });
        }
      },
    },
    birthday: {
      art: ['birthday-bg', '@fig', 'birthday-fg'],
      cam: [600, 1000, 1.0], drift: [600, 960, 1.08],
      build(ctx) {
        light(ctx, 'leaflight-warm', 0.22, 'screen');
        ctx.slot('@fig', () => figure(ctx, 'princess', 385, 760, 430, { light: null }));
        const cats = [['ginger', 920], ['grey', 1010], ['ink', 1100]].map(([k, x], i) => {
          const c = put(ctx, S.cat({ kind: k, pose: 'sit', x, y: 1560 + i * 6, w: 96 }));
          ctx.tl(gsap.to(c.querySelector('.cat-tail'), { rotation: -10 - i * 3, duration: 1.2 + i * 0.3, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
          return c;
        });
        ctx.add(S.particles('lantern', 18, [160, 520, 880, 300], { size: [10, 16] }));
        ctx.add(S.particles('petal', 18, [0, -100, 1200, 1700], { size: [8, 14], dur: [8, 14] }));
        hero(ctx, 470, 700, { size: 50, area: [300, 560, 600, 400] });
        flock(ctx, 5, [100, 300, 1000, 800], ['pale', 'sulphur', 'blue', 'copper']);
      },
    },
    gown: {
      base: 'birthday',
      cam: [600, 880, 1.5], drift: [600, 860, 1.6],
      build(ctx) {
        light(ctx, 'leaflight-warm', 0.22, 'screen');
        ctx.slot('@fig', () => figure(ctx, 'princess', 385, 760, 430, { light: null }));
        ctx.add(S.particles('petal', 12, [0, -100, 1200, 1700], { size: [8, 14], dur: [8, 14] }));
        hero(ctx, 690, 740, { size: 40, rest: true, tilt: -14 });
        // twenty-three lights, one for every winter, rising out of the snow
        const lights = document.createElement('div');
        lights.className = 'lights23';
        lights.style.cssText = 'left:0;top:0;width:1200px;height:1600px';
        const pts = [];
        for (let i = 0; i < 23; i++) {
          const a = Math.PI * (0.05 + (i / 22) * 0.9);
          pts.push([600 - Math.cos(a) * (250 + (i % 3) * 30), 1020 - Math.sin(a) * (300 + (i % 2) * 40)]);
        }
        pts.forEach(([x, y], i) => {
          const l = document.createElement('i');
          l.style.cssText = `left:${x - 9}px;top:${y - 9}px;--dl:${(-i * 0.37).toFixed(2)}s`;
          lights.appendChild(l);
        });
        ctx.add(lights);
        ctx.scrub = (tl, at, dur) => tl.fromTo(lights.children, { y: (i) => 1500 - pts[i][1], opacity: 0 }, { y: 0, opacity: 1, duration: dur * 0.6, stagger: dur * 0.012, ease: 'power2.out' }, at);
      },
    },
    letter: {
      art: ['letter-bg'],
      cam: [600, 1080, 1.1], drift: [600, 1100, 1.2],
      build(ctx) {
        light(ctx, 'leaflight-warm', 0.35);
        const l = document.createElement('div');
        l.className = 'letter';
        l.style.cssText = 'left:360px;top:980px;width:440px;height:290px';
        l.innerHTML = `<div class="letter-back"></div><div class="letter-sheet"><p>P.S. There is no buckwheat in this book.<br>I checked twice.</p></div><div class="letter-flap"></div><div class="letter-seal"></div>`;
        ctx.add(l);
        hero(ctx, 690, 920, { size: 48, rest: true, tilt: 10 });
        const h = hotspot(ctx, 580, 1130, 150, '', 'Open the letter');
        h.classList.add('hot-plain');
        h.addEventListener('click', () => l.classList.toggle('open'));
        ctx.add(S.particles('dust', 12, [300, 700, 600, 600], { size: [3, 6] }));
      },
    },
    kneel: {
      art: ['kneel-bg', '@fig', '@k', 'kneel-fg'],
      cam: [600, 980, 1.08], drift: [600, 940, 1.18],
      build(ctx) {
        light(ctx, 'leaflight-warm', 0.35);
        ctx.slot('@fig', () => figure(ctx, 'nymph', 690, 470, 440, { lightOp: 0.5 }));
        ctx.slot('@k', () => knight(ctx, { pose: 'kneel', x: 330, y: 1372, h: 360, holding: 'flower' }, 'idle'));
        sway(ctx, ctx.layer('kneel-fg'), { rot: 0.35, skew: 1.2, dur: 6 });
        hero(ctx, 560, 820, { size: 46, area: [420, 700, 400, 300] });
        flock(ctx, 4, [100, 300, 1000, 700]);
        ctx.add(S.particles('petal', 10, [0, -100, 1200, 1700], { size: [8, 12], dur: [9, 15] }));
      },
    },
  };

  // Floating gift ideas (Chapter VII)
  const THOUGHTS = {
    crown: `<svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="96" fill="#f3efe2" opacity=".82" stroke="#8d8a7c"/><path d="M50,140 L60,80 L85,110 L110,62 L135,110 L160,80 L170,140Z" fill="#e2c77a" stroke="#5b4520" stroke-width="3"/>${[60, 110, 160].map((x, i) => `<path d="M${x},${[80, 62, 80][i] - 16} l4,10 10,1 -8,7 3,10 -9,-6 -9,6 3,-10 -8,-7 10,-1Z" fill="#fff6cf" stroke="#b48a3c" stroke-width="1.5"/>`).join('')}</svg>`,
    heart: `<svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="96" fill="#f3efe2" opacity=".82" stroke="#8d8a7c"/><path d="M50,60 Q110,140 170,60" stroke="#9aa1a6" stroke-width="3" fill="none" stroke-dasharray="2 4"/><path d="M110,170 C70,140 70,110 92,106 C102,104 108,112 110,118 C112,112 118,104 128,106 C150,110 150,140 110,170Z" fill="#6e5185" stroke="#2d1f3a" stroke-width="3"/><circle cx="110" cy="106" r="6" fill="none" stroke="#9aa1a6" stroke-width="3"/></svg>`,
    sack: `<svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="96" fill="#f3efe2" opacity=".82" stroke="#8d8a7c"/><path d="M70,170 C50,120 70,90 90,80 L84,64 L136,64 L130,80 C150,90 170,120 150,170Z" fill="#c9ab76" stroke="#5b4520" stroke-width="3"/><path d="M84,74 h52" stroke="#5b4520" stroke-width="4"/><text x="110" y="132" text-anchor="middle" font-family="EB Garamond" font-style="italic" font-size="22" fill="#3b2a14">buckwheat</text></svg>`,
    flowers: `<svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="96" fill="#f3efe2" opacity=".82" stroke="#8d8a7c"/><path d="M110,180 L96,110 M110,180 L110,100 M110,180 L126,110" stroke="#3c5a2a" stroke-width="3"/>${[[96, 100], [110, 86], [126, 100], [102, 76], [120, 74]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#d98f86" stroke="#7a3b2e" stroke-width="2"/>`).join('')}<rect x="58" y="134" width="104" height="30" rx="3" fill="#fff" stroke="#9b2f3a" stroke-width="2" transform="rotate(-12 110 150)"/><text x="110" y="156" text-anchor="middle" font-family="EB Garamond" font-size="16" fill="#9b2f3a" transform="rotate(-12 110 150)">DECLINED</text></svg>`,
  };

  // The knight's desk, seen from above. Shared by the stage (prologue and
  // epilogue), the page in Chapter VIII, and the camera of the reveal.
  const SHEETS = [
    [150, 1010, 330, 430, -9, 'sketch:nymph'], [1000, 120, 300, 390, 7, 'sketch:beyond'], [1180, 700, 330, 430, 5, 'sketch:meeting'],
    [80, 120, 260, 340, -4, 'study:5'], [600, 1235, 300, 380, 3, 'sketch:birthday'], [1240, 1050, 210, 280, -6, 'manuscript'],
    [30, 520, 250, 320, 8, 'study:7'], [1520, 760, 240, 320, -10, 'sketch:wings'],
  ];
  function buildDesk(ctx, { knight = false, book = false } = {}) {
    const w = ctx.world;
    ctx.desk = {};
    SHEETS.forEach(([x, y, sw, sh, a, what]) => {
      const el = document.createElement('div');
      el.className = 'sheet';
      el.style.cssText = `left:${x}px;top:${y}px;width:${sw}px;height:${sh}px;transform:rotate(${a}deg)`;
      if (what.startsWith('sketch:')) {
        const k = what.slice(7);
        el.innerHTML = `<img data-src="assets/sketches/${k}.webp" alt="">` + (k === 'birthday' ? '<i class="unfinished"></i>' : '');
        el.classList.add('sheet-sketch');
        if (k === 'birthday') ctx.desk.drawing = el;
      } else if (what.startsWith('study:')) {
        el.innerHTML = `<img data-src="assets/chars/study${what.slice(6)}.webp" alt="">`;
        el.classList.add('sheet-study');
      } else {
        el.classList.add('sheet-text');
        el.innerHTML = `<p>Its flowers have opinions.</p><p>He apologised to the root.</p><p>She liked to know.</p><p>“Harmful and cunning.”</p><p class="x">a girl with autumn in her hair</p>`;
      }
      w.appendChild(el);
    });
    // a butterfly study, pinned under the candle
    const study = document.createElement('div');
    study.className = 'sheet sheet-bfly';
    study.style.cssText = 'left:1460px;top:1100px;width:200px;height:170px;transform:rotate(12deg)';
    study.innerHTML = S.butterflySVG('hero');
    w.appendChild(study);
    const wl = document.createElement('i');
    wl.className = 'scene-light desk-light';
    wl.style.cssText = 'background-image:url(assets/light/windowlight.webp)';
    w.appendChild(wl);
    // the shadowed edges of the desk lie under everything that moves
    const edge = document.createElement('i');
    edge.className = 'desk-edge';
    w.appendChild(edge);
    if (book && ctx.makeBook) ctx.desk.book = ctx.makeBook(w);
    if (knight) {
      const k = S.knightOverhead();
      k.style.cssText = 'left:150px;top:1200px;width:640px;height:640px';
      w.appendChild(k);
      ctx.desk.knight = k;
      const hand = k.querySelector('.ko-hand');
      ctx.tl(gsap.timeline({ repeat: -1 })
        .to(hand, { x: 10, y: -6, duration: 0.22, ease: 'sine.inOut' }).to(hand, { x: -6, y: 4, duration: 0.2, ease: 'sine.inOut' })
        .to(hand, { x: 14, y: 2, duration: 0.24, ease: 'sine.inOut' }).to(hand, { x: 0, y: 0, duration: 0.3, ease: 'sine.inOut' })
        .to(hand, { x: 4, y: -2, duration: 0.8 }));
      ctx.tl(gsap.to(k.querySelector('.ko-helm'), { rotation: 2, svgOrigin: '280 300', duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
    }
    hotspot(ctx, 330, 860, 90, '“Forest paths will show the way to a forgotten bear.” — from a book the knight keeps on this desk.', 'Look at the little blue bear');
    // the flickering candle goes last: anything large drawn over a moving thing must be kept apart in memory
    put(ctx, S.flame({ x: 1420, y: 430, w: 170, top: true }));
  }

  window.Scenes = { SCENES, FIGURES, SHEETS, buildDesk, figure, hero };
})();
