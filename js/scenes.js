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
  // A small pool of light at a painted source. Its intensity and footprint
  // change independently of the still plate, even when the camera is at rest.
  function radiance(ctx, x, y, width, height, duration = 4, color = '#ffce74') {
    const el = document.createElement('i');
    el.className = 'radiance';
    el.style.cssText = `left:${x - width / 2}px;top:${y - height / 2}px;width:${width}px;height:${height}px;--light:${color}`;
    ctx.add(el);
    ctx.tl(gsap.fromTo(el, { opacity: .08, scale: .84 }, {
      opacity: .41, scale: 1.09, duration, ease: 'sine.inOut', repeat: -1, yoyo: true,
    }));
    return el;
  }
  function detail(ctx, name, x, y, width) {
    const img = document.createElement('img');
    img.dataset.src = 'assets/plates/' + name + '.webp';
    img.className = 'detail ' + name;
    img.alt = '';
    img.draggable = false;
    img.style.cssText = `left:${x}px;top:${y}px;width:${width}px`;
    return ctx.add(img);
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

  function winterGarden(ctx) {
    put(ctx, document.createElement('i'), 'skirt-shadow');
    figure(ctx, 'princess', 358, 505, 484, { light: null });
    radiance(ctx, 268, 216, 330, 360, 2.3);
    radiance(ctx, 735, 338, 260, 310, 1.8);
    ctx.add(S.particles('petal', 14, [0, -100, 1200, 1800], { size: [9, 16], dur: [8, 14] }));
  }

  // ------------------------------------------------------------ scenes
  const SCENES = {
    frame: {
      cam: [600, 760, 1], drift: [600, 815, 1.07],
      build(ctx) {
        radiance(ctx, 586, 555, 490, 780, 3.8);
        hero(ctx, 335, 485, { size: 90, area: [280, 390, 555, 595] });
        ctx.add(S.particles('firefly', 10, [280, 420, 640, 700], { size: [5, 9] }));
        hotspot(ctx, 600, 760, 120, '“Do you see the light in the darkness, reaching out to you?” — a line from a book the knight keeps on his desk.', 'Look into the painting');
      },
    },
    beyond: {
      cam: [600, 773, 1], drift: [600, 892, 1.04],
      build(ctx) {
        const birds = document.createElement('div');
        birds.className = 'birds';
        // The lead bird catches the updraft first. Each follower alternates
        // a short burst of wing beats with a longer glide.
        birds.innerHTML = [[180, 36], [133, 15], [117, 56], [74, 0], [48, 75]].map(([x, y]) =>
          `<svg viewBox="0 0 36 24" aria-hidden="true" style="left:${x}px;top:${y}px;width:42px;height:28px;fill:#30362d">
            <path d="M11 14Q17 11 21 12L25 14L20 15L12 18L14 15Z"/>
            <path class="pinions" d="M18 14Q11 3 0 3Q7 6 15 15L19 15Q25 6 36 2Q24 3 18 14"/>
          </svg>`).join('');
        birds.style.cssText = 'left:-260px;top:329px';
        ctx.add(birds);
        ctx.tl(gsap.fromTo(birds, { x: 0 }, { x: 1700, y: -120, duration: 38, repeat: -1, ease: 'none' }).progress(0.38));
        birds.querySelectorAll('.pinions').forEach((wing, i) => {
          const beat = gsap.timeline({ repeat: -1, repeatDelay: rnd(1, 2.6), delay: i * 0.18 });
          beat.to(wing, { scaleY: -0.6, svgOrigin: '18 14', duration: rnd(.22, .32),
            repeat: 5, yoyo: true, ease: 'sine.inOut' });
          ctx.tl(beat);
        });
        hero(ctx, 600, 1090, { size: 58, area: [340, 800, 440, 310] });
        ctx.add(S.particles('dust', 14, [420, 760, 360, 460], { size: [3, 6] }));
      },
    },
    nymph: {
      cam: [600, 644, 1], drift: [582, 678, 1.04],
      build(ctx) {
        figure(ctx, 'nymph', 265, 278, 670, { lightOp: .24 });
        const ferns = detail(ctx, 'bracken', -100, 880, 1400);
        ctx.tl(gsap.to(ferns, { skewX: 1.3, transformOrigin: '50% 100%', duration: 4.5, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
        hero(ctx, 470, 264, { size: 78, rest: true, tilt: 12 });
        ctx.add(S.particles('rain', 68, [0, 0, 1200, 1600], { dur: [.75, 1.3] }));
        const rip = document.createElement('div');
        rip.className = 'ripples';
        rip.style.cssText = 'left:230px;top:1260px;width:650px;height:115px';
        rip.innerHTML = '<i></i><i></i><i></i>';
        ctx.add(rip);
      },
    },
    hollow: {
      cam: [560, 813, 1], drift: [542, 834, 1.04],
      build(ctx) {
        radiance(ctx, 390, 380, 430, 530);
        hero(ctx, 738, 300, { size: 71, rest: true, tilt: 45 });
        ctx.add(S.particles('firefly', 12, [200, 600, 800, 800], { size: [5, 9] }));
        hotspot(ctx, 430, 524, 122, 'Pink Cloud — the oldest poems of all. The wind has been asking for years.', 'Look at the rolled poems');
        hotspot(ctx, 151, 1208, 89, 'Her lipstick. She never leaves her hollow without it.', 'Look at the root');
      },
    },
    road: {
      cam: [600, 835, 1], drift: [632, 901, 1.09],
      build(ctx) {
        radiance(ctx, 822, 660, 530, 300, 4.9);
        ctx.add(S.particles('leaf', 6, [70, 0, 580, 1600], { size: [8, 15], dur: [8, 15] }));
        ctx.add(S.particles('dust', 12, [380, 1100, 500, 220], { size: [3, 7] }));
      },
    },
    edge: {
      cam: [600, 732, 1], drift: [628, 745, 1.05],
      build(ctx) {
        // The butterfly settles on the rim of the helm between flights.
        const b = hero(ctx, 796, 345, { size: 83, tilt: -12 });
        const flight = gsap.timeline({ repeat: -1, repeatDelay: 2.5 });
        flight.to(b, { x: -95, y: -100, rotation: -24, duration: 1.1, ease: 'sine.inOut' })
          .to(b, { x: -350, y: 125, rotation: -12, duration: 2.8, ease: 'sine.inOut' })
          .to(b, { x: -196, y: 37, rotation: 32, duration: 2.4, ease: 'sine.inOut' })
          .to(b, { x: 0, y: 0, rotation: 0, duration: 1.8, ease: 'sine.inOut' });
        ctx.tl(flight);
        ctx.add(S.particles('leaf', 8, [600, 400, 600, 900], { size: [10, 16], dur: [7, 12] }));
        hotspot(ctx, 285, 877, 96, '“He had no weapons — is that why he earned trust?” — a question from a book the knight keeps. This is his answer.', 'Look at the sword');
      },
    },
    meeting: {
      cam: [595, 437, 1], drift: [605, 488, 1.035],
      build(ctx) {
        radiance(ctx, 592, 224, 520, 470);
        hero(ctx, 615, 485, { size: 65, area: [365, 355, 340, 210] });
        ctx.add(S.particles('dust', 23, [240, 150, 700, 1080], { size: [4, 8] }));
      },
    },
    languages: {
      cam: [600, 746, 1], drift: [608, 799, 1.06],
      build(ctx) {
        radiance(ctx, 530, 526, 480, 310);
        const words = ['hola', 'привет', 'hello', '¿y tu día?', 'как прошёл день?', 'how was your day?', 'доброе утро', 'buenas noches', 'thank you', 'спасибо'];
        const wrap = document.createElement('div');
        wrap.className = 'words';
        wrap.style.cssText = 'left:156px;top:392px;width:855px;height:840px';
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
      contain: true,
      cam: [600, 800, 1], drift: [600, 800, 1],
      build(ctx) {
        const names = ['Becoming', 'Roots', 'May', 'Constancy', 'Floral Fragrance', 'Faith', 'Neglected Garden', 'Sea', 'Pink Cloud'];
        const wrap = document.createElement('div');
        wrap.className = 'herb-labels';
        names.forEach((name, i) => {
          const label = document.createElement('span');
          label.className = 'ink-label herb';
          label.style.cssText = `left:${i % 3 * 400}px;top:${[411, 881, 1415][Math.floor(i / 3)]}px`;
          label.textContent = name;
          wrap.appendChild(label);
        });
        ctx.add(wrap);
        ctx.scrub = (tl, at, dur) => tl.fromTo(wrap.querySelectorAll('.herb'), { clipPath: 'inset(0 100% 0 0)', opacity: 0.2 }, { clipPath: 'inset(0 0% 0 0)', opacity: 1, stagger: dur / 12, duration: dur / 5, ease: 'power1.out' }, at);
        hero(ctx, 1010, 238, { size: 86, rest: true, tilt: -20 });
        hotspot(ctx, 998, 1060, 100, 'Pink Cloud: where it began. Some of these flowers were planted long ago.', 'Look at the pink cloud');
      },
    },
    doorstep: {
      cam: [600, 714, 1], drift: [590, 764, 1.025],
      build(ctx) {
        radiance(ctx, 593, 355, 295, 334, 1.7);
        hero(ctx, 596, 466, { size: 71, rest: true, tilt: 10 });
        ctx.add(S.particles('firefly', 8, [300, 800, 700, 500], { size: [5, 8] }));
        hotspot(ctx, 995, 894, 105, 'A sleeping blue bear, made of stone and moss. The bear will wait. Patiently.', 'Look at the blue stone');
        hotspot(ctx, 166, 935, 100, 'Every dish clean. Not even in a forest.', 'Look at the dishes');
      },
    },
    hearth: {
      cam: [600, 918, 1], drift: [600, 936, 1.03],
      build(ctx) {
        // Warm reflections follow the fire rather than pulsing in unison.
        S.campfire(ctx);
        radiance(ctx, 609, 1010, 595, 496, .39, '#ff912b');
        radiance(ctx, 340, 554, 202, 243, .32, '#ff9238');
        radiance(ctx, 860, 700, 225, 352, .43, '#ff8722');
        ctx.add(S.particles('spark', 26, [527, 929, 170, 206], { size: [4, 8], dur: [1, 2.5] }));
        ctx.add(S.particles('steam', 9, [553, 688, 113, 135], { size: [40, 74], dur: [2.4, 4] }));
        hotspot(ctx, 594, 1344, 99, 'Buckwheat. Again.', 'Look at the bowl');
      },
    },
    wings: {
      cam: [600, 582, 1], drift: [600, 610, 1.04],
      build(ctx) {
        const left = radiance(ctx, 292, 470, 500, 493, 2.2);
        const right = radiance(ctx, 914, 470, 500, 493, 2.2);
        ctx.scrub = (tl, at, dur) => tl.fromTo([left, right], { x: i => i ? -284 : 284 }, { x: 0, duration: dur, ease: 'sine.out' }, at);
        hero(ctx, 420, 500, { size: 93, area: [200, 300, 800, 600] });
        flock(ctx, 8, [90, 195, 940, 930]);
        ctx.add(S.particles('firefly', 23, [110, 140, 985, 1070], { size: [6, 14] }));
      },
    },
    stems: {
      cam: [600, 635, 1], drift: [600, 644, 1.04],
      build(ctx) {
        ctx.add(S.particles('bokeh', 10, [0, 0, 1200, 1200], { size: [40, 110], dur: [10, 18] }));
        const rest = [
          [301, 442, 'sulphur', 'The warrior', 'One was bold as a warrior.', -10],
          [415, 821, 'pale', 'The fern', 'One was shy as a fern.', 30],
          [821, 372, 'hero', 'The restless one', 'One would not hold still for anything.', 0],
          [969, 519, 'copper', 'The secret one', 'One landed only when no one was looking.', 14],
        ];
        rest.forEach(([x, y, v, name, note, tilt], i) => {
          const b = S.butterfly({ variant: v, size: 185, x: x - 92, y: y - 112 });
          put(ctx, b);
          if (i === 2) ctx.tl(S.animateButterfly(b, { area: [590, 132, 254, 201] }));
          else ctx.tl(S.animateButterfly(b, { rest: true, tilt }));
          const h = hotspot(ctx, x, y - 40, 96, `${name}. ${note}`, `Look at the ${name.toLowerCase()}`);
          if (i === 3 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            // she takes off when you come close, and comes back when you look away
            h.addEventListener('pointerenter', () => gsap.to(b, { left: x + 160, top: y - 360, duration: 1.2, ease: 'power2.out' }));
            h.addEventListener('pointerleave', () => gsap.to(b, { left: x - 92, top: y - 112, duration: 2.4, ease: 'sine.inOut', delay: 1.2 }));
          }
        });
      },
    },
    snow: {
      cam: [600, 663, 1], drift: [577, 693, 1.045],
      build(ctx) {
        radiance(ctx, 257, 568, 185, 185);
        ctx.add(S.particles('snow', 60, [0, -100, 1200, 1700], { size: [4, 10], dur: [6, 12] }));
        hero(ctx, 309, 510, { size: 57, rest: true, tilt: 0 });
        hotspot(ctx, 251, 601, 111, 'XII — her hour. A small crown is carved at noon.', 'Look at the sundial');
      },
    },
    gifts: {
      cam: [600, 660, 1], drift: [612, 725, 1.05],
      build(ctx) {
        ctx.add(S.particles('snow', 30, [0, -100, 1200, 1700], { size: [3, 8], dur: [7, 13] }));
        const ideas = [
          [205, 399, 'crown', 'A crown of stars — but she prefers the crowns she chooses.'],
          [982, 372, 'heart', 'A necklace — but she already wears a small violet heart.'],
          [215, 987, 'sack', 'The finest buckwheat in all the northern realms. No.'],
          [974, 965, 'flowers', 'Flowers — the merchants refused his coin. Card declined.'],
        ];
        ideas.forEach(([x, y, kind, note], i) => {
          const el = document.createElement('div');
          el.className = 'thought thought-' + kind;
          el.style.cssText = `left:${x - 110}px;top:${y - 110}px`;
          el.innerHTML = `<img data-src="assets/plates/${kind}.webp" alt="">` + '<svg class="strike" viewBox="0 0 220 220"><path d="M30,190 L190,30" /></svg>';
          ctx.add(el);
          ctx.tl(gsap.to(el, { y: -14, duration: rnd(2, 3), repeat: -1, yoyo: true, ease: 'sine.inOut', delay: i * 0.4 }));
          const h = hotspot(ctx, x, y, 100, note, 'Consider a gift');
          h.addEventListener('click', () => el.classList.add('struck'));
        });
      },
    },
    idea: {
      cam: [600, 810, 1], drift: [570, 835, 1.09],
      build(ctx) {
        ctx.add(S.particles('snow', 32, [0, -100, 1200, 1800], { size: [3, 8], dur: [7, 13] }));
        hero(ctx, 654, 900, { size: 135, rest: true, tilt: 11 });
        radiance(ctx, 284, 784, 445, 440, 3.1);
        ctx.add(S.particles('firefly', 8, [152, 588, 416, 392], { size: [7, 13] }));
      },
    },
    desk: {
      w: 1800, h: 1800,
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
      cam: [600, 806, 1], drift: [610, 820, 1.04],
      build(ctx) {
        winterGarden(ctx);
        detail(ctx, 'cats', 790, 1050, 298);
        hero(ctx, 460, 478, { size: 80, area: [245, 244, 615, 210] });
        flock(ctx, 6, [115, 225, 910, 751], ['pale', 'sulphur', 'blue', 'copper']);
      },
    },
    gown: {
      plate: 'birthday',
      cam: [600, 730, 1.45], drift: [600, 748, 1.54],
      build(ctx) {
        winterGarden(ctx);
        hero(ctx, 699, 624, { size: 55, rest: true, tilt: -14 });
        // twenty-three lights, one for every winter, rising out of the snow
        const lights = document.createElement('div');
        lights.className = 'lights23';
        lights.style.cssText = 'left:0;top:0;width:1200px;height:1600px';
        const pts = [];
        for (let i = 0; i < 23; i++) {
          const a = Math.PI * (0.05 + (i / 22) * 0.9);
          pts.push([600 - Math.cos(a) * (250 + (i % 3) * 30), 815 - Math.sin(a) * (412 + (i % 2) * 40)]);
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
      cam: [600, 767, 1], drift: [600, 790, 1.09],
      build(ctx) {
        radiance(ctx, 625, 176, 640, 420);
        const l = document.createElement('div');
        l.className = 'letter';
        l.style.cssText = 'left:287px;top:608px;width:626px;height:350px';
        l.innerHTML = `<img data-src="assets/plates/letter-sealed.webp" alt="">
          <div class="letter-sheet"><p>P.S. There is no buckwheat in this book.<br>I checked twice.</p></div>`;
        ctx.add(l);
        hero(ctx, 817, 525, { size: 75, rest: true, tilt: 10 });
        const h = hotspot(ctx, 600, 807, 152, '', 'Open the letter');
        h.classList.add('hot-plain');
        h.style.left = '285px';
        h.style.width = '630px';
        h.addEventListener('click', () => {
          const open = l.classList.toggle('open');
          h.setAttribute('aria-label', open ? 'Close the letter' : 'Open the letter');
          h.setAttribute('aria-expanded', String(open));
        });
        ctx.add(S.particles('dust', 12, [300, 700, 600, 600], { size: [3, 6] }));
      },
    },
    kneel: {
      cam: [600, 502, 1], drift: [610, 544, 1.035],
      build(ctx) {
        radiance(ctx, 645, 309, 425, 520);
        hero(ctx, 650, 422, { size: 72, area: [476, 230, 237, 220] });
        flock(ctx, 4, [100, 300, 1000, 700]);
        ctx.add(S.particles('petal', 10, [0, -100, 1200, 1700], { size: [8, 12], dur: [9, 15] }));
      },
    },
  };

  // The knight's desk, seen from above. Shared by the stage (prologue and
  // epilogue), the page in Chapter VIII, and the camera of the reveal.
  const SHEETS = [
    [150, 1010, 330, 430, -9, 'sketch:nymph'], [900, 72, 300, 390, 7, 'sketch:beyond'], [1180, 628, 330, 430, 5, 'sketch:meeting'],
    [80, 58, 260, 340, -4, 'study:5'], [600, 1235, 300, 380, 3, 'sketch:birthday'], [1190, 885, 210, 280, -6, 'manuscript'],
    [442, 425, 250, 320, 8, 'study:7'], [1475, 654, 240, 320, -10, 'sketch:wings'],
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
    study.style.cssText = 'left:1434px;top:951px;width:200px;height:170px;transform:rotate(12deg)';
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
      k.style.cssText = 'left:280px;top:1200px;width:650px;height:650px';
      w.appendChild(k);
      ctx.desk.knight = k;
      // The elbow leads each mark. The smaller wrist movement follows,
      // pivoting the nib across the sketch without stretching the fingers.
      const arm = k.querySelector('.ko-arm'), hand = k.querySelector('.ko-hand');
      const write = gsap.timeline({ repeat: -1, repeatDelay: 0.7, defaults: { ease: 'sine.inOut' } });
      for (const [reach, tilt, duration] of [[2, -4, .28], [-1, 2, .23], [2.6, -3, .32], [0, 0, .52]]) {
        write.to(arm, { rotation: reach, duration }).to(hand, { rotation: tilt, duration }, '<0.04');
      }
      ctx.tl(write);
    }
    hotspot(ctx, 330, 860, 90, '“Forest paths will show the way to a forgotten bear.” — from a book the knight keeps on this desk.', 'Look at the little blue bear');
    // the flickering candle goes last: anything large drawn over a moving thing must be kept apart in memory
    put(ctx, S.candle(1420, 357, 170));
  }

  window.Scenes = { SCENES, FIGURES, SHEETS, buildDesk, figure, hero };
})();
