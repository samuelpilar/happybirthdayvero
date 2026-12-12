/* The book: binding, page turns, the knight's desk, the closing, and everything
   that has to happen between one page and the next. */
(function () {
  'use strict';
  if (!window.gsap) return;
  // Plain 2D transforms: forcing every moving thing onto its own graphics layer exhausts a phone's memory.
  gsap.config({ force3D: false });

  const S = window.Sprites, SC = window.Scenes;
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const E = (ease) => (RM ? 'steps(1)' : ease);
  const $ = (s, r = document) => r.querySelector(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

  const stage = $('#stage'), table = $('#table'), bookEl = $('#book'), cineEl = $('#cinema');
  const deskSurface = $('.desk-surface'), hint = $('#hint'), ded = $('#dedication');
  const folioEl = $('#folio'), announceEl = $('#announce');

  // ------------------------------------------------------------ the manuscript
  const PAGES = [...document.querySelectorAll('#manuscript > article')].map((a, i) => ({
    i, node: a, scene: a.dataset.scene, kind: a.dataset.kind || 'text',
    chapter: a.dataset.chapter || '', title: a.dataset.title || '', run: a.dataset.run || '',
  }));
  const N = PAGES.length;
  let chap = '', chapTitle = '';
  PAGES.forEach((p) => { if (p.chapter) { chap = p.chapter; chapTitle = p.title; } p.ch = chap; p.chTitle = chapTitle; });
  const DESK = PAGES.findIndex((p) => p.scene === 'desk');

  // ------------------------------------------------------------ state rebuilt on resize
  let L = null;            // layout
  let leaves = [];         // leaf elements
  let tl = null;
  let stops = [], segs = [], curSeg = null, curStop = null, curView = -2;
  let cine = null;         // cinema scene
  let hero = null;         // the butterfly that lives on the cover
  let gift = null;
  const allScenes = new Set();
  let deskSrc;

  // ------------------------------------------------------------ scenes
  function createScene(key, opts = {}) {
    const def = SC.SCENES[key];
    const W = def.w || 1200, H = def.h || 1600;
    const el = document.createElement('div');
    el.className = 'scene scene-' + key;
    const world = document.createElement('div');
    world.className = 'world';
    world.style.width = W + 'px';
    world.style.height = H + 'px';
    el.appendChild(world);
    // Only the desk needs a separate low-memory texture on narrow screens.
    const plate = document.createElement('img');
    plate.alt = '';
    plate.draggable = false;
    plate.className = 'layer';
    plate.dataset.src = key === 'desk' ? deskSrc : 'assets/plates/' + (def.plate || key) + '.webp';
    world.appendChild(plate);
    const ctx = {
      world, hot: [], tls: [], key, makeBook: opts.makeBook,
      tl(t) { t.pause(); this.tls.push(t); return t; },
      add(e) { this.world.appendChild(e); return e; },
    };
    def.build(ctx);
    const sc = {
      key, def, el, world, ctx, W, H,
      cam: { cx: def.cam[0], cy: def.cam[1], z: def.cam[2] },
      cw: 0, ch: 0, live: false, loaded: false,
    };
    allScenes.add(sc);
    return sc;
  }
  function camXform(sc, cam, cw, ch) {
    // Never crop a row of specimens on a short phone page.
    if (sc.def.contain) {
      const s = Math.min(cw / sc.W, ch / sc.H) * .96;
      return { s, tx: (cw - sc.W * s) / 2, ty: (ch - sc.H * s) / 2 };
    }
    const s = Math.max(cw / sc.W, ch / sc.H) * cam.z;
    const tx = clamp(cw / 2 - cam.cx * s, cw - sc.W * s, 0);
    const ty = clamp(ch / 2 - cam.cy * s, ch - sc.H * s, 0);
    return { s, tx, ty };
  }
  function applyCam(sc) {
    if (!sc.cw) return;
    const { s, tx, ty } = camXform(sc, sc.cam, sc.cw, sc.ch);
    sc.world.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${s.toFixed(5)})`;
  }
  function fitScene(sc, cw, ch) { sc.cw = cw; sc.ch = ch; applyCam(sc); }
  function setLive(sc, on) {
    if (!sc || sc.live === on) return;
    sc.live = on;
    sc.el.classList.toggle('is-live', on);
    if (on) loadScene(sc);
    if (RM) return;
    sc.ctx.tls.forEach((t) => (on ? t.play() : t.pause()));
  }
  // Release the pictures of pages far from the reader, so that a long read does not fill a phone's memory.
  function unloadScene(sc) {
    if (!sc || !sc.loaded) return;
    sc.loaded = false;
    sc.el.querySelectorAll('img[src]').forEach((i) => { i.dataset.src = i.getAttribute('src'); i.removeAttribute('src'); });
  }
  function loadScene(sc) {
    if (!sc || sc.loaded) return;
    sc.loaded = true;
    sc.el.querySelectorAll('img[data-src]').forEach((i) => { i.src = i.dataset.src; i.removeAttribute('data-src'); });
  }
  function killScene(sc) {
    sc.ctx.tls.forEach((t) => t.kill());
    allScenes.delete(sc);
  }

  // ------------------------------------------------------------ page faces
  function pageEl(cls) {
    const d = document.createElement('div');
    d.className = 'page ' + cls;
    d.innerHTML = '<div class="paper"></div>';
    return d;
  }
  const folio = (p) => (p.kind === 'title' ? '' : `<footer class="folio">${p.i + 1}</footer>`);
  function dropInitial(p) {
    if (!p) return;
    const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    const node = walker.nextNode();
    if (!node) return;
    const m = node.data.match(/^(\s*[“"‘']?)(\p{L})/u);
    if (!m) return;
    const span = document.createElement('span');
    span.className = 'initial';
    span.textContent = m[1].trim() + m[2];
    node.data = node.data.slice(m[0].length);
    p.insertBefore(span, node);
  }
  function textBlock(p) {
    const wrap = document.createElement('div');
    wrap.className = 'text';
    if (p.kind === 'title') {
      wrap.innerHTML = p.node.innerHTML;
      const sub = wrap.querySelector('.t-sub');
      if (sub) sub.insertAdjacentHTML('afterend', `<div class="orn">${S.sprig(150)}</div>`);
      const h = wrap.querySelector('h1');
      if (h) { const d = document.createElement('p'); d.className = h.className; d.innerHTML = h.innerHTML; d.setAttribute('role', 'heading'); d.setAttribute('aria-level', '1'); h.replaceWith(d); }
      return wrap;
    }
    if (p.run && L.single) wrap.insertAdjacentHTML('beforeend', `<p class="run">${p.run}</p>`);
    if (p.chapter) wrap.insertAdjacentHTML('beforeend', `<h2 class="chap"><span class="num">Chapter ${p.chapter}</span><span class="title">${p.title}</span></h2>`);
    const body = document.createElement('div');
    body.className = 'body';
    body.innerHTML = p.node.innerHTML;
    dropInitial(body.querySelector('p'));
    wrap.appendChild(body);
    wrap.insertAdjacentHTML('beforeend', `<div class="orn">${S.sprig(140)}</div>`);
    return wrap;
  }
  function artPage(p, sc) {
    const pg = pageEl('page-art');
    const art = document.createElement('div');
    art.className = 'art';
    art.appendChild(sc.el);
    pg.appendChild(art);
    pg.insertAdjacentHTML('beforeend', folio(p));
    return { pg, art };
  }
  function textPage(p) {
    const pg = pageEl('page-text' + (p.chapter ? ' is-chapter' : '') + (p.kind === 'title' ? ' page-title' : ''));
    if (p.run) pg.insertAdjacentHTML('beforeend', `<p class="run">${p.run}</p>`);
    pg.appendChild(textBlock(p));
    pg.insertAdjacentHTML('beforeend', folio(p));
    return pg;
  }
  function singlePage(p, sc) {
    const pg = pageEl('page-single' + (p.chapter ? ' is-chapter' : '') + (p.kind === 'title' ? ' page-title' : ''));
    const art = document.createElement('div');
    art.className = 'art';
    art.appendChild(sc.el);
    pg.appendChild(art);
    pg.appendChild(textBlock(p));
    pg.insertAdjacentHTML('beforeend', folio(p));
    return { pg, art };
  }
  const EMBLEM = `<svg viewBox="0 0 120 96" aria-hidden="true"><g fill="none" stroke="#e2c77a" stroke-width="1.7" stroke-linejoin="round">
    <path d="M60,48 C42,20 14,6 6,16 C0,26 12,44 60,52Z"/><path d="M60,48 C78,20 106,6 114,16 C120,26 108,44 60,52Z"/>
    <path d="M60,52 C30,50 18,64 24,78 C30,88 46,84 60,58Z"/><path d="M60,52 C90,50 102,64 96,78 C90,88 74,84 60,58Z"/>
    <path d="M22,12 C14,10 8,14 8,20 M98,12 C106,10 112,14 112,20" stroke-width="3.2"/>
    <circle cx="32" cy="68" r="5"/><circle cx="88" cy="68" r="5"/><path d="M59,36 C55,26 50,22 46,20 M61,36 C65,26 70,22 74,20"/></g>
    <ellipse cx="60" cy="54" rx="2.6" ry="13" fill="#e2c77a"/><circle cx="60" cy="38" r="3" fill="#e2c77a"/></svg>`;
  // A gilt sprig, reflected around the four corners of the binding.
  const sprig = `<svg viewBox="0 0 120 120" aria-hidden="true">
    <g stroke="currentColor" fill="none" stroke-width="1.2">
      <path d="M10 111Q5 62 22 38Q48 3 112 10M15 15Q42 29 46 46"/>
      <path d="M12 77Q32 66 31 45M59 15Q62 31 86 25"/>
    </g>
    <g fill="currentColor">
      <path d="M15 15Q37 12 34 30Q16 33 15 15M12 72Q1 58 13 46Q19 58 12 72
        M12 94Q13 78 27 76Q25 90 12 94M26 61Q21 46 32 42Q36 51 26 61
        M35 25Q38 9 55 10Q50 21 35 25M69 12Q83 9 89 19Q74 21 69 12
        M95 10Q106 1 116 9Q105 16 95 10M10 113Q7 99 21 94Q21 106 10 113"/>
      <circle cx="88" cy="25" r="3"/><circle cx="35" cy="69" r="2"/>
      <path d="M63 46q1 8 6 9q-5 1-6 9q-1-8-6-9q5-1 6-9"/>
    </g>
    <g transform="translate(46 46)" fill="#f5df9c">
      ${Array.from({length: 6}, (_, i) => `<path transform="rotate(${i*60})" d="M0 -3C-12 -13 6 -23 5 -12Q5 -7 0 -3"/>`).join('')}
      <circle r="3" fill="#c68c38"/>
    </g>
  </svg>`;
  function coverPage() {
    const pg = pageEl('page-cover');
    pg.insertAdjacentHTML('beforeend', `<i class="spine"></i><div class="frame">${sprig.repeat(4)}</div>
      <div class="cv"><p class="cv-small">A Tale in Ten Chapters</p>
      <p class="cv-title" role="heading" aria-level="1">The Princess<br>of the Butterfly<br>Woods</p>
      <div class="cv-emblem">${EMBLEM}</div><p class="cv-year">MMXXVI</p></div>`);
    return pg;
  }
  const blankPage = () => pageEl('page-blank');
  const endPaper = () => pageEl('page-endpaper');

  function face(cls, content) {
    const f = document.createElement('div');
    f.className = 'face ' + cls;
    f.appendChild(content);
    f.insertAdjacentHTML('beforeend', '<i class="shade"></i>');
    return f;
  }

  // ------------------------------------------------------------ layout
  function computeLayout() {
    const vw = window.innerWidth, vh = window.innerHeight;
    const spread = vw >= 900 && vw / vh >= 1.15;
    const ui = spread ? 64 : 70;
    let pw, ph;
    if (spread) {
      ph = Math.min(vh - ui - 34, (vw * 0.92) / 2 / 0.7);
      pw = ph * 0.7;
    } else {
      pw = Math.min(vw - 20, Math.max(640, (vh - ui - 14) * 0.62));
      ph = Math.min(vh - ui - 14, pw * 2.05);
      if (ph / pw < 1.25) pw = ph / 1.25;
    }
    pw = Math.round(pw); ph = Math.round(ph);
    const bw = spread ? pw * 2 : pw;
    const bx = Math.round((vw - bw) / 2), by = Math.round(Math.max(8, (vh - ui - ph) / 2 + 6));
    const fs = spread ? clamp(pw * 0.036, 14, 21) : clamp(pw * 0.046, 14.5, pw > 600 ? 22 : 19);
    const Zc = spread ? 0.62 : 0.72;
    // a phone: smaller pictures and fewer particles
    const phone = !spread && Math.min(vw, vh) < 700;
    return { vw, vh, spread, single: !spread, phone, pw, ph, bw, bx, by, fs, Zc, cx: bx + bw / 2, cy: by + ph / 2, closedX: spread ? -pw / 2 : 0, coverX: spread ? pw : 0 };
  }

  // ------------------------------------------------------------ build the book
  function build() {
    L = computeLayout();
    S.lite = L.phone;
    deskSrc = (L.phone ? 'assets/art/m/' : 'assets/art/') + 'desk-bg.webp?v=558f182';
    bookEl.innerHTML = '';
    bookEl.className = L.single ? 'single' : 'spread';
    bookEl.style.cssText = `left:${L.bx}px;top:${L.by}px;--pw:${L.pw}px;--ph:${L.ph}px;--fs:${L.fs}px;perspective:${Math.round(L.pw * 4.4)}px`;
    bookEl.insertAdjacentHTML('beforeend', '<i class="shadow"></i>');
    buildStageDesk();
    table.style.transformOrigin = `${L.cx}px ${L.cy}px`;
    leaves = [];
    for (let k = 0; k <= N; k++) {
      const leaf = document.createElement('div');
      leaf.className = 'leaf';
      leaf.style.zIndex = 200 - k;
      let front, back;
      if (L.spread) {
        front = k === 0 ? coverPage() : textPage(PAGES[k - 1]);
        if (k < N) {
          const p = PAGES[k];
          p.sc = createScene(p.scene, p.scene === 'desk' ? { makeBook: (w) => deskBook(w, false) } : {});
          const r = artPage(p, p.sc);
          back = r.pg; p.art = r.art; p.face = r.pg; p.leaf = k;
        } else back = endPaper();
      } else {
        if (k === 0) front = coverPage();
        else {
          const p = PAGES[k - 1];
          p.sc = createScene(p.scene, p.scene === 'desk' ? { makeBook: (w) => deskBook(w, false) } : {});
          const r = singlePage(p, p.sc);
          front = r.pg; p.art = r.art; p.face = r.pg; p.leaf = k;
        }
        back = k === 0 ? endPaper() : blankPage();
      }
      leaf.appendChild(face('front', front));
      leaf.appendChild(face('back', back));
      leaf.shades = leaf.querySelectorAll('.shade');
      bookEl.appendChild(leaf);
      leaves.push(leaf);
    }
    // the cover's butterfly and the gift that will appear at the end
    hero = S.butterfly({ variant: 'hero', size: Math.round(L.pw * 0.17), x: 0, y: 0 });
    hero.id = 'heroFly';
    bookEl.appendChild(hero);
    hero.flapRest = gsap.timeline({ repeat: -1, repeatDelay: 2.2, paused: true })
      .to(hero.querySelectorAll('.wing'), { scaleX: 0.25, svgOrigin: '60 50', duration: 0.5, ease: 'sine.inOut' })
      .to(hero.querySelectorAll('.wing'), { scaleX: 1, svgOrigin: '60 50', duration: 0.6, ease: 'sine.inOut' });
    hero.flapFly = gsap.to(hero.querySelectorAll('.wing'), { scaleX: 0.18, svgOrigin: '60 50', duration: 0.12, repeat: -1, yoyo: true, ease: 'sine.inOut', paused: true });
    gift = document.createElement('div');
    gift.className = 'cover-gift';
    const gs = L.pw * 0.36;
    gift.style.cssText = `left:${L.coverX + L.pw * 0.14}px;top:${L.ph * 0.6}px;width:${gs}px;height:${gs}px;font-size:${L.fs}px`;
    gift.appendChild(S.pressedFlower(gs));
    gift.insertAdjacentHTML('beforeend', '<i class="string"></i><span class="tag">for Vero</span>');
    bookEl.appendChild(gift);
    gsap.set(gift, { autoAlpha: 0 });
    fitText();
    PAGES.forEach((p) => fitScene(p.sc, p.art.offsetWidth, p.art.offsetHeight));
    buildCinema();
    // dedication placement
    if (L.spread) ded.style.cssText = `left:${L.vw * 0.5}px;width:${L.vw * 0.44}px;top:50%;transform:translateY(-50%);font-size:${clamp(L.vw / 72, 14, 22)}px`;
    else ded.style.cssText = `left:5vw;width:90vw;top:${L.vh * 0.5}px;font-size:${clamp(L.vw / 26, 13, 17)}px`;
  }

  // The table under the book is the knight's own desk, at the scale of the book lying on it.
  let stageDesk = null;
  function buildStageDesk() {
    if (stageDesk) stageDesk.tls.forEach((t) => t.kill());
    deskSurface.innerHTML = '';
    const u = L.ph / 720;
    const world = document.createElement('div');
    world.className = 'world';
    world.style.cssText = `width:1800px;height:1800px;transform:translate(${L.cx - 900 * u}px,${L.cy - 860 * u}px) scale(${u})`;
    world.innerHTML = `<img class="layer" src="${deskSrc}" alt="" draggable="false">`;
    deskSurface.appendChild(world);
    const ctx = { world, hot: [], tls: [], tl(t) { t.pause(); this.tls.push(t); return t; }, add(e) { world.appendChild(e); return e; } };
    SC.buildDesk(ctx, {});
    world.querySelectorAll('img[data-src]').forEach((i) => { i.src = i.dataset.src; i.removeAttribute('data-src'); });
    if (!RM) ctx.tls.forEach((t) => t.play());
    stageDesk = ctx;
  }

  // shrink type on a page until it fits; on phones keep the picture at least a third of the page
  function fitText() {
    bookEl.querySelectorAll('.page-text, .page-single').forEach((pg) => {
      const text = pg.querySelector('.text');
      const art = pg.querySelector('.art');
      let fs = L.fs;
      pg.style.fontSize = fs + 'px';
      for (let i = 0; i < 14; i++) {
        const over = art ? art.offsetHeight < L.ph * 0.34 : text.scrollHeight > text.clientHeight + 1;
        if (!over) break;
        fs *= 0.955;
        pg.style.fontSize = fs + 'px';
      }
    });
  }

  // A small book lying on the knight's desk: the same size as the real page, scaled into the world.
  // With `full`, it can be opened, and under its cover lies the next page of the story.
  function deskBook(world, full) {
    const bwW = (720 * L.pw) / L.ph;
    const el = document.createElement('div');
    el.className = 'desk-book';
    const k = 720 / L.ph;
    const bx = 900 - bwW / 2, by = 500;
    el.style.cssText = `left:${bx}px;top:${by}px;width:${L.pw}px;height:${L.ph}px;transform:scale(${k});--pw:${L.pw}px;--ph:${L.ph}px;--fs:${L.fs}px;perspective:${L.pw * 4}px`;
    el.dataset.bx = bx; el.dataset.by = by;
    if (full) {
      const p = PAGES[DESK + 1];
      const sc = createScene(p.scene);
      const r = L.spread ? artPage(p, sc) : singlePage(p, sc);
      const real = p.face;
      if (real) r.pg.style.fontSize = real.style.fontSize;
      const under = face('under', r.pg);
      el.appendChild(under);
      el.under = { sc, art: r.art };
    }
    const hinge = document.createElement('div');
    hinge.className = 'cover-hinge';
    const cf = document.createElement('div');
    cf.className = 'face cover-face';
    cf.appendChild(coverPage());
    hinge.appendChild(cf);
    hinge.insertAdjacentHTML('beforeend', '<div class="cover-inside"></div>');
    el.appendChild(hinge);
    el.hinge = hinge;
    world.appendChild(el);
    return el;
  }

  // ------------------------------------------------------------ the cinema (the knight's desk, seen whole)
  function buildCinema() {
    if (cine) killScene(cine);
    cineEl.innerHTML = '';
    cine = createScene('desk', { makeBook: (w) => deskBook(w, true) });
    cine.frame = document.createElement('div');
    cine.frame.className = 'cine-frame';
    cine.frame.style.cssText = `width:${L.vw}px;height:${L.vh}px`;
    cine.frame.appendChild(cine.el);
    cineEl.appendChild(cine.frame);
    cine.book = cine.ctx.desk.book;
    if (cine.ctx.finish) cine.ctx.finish();
    const under = cine.book.under;
    under.sc.el.style.inset = '0';
    // it must be measured where it will be seen: at the size of the real page
    fitScene(under.sc, PAGES[DESK + 1].art.offsetWidth, PAGES[DESK + 1].art.offsetHeight);
    cine.fly = S.butterfly({ variant: 'hero', size: 120, x: 1560, y: 180 });
    cine.world.appendChild(cine.fly);
    cine.flyFlap = gsap.to(cine.fly.querySelectorAll('.wing'), { scaleX: 0.2, svgOrigin: '60 50', duration: 0.13, repeat: -1, yoyo: true, ease: 'sine.inOut', paused: true });
    cine.camState = { cx: 900, cy: 900, S: 1 };
    cine.mask = { x: 0, y: 0, w: L.vw, h: L.vh };
  }
  // The watercolour frame is never redrawn: it is moved and stretched, and the desk inside is
  // stretched back the other way, so that the picture keeps its true proportions.
  function applyCine() {
    const c = cine.camState, m = cine.mask;
    const sx = m.w / L.vw, sy = m.h / L.vh;
    cine.frame.style.transform = `translate(${m.x.toFixed(2)}px,${m.y.toFixed(2)}px) scale(${sx.toFixed(5)},${sy.toFixed(5)})`;
    const tx = (L.vw / 2 - c.cx * c.S - m.x) / sx, ty = (L.vh / 2 - c.cy * c.S - m.y) / sy;
    cine.world.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${(c.S / sx).toFixed(5)},${(c.S / sy).toFixed(5)})`;
  }
  const applyMask = applyCine;

  // ------------------------------------------------------------ the master timeline
  function addStop(label, t, info) {
    tl.addLabel(label, t);
    stops.push(Object.assign({ label, t }, info));
  }
  function seg(t0, t1, o) {
    // Match GSAP's clock precision so 7.3 doesn't leave the previous scene running.
    segs.push(Object.assign({ t0, t1: Math.round(t1 * 1e7) / 1e7 }, o));
  }

  function buildTimeline() {
    stops = []; segs = [];
    tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    gsap.set(leaves, { rotationY: 0 });
    leaves.forEach((l, k) => { l.style.zIndex = 200 - k; });
    const OPEN = 1.15, DW = 0.95, TURN = 0.95, CLOSE = 1.5;
    const vis = (j) => (L.spread ? [j, j + 1] : [j + 1]);
    const visTurn = (j) => (L.spread ? [j, j + 1, j + 2] : [j + 1, j + 2]);
    let t = 0;

    // prologue: the closed book on the knight's desk
    addStop('cover', 0, { name: 'Prologue', say: 'The cover. The Princess of the Butterfly Woods.' });
    const restX = L.coverX + L.pw * 0.6, restY = L.ph * 0.47;
    gsap.set(hero, { left: restX, top: restY, rotation: 0 });
    gsap.set(hero.querySelector('svg'), { rotation: 18 });
    seg(0, 0.45, { vis: [0], live: [0], phase: 'cover', fly: 'rest' });
    t = 0.45;

    // the book opens
    const l0 = leaves[0];
    tl.fromTo(table, { scale: L.Zc, rotation: -2.2, x: 0, y: 0 }, { scale: 1, rotation: 0, duration: OPEN, ease: E('power2.inOut') }, t);
    tl.fromTo(bookEl, { x: L.closedX }, { x: 0, duration: OPEN, ease: E('power2.inOut') }, t);
    turnLeaf(0, t, OPEN);
    tl.to(hint, { autoAlpha: 0, y: 10, duration: 0.25 }, t);
    tl.to(hero, { left: restX + L.pw * 0.5, top: -L.ph * 0.15, duration: OPEN * 0.55, ease: E('power1.in') }, t);
    tl.to(hero, { left: restX + L.pw * 1.4, top: -L.ph * 0.7, duration: OPEN * 0.45, ease: E('power1.out') }, t + OPEN * 0.55);
    tl.to(hero.querySelector('svg'), { rotation: 40, duration: OPEN * 0.3 }, t);
    seg(t, t + OPEN, { vis: [0, 1], live: [0], phase: 'open', fly: 'fly' });
    t += OPEN;

    for (let j = 0; j < N; j++) {
      const p = PAGES[j];
      addStop('p' + j, t, { page: j, name: p.ch ? `${p.ch} · ${j + 1} / ${N}` : `${j + 1} / ${N}`, say: `Page ${j + 1} of ${N}.` + (p.chapter ? ` Chapter ${p.chapter}: ${p.title}.` : '') });
      const turnIn = j > 0 && j !== DESK + 1;
      const turnOut = j < N - 1 && j !== DESK;
      const d0 = turnIn ? t - TURN * 0.5 : t;
      const d1 = turnOut ? t + DW + TURN * 0.5 : t + DW;
      if (!RM) {
        const sc = p.sc, dr = sc.def.drift;
        tl.fromTo(sc.cam, { cx: sc.def.cam[0], cy: sc.def.cam[1], z: sc.def.cam[2] }, { cx: dr[0], cy: dr[1], z: dr[2], duration: d1 - d0, ease: 'sine.inOut', onUpdate: applyCam, onUpdateParams: [sc] }, d0);
      }
      // what a page does on its own finishes as it settles, so the resting page shows it whole
      if (p.sc.ctx.scrub) {
        if (p.scene === 'desk') p.sc.ctx.scrub(tl, d0, d1 - d0);
        else if (turnIn) p.sc.ctx.scrub(tl, t - TURN * 0.55, TURN * 0.55 + DW * 0.15);
        else p.sc.ctx.scrub(tl, t - 0.25, 0.25 + DW * 0.3);
      }
      seg(t, t + DW, { vis: vis(j), live: [j], phase: 'page', page: j });
      t += DW;
      if (j === DESK) { t = cinema(t); continue; }
      if (j < N - 1) {
        turnLeaf(j + 1, t, TURN);
        seg(t, t + TURN, { vis: visTurn(j), live: [j, j + 1], phase: 'turn', page: j, swish: j + 1 });
        t += TURN;
      }
    }

    // the book closes, and we are back at the table
    const last = N - 1;
    for (let k = 0; k < N; k++) {
      tl.to(leaves[k], { rotationY: 0, duration: CLOSE, ease: E('power2.inOut') }, t);
      tl.set(leaves[k], { zIndex: 200 - k }, t + CLOSE / 2);
      if (L.single) tl.to(leaves[k], { opacity: 1, duration: CLOSE * 0.2 }, t);
    }
    const [fs0, bs0] = leaves[0].shades, [fsL, bsL] = leaves[last].shades;
    tl.fromTo(bsL, { opacity: 0 }, { opacity: 0.9, duration: CLOSE / 2, ease: 'power1.in', immediateRender: false }, t);
    tl.fromTo(fs0, { opacity: 0.9 }, { opacity: 0, duration: CLOSE / 2, ease: 'power1.out', immediateRender: false }, t + CLOSE / 2);
    tl.set(bs0, { opacity: 0 }, t + CLOSE / 2);
    tl.to(bookEl, { x: L.closedX, duration: CLOSE, ease: E('power2.inOut') }, t);
    tl.to(table, { scale: L.Zc, rotation: -2.2, duration: CLOSE, ease: E('power2.inOut') }, t);
    seg(t, t + CLOSE, { vis: L.spread ? [0, last, N] : [0, N], live: [last], phase: 'close', swish: 0 });
    t += CLOSE;

    // epilogue: something new on the cover; the butterfly comes back, rests, and goes
    tl.fromTo(gift, { autoAlpha: 0, y: -L.ph * 0.12, scale: 1.3, rotation: -14 }, { autoAlpha: 1, y: 0, scale: 1, rotation: 0, duration: 0.7, ease: E('power2.out') }, t);
    const landX = L.coverX + L.pw * 0.47, landY = L.ph * 0.48;
    tl.fromTo(hero, { left: L.coverX + L.pw * 1.7, top: -L.ph * 0.5 }, { left: landX + L.pw * 0.25, top: L.ph * 0.2, duration: 0.6, ease: E('sine.out'), immediateRender: false }, t + 0.25);
    tl.to(hero, { left: landX, top: landY, duration: 0.45, ease: E('power2.out') }, t + 0.85);
    tl.fromTo(hero.querySelector('svg'), { rotation: -30 }, { rotation: -8, duration: 1.0, immediateRender: false }, t + 0.25);
    seg(t, t + 1.3, { vis: [0], live: [], phase: 'gift', fly: 'fly' });
    addStop('closed', t + 1.3, { name: 'Epilogue', say: 'Epilogue. The book is closed again. Something new rests on its cover.' });
    t += 1.3;
    seg(t, t + 0.6, { vis: [0], live: [], phase: 'rest', fly: 'rest' });
    t += 0.6;
    tl.to(hero, { left: landX - L.pw * 0.3, top: -L.ph * 0.2, duration: 0.5, ease: E('power1.in') }, t);
    tl.to(hero, { left: landX - L.pw * 1.4, top: -L.ph * 0.9, duration: 0.5, ease: E('power1.out') }, t + 0.5);
    tl.to(hero.querySelector('svg'), { rotation: -40, duration: 0.4 }, t);
    if (L.spread) tl.to(table, { x: -L.vw * 0.21, scale: L.Zc * 0.92, rotation: -4, duration: 1.0, ease: E('power2.inOut') }, t);
    else tl.to(table, { y: -L.vh * 0.235, scale: L.Zc * 0.62, rotation: -3, duration: 1.0, ease: E('power2.inOut') }, t);
    tl.set(ded, { visibility: 'visible' }, t + 0.3);
    const lines = ded.querySelectorAll('.ded-line');
    lines.forEach((ln, i) => tl.fromTo(ln, { clipPath: 'inset(-20% 100% -20% 0%)' }, { clipPath: 'inset(-20% 0% -20% 0%)', duration: 0.42, ease: E('power1.inOut') }, t + 0.35 + i * 0.27));
    seg(t, t + 2.4, { vis: [0], live: [], phase: 'end', fly: 'fly' });
    t += 2.4;
    addStop('end', t, { name: 'Epilogue', say: 'Epilogue. Some stories are written to be read. Others are written to be kept. This one was written for you. Happy Birthday, Vero. Still the knight, kneeling before his forest nymph. Samu.' });
    seg(t, t + 0.01, { vis: [0], live: [], phase: 'end', fly: 'fly' });
    tl.to({}, { duration: 0.01 }, t);

    // In a single page the turned page has nowhere to rest: it leaves.
    function turnLeaf(k, t0, dur) {
      const leaf = leaves[k];
      const [fs, bs] = leaf.shades;
      tl.to(leaf, { rotationY: -180, duration: dur, ease: E('power1.inOut') }, t0);
      tl.set(leaf, { zIndex: 300 + k }, t0 + dur / 2);
      tl.fromTo(fs, { opacity: 0 }, { opacity: 0.9, duration: dur / 2, ease: 'power1.in' }, t0);
      tl.fromTo(bs, { opacity: 0.9 }, { opacity: 0, duration: dur / 2, ease: 'power1.out' }, t0 + dur / 2);
      if (L.single) tl.to(leaf, { opacity: 0, duration: dur * 0.3 }, t0 + dur * 0.68);
    }

    // Chapter VIII: the illustration leaves its page, and we are at his desk.
    function cinema(t0) {
      const p16 = PAGES[DESK], p17 = PAGES[DESK + 1];
      const pageX = L.bx;
      const slot = { x: pageX + p16.art.offsetLeft, y: L.by + p16.art.offsetTop, w: p16.art.offsetWidth, h: p16.art.offsetHeight };
      const endCam = RM ? p16.sc.def.cam : p16.sc.def.drift;
      const fx = camXform(p16.sc, { cx: endCam[0], cy: endCam[1], z: endCam[2] }, slot.w, slot.h);
      const c0 = { S: fx.s, cx: (L.vw / 2 - slot.x - fx.tx) / fx.s, cy: (L.vh / 2 - slot.y - fx.ty) / fx.s };
      const bb = cine.book, bwW = (720 * L.pw) / L.ph, bX = +bb.dataset.bx, bY = +bb.dataset.by;
      const R17 = { x: L.bx, y: L.by, w: L.pw, h: L.ph };
      const S17 = R17.h / 720;
      const c17 = { S: S17, cx: (L.vw / 2 - R17.x) / S17 + bX, cy: (L.vh / 2 - R17.y) / S17 + bY };
      const big = { x: -L.vw * 0.12, y: -L.vh * 0.12, w: L.vw * 1.24, h: L.vh * 1.24 };
      const inflate = 0.05;
      const m17 = { x: R17.x - R17.w * inflate, y: R17.y - R17.h * inflate, w: R17.w * (1 + 2 * inflate), h: R17.h * (1 + 2 * inflate) };
      const fitS = (L.vh * (L.spread ? 0.66 : 0.6)) / 720;
      const cam = cine.camState, mask = cine.mask;
      const camTo = (o, at, dur, ease = 'sine.inOut') => tl.to(cam, Object.assign({ duration: dur, ease: E(ease), onUpdate: applyCine }, o), at);

      tl.set(cineEl, { visibility: 'visible', opacity: 1 }, t0);
      tl.fromTo(cam, { cx: c0.cx, cy: c0.cy, S: c0.S }, { cx: c0.cx, cy: c0.cy, S: c0.S, duration: 0.001, onUpdate: applyCine, immediateRender: false }, t0);
      tl.fromTo(mask, { x: slot.x, y: slot.y, w: slot.w, h: slot.h }, { x: big.x, y: big.y, w: big.w, h: big.h, duration: 1.0, ease: E('power2.inOut'), onUpdate: applyMask, immediateRender: false }, t0 + 0.2);
      // pull back: the whole desk, the sketches of everything we have read
      const Sov = Math.max(L.vw, L.vh) / 1650;
      camTo({ cx: 900, cy: 920, S: Sov }, t0, 1.3, 'power2.inOut');
      // behind the curtain, the real book quietly turns to the next page
      tl.set(leaves[DESK + 1], { rotationY: -180, zIndex: 300 + DESK + 1, opacity: L.single ? 0 : 1 }, t0 + 1.25);
      const sk = Math.max(L.vh / 1050, L.vw / 1750);
      const inX = (x) => clamp(x, L.vw / 2 / sk + 10, 1800 - L.vw / 2 / sk - 10), inY = (y) => clamp(y, L.vh / 2 / sk + 10, 1800 - L.vh / 2 / sk - 10);
      camTo({ cx: inX(430), cy: inY(1060), S: sk }, t0 + 1.3, 1.0);
      seg(t0, t0 + 1.25, { vis: L.spread ? [DESK, DESK + 1] : [DESK + 1], live: [DESK], phase: 'cine', cine: true, page: DESK });
      seg(t0 + 1.25, t0 + 2.3, { vis: L.spread ? [DESK + 1, DESK + 2] : [DESK + 2], live: [], phase: 'cine', cine: true, cover: true, page: DESK });
      addStop('sketches', t0 + 2.3, { page: DESK, name: `${p16.ch} · ${DESK + 1} / ${N}`, say: 'The knight’s desk, covered in sketches.' });
      camTo({ cx: inX(1380), cy: inY(860), S: sk }, t0 + 2.3, 1.05);
      // the book he has been making
      camTo({ cx: bX + bwW / 2, cy: bY + 360, S: fitS }, t0 + 3.35, 1.1, 'power2.inOut');
      const fly = cine.fly, landX = bX + bwW * 0.58, landY = bY + 720 * 0.42;
      tl.fromTo(fly, { left: 1700, top: 120 }, { left: landX + 200, top: bY + 40, duration: 0.6, ease: E('sine.out'), immediateRender: false }, t0 + 3.4);
      tl.to(fly, { left: landX, top: landY, duration: 0.5, ease: E('power2.out') }, t0 + 4.0);
      tl.fromTo(fly.querySelector('svg'), { rotation: -40 }, { rotation: 14, duration: 1.1, immediateRender: false }, t0 + 3.4);
      seg(t0 + 2.3, t0 + 3.4, { vis: L.spread ? [DESK + 1, DESK + 2] : [DESK + 2], live: [], phase: 'cine', cine: true, cover: true, page: DESK });
      seg(t0 + 3.4, t0 + 4.5, { vis: L.spread ? [DESK + 1, DESK + 2] : [DESK + 2], live: [], phase: 'cine', cine: true, cover: true, page: DESK, cineFly: 'fly' });
      addStop('desk-book', t0 + 4.65, { page: DESK, name: `${p16.ch} · ${DESK + 1} / ${N}`, say: 'A book lies finished on his desk.' });
      seg(t0 + 4.5, t0 + 4.65, { vis: L.spread ? [DESK + 1, DESK + 2] : [DESK + 2], live: [], phase: 'cine', cine: true, cover: true, page: DESK, cineFly: 'rest' });
      // the cover opens onto the birthday, and the picture becomes the page
      const t5 = t0 + 4.65;
      tl.fromTo(bb.hinge, { rotationY: 0 }, { rotationY: -180, duration: 1.0, ease: E('power1.inOut'), immediateRender: false, onUpdate: () => bb.hinge.classList.toggle('open', gsap.getProperty(bb.hinge, 'rotationY') < -90) }, t5);
      tl.to(fly, { left: landX - 260, top: bY - 260, duration: 1.0, ease: E('power1.in') }, t5 + 0.1);
      tl.to(fly.querySelector('svg'), { rotation: -35, duration: 0.5 }, t5 + 0.1);
      camTo({ cx: c17.cx, cy: c17.cy, S: c17.S }, t5 + 0.75, 1.25, 'power2.inOut');
      tl.to(mask, { x: m17.x, y: m17.y, w: m17.w, h: m17.h, duration: 1.0, ease: E('power2.inOut'), onUpdate: applyMask }, t5 + 1.0);
      tl.to(cineEl, { opacity: 0, duration: 0.18 }, t5 + 2.0);
      tl.set(cineEl, { visibility: 'hidden' }, t5 + 2.18);
      seg(t5, t5 + 0.6, { vis: L.spread ? [DESK + 1, DESK + 2] : [DESK + 2], live: [], phase: 'cine', cine: true, cover: true, cineUnder: true, page: DESK, cineFly: 'fly' });
      seg(t5 + 0.6, t5 + 2.2, { vis: L.spread ? [DESK + 1, DESK + 2] : [DESK + 2], live: [DESK + 1], phase: 'cine', cine: true, cineUnder: true, page: DESK, cineFly: 'fly' });
      return t5 + 2.2;
    }
  }

  // ------------------------------------------------------------ what the book is doing right now
  function findSeg(time) {
    for (let i = 0; i < segs.length; i++) if (time < segs[i].t1) return segs[i];
    return segs[segs.length - 1];
  }
  function findStop(time) {
    let s = stops[0];
    for (const x of stops) if (x.t <= time + 0.3) s = x;
    return s;
  }
  function onUpdate() {
    const time = tl.time();
    const sg = findSeg(time);
    if (sg !== curSeg) enterSeg(sg, curSeg);
    // which side of each moving leaf faces the reader (not left to the browser: Safari gets it wrong)
    for (const k of sg.vis) {
      const leaf = leaves[k];
      if (leaf) leaf.classList.toggle('flipped', gsap.getProperty(leaf, 'rotationY') < -90);
    }
    const sp = findStop(time);
    if (sp !== curStop) enterStop(sp);
    syncEnlarge();
  }
  function enterSeg(sg, prev) {
    curSeg = sg;
    closeNote();
    const vis = new Set(sg.vis);
    leaves.forEach((leaf, k) => {
      const v = vis.has(k);
      leaf.classList.toggle('is-hidden', !v);
      leaf.classList.toggle('flipped', gsap.getProperty(leaf, 'rotationY') < -90);
      leaf.inert = !v;
    });
    const live = new Set(sg.live);
    PAGES.forEach((p, j) => setLive(p.sc, live.has(j)));
    // load what is near
    const c = sg.page ?? (sg.phase === 'close' || sg.phase === 'gift' || sg.phase === 'rest' || sg.phase === 'end' ? N - 1 : 0);
    PAGES.forEach((p, j) => { if (j >= c - 1 && j <= c + 2) loadScene(p.sc); else if (j < c - 2 || j > c + 3) unloadScene(p.sc); });
    if (c >= DESK - 2 && c <= DESK + 1) { loadScene(cine); loadScene(cine.book.under.sc); }
    else if (c < DESK - 3 || c > DESK + 3) { unloadScene(cine.book.under.sc); unloadScene(cine); }
    // the cinema exists only while it plays (and for a moment before, so it is ready)
    cineEl.style.display = sg.cine || (sg.phase === 'page' && sg.page === DESK) ? '' : 'none';
    // while the desk fills the whole screen, the table behind it is not drawn at all
    table.style.display = sg.cover ? 'none' : '';
    setLive(cine, !!sg.cine);
    setLive(cine.book.under.sc, !!sg.cineUnder);
    if (!RM && cine.flyFlap) (sg.cine && sg.cineFly !== 'rest' ? cine.flyFlap.play() : cine.flyFlap.pause());
    // the butterfly on the cover
    if (!RM) {
      if (sg.fly === 'rest') { hero.flapFly.pause(); gsap.set(hero.querySelectorAll('.wing'), { scaleX: 1 }); hero.flapRest.play(); }
      else if (sg.fly === 'fly') { hero.flapRest.pause(); hero.flapFly.play(); }
      else { hero.flapRest.pause(); hero.flapFly.pause(); }
    }
    hero.style.visibility = sg.fly ? 'visible' : 'hidden';
    document.documentElement.classList.toggle('at-cover', sg.phase === 'cover');
    // the edges of the page block
    const done = sg.phase === 'cover' || sg.phase === 'close' || sg.phase === 'gift' || sg.phase === 'rest' || sg.phase === 'end' ? 0 : (sg.page ?? 0) + 1;
    bookEl.classList.toggle('closed', done === 0);
    bookEl.style.setProperty('--stack-l', Math.round(Math.min(10, done * 0.5)));
    bookEl.style.setProperty('--stack-r', Math.round(Math.max(2, (N - done) * 0.5)));
    Sound.scene(sg.phase === 'cine' ? 'desk' : sg.page != null ? PAGES[sg.page].scene : 'table');
    if (prev && sg.swish != null && prev !== sg) Sound.swish();
  }
  function enterStop(sp) {
    curStop = sp;
    folioEl.textContent = sp.name;
    const i = stops.indexOf(sp);
    $('#prev').disabled = i <= 0;
    $('#next').disabled = i >= stops.length - 1;
    if (announceReady) announceEl.textContent = sp.say || '';
  }
  let announceReady = false;

  // One live scene moves into the dialog, retaining its animation and discoveries.
  const viewer = $('#illustration'), enlarge = $('#enlarge');
  let enlarged = null, backdropDown = null;
  function syncEnlarge() {
    const hide = !viewer.showModal || !!nav || curStop.page == null || curStop.page === DESK ||
      Math.abs(tl.time() - curStop.t) > .01;
    if (enlarge.hidden !== hide) enlarge.hidden = hide;
  }
  function fitIllustration() {
    const { W, H, world } = enlarged.sc;
    const scale = Math.min(viewer.clientWidth / W, viewer.clientHeight / H);
    viewer.style.setProperty('--image-w', W * scale + 'px');
    viewer.style.setProperty('--image-h', H * scale + 'px');
    world.style.transform = 'scale(' + scale + ')';
  }
  enlarge.addEventListener('click', () => {
    if (nav || enlarge.hidden || enlarged) return;
    closeNote();
    sOk = false;
    enlarged = PAGES[curStop.page];
    viewer.setAttribute('aria-label', 'Illustration · ' + (enlarged.chTitle || 'Title page'));
    viewer.appendChild(enlarged.sc.el);
    viewer.showModal();
    fitIllustration();
  });
  viewer.addEventListener('pointerdown', (e) => {
    backdropDown = e.target === viewer ? e : null;
  });
  viewer.addEventListener('click', (e) => {
    const tap = e.target === viewer && backdropDown &&
      Math.hypot(e.clientX - backdropDown.clientX, e.clientY - backdropDown.clientY) < 10;
    if (tap || e.target.closest('.ui-btn')) viewer.close();
  });
  viewer.addEventListener('close', () => {
    closeNote();
    $('.sr-only', viewer).textContent = '';
    backdropDown = null;
    enlarged.art.appendChild(enlarged.sc.el);
    applyCam(enlarged.sc);
    enlarged = null;
    resizeBook();
    enlarge.focus({ preventScroll: true });
  });

  // ------------------------------------------------------------ turning pages: only the arrows move the book
  let nav = null, navTarget = null;
  function go(stop, instant) {
    if (!stop || enlarged) return;
    if (nav) { nav.kill(); nav = null; }
    const dist = Math.abs(tl.time() - stop.t);
    if (instant || RM || dist > 7) {
      navTarget = null;
      tl.time(stop.t);
      onUpdate();
      return;
    }
    navTarget = stop;
    enlarge.hidden = true;
    nav = tl.tweenTo(stop.t, { duration: clamp(dist * 0.8, 0.5, 4.2), ease: 'sine.inOut', onComplete: () => { nav = null; navTarget = null; syncEnlarge(); } });
  }
  function step(d) {
    // from where the reader is going, not from where the picture is now
    const time = navTarget ? navTarget.t : tl.time();
    let target = null;
    if (d > 0) target = stops.find((x) => x.t > time + 0.02);
    else for (const x of stops) if (x.t < time - 0.02) target = x;
    go(target);
  }

  // a swipe sideways on a phone, or one turn of the wheel, also turns one page
  let sx = 0, sy = 0, sOk = false;
  stage.addEventListener('pointerdown', (e) => {
    sOk = e.isPrimary && !(e.target.closest && e.target.closest('.hot, .note, button'));
    sx = e.clientX; sy = e.clientY;
  });
  stage.addEventListener('pointerup', (e) => {
    if (!sOk) return;
    sOk = false;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1);
  });
  stage.addEventListener('pointercancel', () => { sOk = false; });
  let lastWheel = 0;
  window.addEventListener('wheel', (e) => {
    if (enlarged) return;
    e.preventDefault();
    const now = performance.now(), fresh = now - lastWheel > 320;
    lastWheel = now;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (fresh && Math.abs(d) > 4) step(d > 0 ? 1 : -1);
  }, { passive: false });

  // ------------------------------------------------------------ discoveries
  let openNote = null;
  function closeNote() {
    if (!openNote) return;
    const { n, hot } = openNote;
    hot.setAttribute('aria-expanded', 'false');
    gsap.to(n, { scaleY: 0, autoAlpha: 0, duration: 0.2, onComplete: () => n.remove() });
    openNote = null;
  }
  function toggleNote(h) {
    if (openNote && openNote.hot === h) return closeNote();
    closeNote();
    h.classList.add('seen');
    Sound.chime();
    const text = h.dataset.note;
    if (!text) return;
    const pg = h.closest('.page, dialog') || stage;
    const n = document.createElement('div');
    n.className = 'note';
    n.setAttribute('role', 'note');
    n.innerHTML = '<p></p>';
    n.firstChild.textContent = text;
    pg.appendChild(n);
    const fr = pg.getBoundingClientRect(), hr = h.getBoundingClientRect();
    const nw = n.offsetWidth, nh = n.offsetHeight;
    const left = clamp(hr.left - fr.left + hr.width / 2 - nw / 2, 10, fr.width - nw - 10);
    let top = hr.top - fr.top + hr.height * 0.75;
    if (top + nh > fr.height - 16) top = hr.top - fr.top + hr.height * 0.25 - nh;
    n.style.left = left + 'px';
    n.style.top = clamp(top, 10, fr.height - nh - 10) + 'px';
    gsap.fromTo(n, { scaleY: 0.3, rotation: -5, autoAlpha: 0 }, { scaleY: 1, rotation: -1.2, autoAlpha: 1, duration: RM ? 0 : 0.4, ease: 'back.out(1.8)' });
    h.setAttribute('aria-expanded', 'true');
    (enlarged ? $('.sr-only', viewer) : announceEl).textContent = text;
    openNote = { n, hot: h };
  }
  document.addEventListener('click', (e) => {
    const h = e.target.closest && e.target.closest('.hot');
    if (h) { e.preventDefault(); toggleNote(h); return; }
    if (!(e.target.closest && e.target.closest('.note'))) closeNote();
  });

  // ------------------------------------------------------------ keys and buttons
  document.addEventListener('keydown', (e) => {
    if (enlarged || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); step(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); step(-1); }
    else if ((e.key === ' ' || e.key === 'Enter') && !(e.target.closest && e.target.closest('button'))) { e.preventDefault(); step(e.shiftKey ? -1 : 1); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') e.preventDefault();
    else if (e.key === 'Home') { e.preventDefault(); go(stops[0], true); }
    else if (e.key === 'End') { e.preventDefault(); go(stops[stops.length - 1], true); }
    else if (e.key === 'Escape') closeNote();
  });
  $('#prev').addEventListener('click', () => step(-1));
  $('#next').addEventListener('click', () => step(1));
  $('#toCover').addEventListener('click', () => go(stops[0], true));
  $('#again').addEventListener('click', () => { go(stops[0], true); setTimeout(() => $('#next').focus({ preventScroll: true }), 50); });
  $('#sound').addEventListener('click', (e) => {
    const on = Sound.toggle();
    e.currentTarget.setAttribute('aria-pressed', on ? 'true' : 'false');
    e.currentTarget.setAttribute('aria-label', on ? 'Sound is on. Turn off the sound of the forest' : 'Sound is off. Turn on the sound of the forest');
    if (curSeg) Sound.scene(curSeg.phase === 'cine' ? 'desk' : curSeg.page != null ? PAGES[curSeg.page].scene : 'table');
  });

  // ------------------------------------------------------------ sound: made here, never sent for; off until asked
  const Sound = (() => {
    let ac = null, master = null, noise = null, on = false, birdT = 0, mood = '', wind = null, rain = null, crackleT = 0, quillT = 0;
    const BIRDS = new Set(['frame', 'beyond', 'hollow', 'road', 'edge', 'meeting', 'languages', 'herbarium', 'doorstep', 'wings', 'stems', 'letter', 'kneel']);
    function init() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ac = new AC();
      master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
      const len = ac.sampleRate * 3;
      noise = ac.createBuffer(1, len, ac.sampleRate);
      const d = noise.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
      wind = loop(380, 0.0);
      rain = loop(2600, 0.0, 'highpass', true);
      return true;
    }
    function loop(freq, gain, type = 'lowpass', white = false) {
      const src = ac.createBufferSource();
      if (white) {
        const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), dd = b.getChannelData(0);
        for (let i = 0; i < dd.length; i++) dd[i] = Math.random() * 2 - 1;
        src.buffer = b;
      } else src.buffer = noise;
      src.loop = true;
      const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq;
      const g = ac.createGain(); g.gain.value = gain;
      src.connect(f); f.connect(g); g.connect(master); src.start();
      if (!white) { const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 160; lfo.connect(lg); lg.connect(f.frequency); lfo.start(); }
      return g;
    }
    function burst(dur, f0, f1, gain, q = 1.2) {
      if (!on) return;
      const src = ac.createBufferSource(); src.buffer = noise;
      const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q;
      const g = ac.createGain(), now = ac.currentTime;
      f.frequency.setValueAtTime(f0, now); f.frequency.exponentialRampToValueAtTime(f1, now + dur);
      g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(gain, now + dur * 0.25); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(f); f.connect(g); g.connect(master);
      src.start(now, Math.random() * 2); src.stop(now + dur + 0.05);
    }
    function tone(f0, f1, dur, gain, type = 'sine', at = 0) {
      const o = ac.createOscillator(), g = ac.createGain(), now = ac.currentTime + at;
      o.type = type; o.frequency.setValueAtTime(f0, now); o.frequency.exponentialRampToValueAtTime(f1, now + dur);
      g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(gain, now + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o.connect(g); g.connect(master); o.start(now); o.stop(now + dur + 0.05);
    }
    function bird() {
      if (!on || !BIRDS.has(mood)) return;
      const base = 2400 + Math.random() * 1600, n = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) tone(base * (1 + Math.random() * 0.2), base * (0.7 + Math.random() * 0.5), 0.09 + Math.random() * 0.08, 0.05, 'sine', i * 0.13);
    }
    function tick() {
      if (!on) return;
      const now = performance.now();
      if (BIRDS.has(mood) && now > birdT) { bird(); birdT = now + 1800 + Math.random() * 5200; }
      if (mood === 'hearth' && now > crackleT) { burst(0.05, 3000, 1500, 0.12, 4); crackleT = now + 80 + Math.random() * 600; }
      if (mood === 'desk' && now > quillT) { burst(0.16 + Math.random() * 0.2, 4200, 2600, 0.05, 3); quillT = now + 260 + Math.random() * 900; }
      setTimeout(tick, 60);
    }
    return {
      toggle() {
        if (!ac && !init()) return false;
        on = !on;
        ac.resume();
        master.gain.setTargetAtTime(on ? 0.8 : 0, ac.currentTime, 0.35);
        if (on) tick();
        return on;
      },
      scene(key) {
        mood = key;
        if (!ac) return;
        const t = ac.currentTime;
        const winter = ['snow', 'gifts', 'idea', 'birthday', 'gown'].includes(key);
        wind.gain.setTargetAtTime(winter ? 0.5 : key === 'desk' || key === 'table' ? 0.08 : 0.22, t, 0.8);
        rain.gain.setTargetAtTime(key === 'nymph' ? 0.05 : 0, t, 0.8);
      },
      swish() { if (on) burst(0.42, 1800, 500, 0.35, 0.8); },
      chime() { if (on) { tone(1568, 1560, 1.2, 0.04); tone(2093, 2090, 1.4, 0.025, 'sine', 0.08); } },
    };
  })();

  // ------------------------------------------------------------ start, and start again on resize
  function start() {
    build();
    buildTimeline();
    tl.eventCallback('onUpdate', onUpdate);
    tl.time(0);
    curSeg = null; curStop = null;
    onUpdate();
    applyCine(); applyMask();
    announceReady = true;
  }
  function rebuild() {
    const keep = curStop ? curStop.label : 'cover';
    // The binding changes on rotation, but the reader's discoveries stay put.
    const discoveries = (p) => [...p.sc.world.querySelectorAll('.hot, .thought, .letter')];
    const saved = PAGES.map((p) => discoveries(p).map((el) =>
      ['seen', 'struck', 'open'].find((state) => el.classList.contains(state))));
    closeNote();
    if (nav) { nav.kill(); nav = null; navTarget = null; }
    if (tl) tl.kill();
    allScenes.forEach((sc) => killScene(sc));
    gsap.set([table, bookEl, hint, ded, cineEl], { clearProps: 'all' });
    ded.querySelectorAll('.ded-line').forEach((l) => gsap.set(l, { clearProps: 'clipPath' }));
    cine = null;
    build();
    PAGES.forEach((p, i) => discoveries(p).forEach((el, j) => {
      if (saved[i][j]) el.classList.add(saved[i][j]);
    }));
    buildTimeline();
    tl.eventCallback('onUpdate', onUpdate);
    curSeg = null; curStop = null;
    const s = stops.find((x) => x.label === keep) || stops[0];
    go(s, true);
    applyCine(); applyMask();
  }
  let lastW = 0, lastH = 0, lastMode = '', rT = 0;
  function resizeBook() {
    if (enlarged) return;
    const w = window.innerWidth, h = window.innerHeight;
    const mode = w >= 900 && w / h >= 1.15 ? 'spread' : 'single';
    if (w === lastW && Math.abs(h - lastH) < 150 && mode === lastMode) return;
    lastW = w; lastH = h; lastMode = mode;
    rebuild();
  }
  window.addEventListener('resize', () => {
    clearTimeout(rT);
    if (enlarged) {
      closeNote();
      fitIllustration();
    } else rT = setTimeout(resizeBook, 260);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) gsap.globalTimeline.pause(); else gsap.globalTimeline.resume();
  });

  const ready = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1800))]) : Promise.resolve();
  ready.then(() => {
    lastW = window.innerWidth; lastH = window.innerHeight; lastMode = lastW >= 900 && lastW / lastH >= 1.15 ? 'spread' : 'single';
    start();
    window.__book = { stops: () => stops, go: (l) => go(stops.find((s) => s.label === l), true), tl: () => tl, L: () => L };
  });
})();
