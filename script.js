'use strict';
const $ = id => document.getElementById(id);

/* ---------- Le due riprese del robot ----------
   La stessa strada, disegnata due volte. Cambia solo ogni quanto si aggiorna:
   2 volte al secondo in un riquadro, 25 nell'altro. */
{
  const LOOP = 42;          // lunghezza del percorso, poi ricomincia
  const SPEED = 3.4;        // unità al secondo
  const EYE = 1.1;          // altezza della telecamera
  const FOUND = '#46e06f';

  // x: distanza dal centro della strada, z: posizione lungo il percorso
  const things = [
    { x: 2.5, z: 6, kind: 'turn_left' }, { x: -2.6, z: 10, kind: 'pedon' },
    { x: 2.5, z: 14, kind: 'limit20' }, { x: -2.5, z: 18.5, kind: 'parking' },
    { x: 2.5, z: 23, kind: 'red_light' }, { x: -2.5, z: 28, kind: 'turn_left' },
    { x: 2.5, z: 32, kind: 'stop_signal' }, { x: 2.8, z: 38, kind: 'pedon' },
    ...[0, 5, 9, 15, 20, 26, 31, 37].flatMap((z, i) => [
      { x: -5.4 - (i % 3), z, kind: 'tree' }, { x: 5.6 + (i * 2 % 3), z: z + 2.4, kind: 'tree' },
    ]),
  ];

  const disc = (c, x, y, r, color) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };

  // Ogni figura è disegnata con i piedi in (0,0) e restituisce il proprio riquadro
  const draw = {
    tree(c) {
      c.fillStyle = '#6b5a4a'; c.fillRect(-.12, -1, .24, 1);
      disc(c, 0, -2, 1.15, '#6f9a74'); disc(c, -.3, -2.3, .75, '#82ad86');
    },
    pole(c) { c.fillStyle = '#7b8590'; c.fillRect(-.045, -1.9, .09, 1.9); },
    turn_left(c) {
      draw.pole(c); disc(c, 0, -1.9, .5, '#fff'); disc(c, 0, -1.9, .455, '#0b4fb0');
      c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = .12;
      c.beginPath(); c.moveTo(.15, -1.6); c.lineTo(.15, -1.86); c.quadraticCurveTo(.15, -1.99, 0, -1.99); c.lineTo(-.08, -1.99); c.stroke();
      c.beginPath(); c.moveTo(-.05, -2.2); c.lineTo(-.33, -1.99); c.lineTo(-.05, -1.78); c.fill();
      return [-.55, -2.45, 1.1, 1.1];
    },
    limit20(c) {
      draw.pole(c); disc(c, 0, -1.9, .5, '#c8172b'); disc(c, 0, -1.9, .37, '#fff');
      text(c, '20', 0, -1.88, .42, '#12161c');
      return [-.55, -2.45, 1.1, 1.1];
    },
    parking(c) {
      draw.pole(c); c.fillStyle = '#fff'; c.fillRect(-.48, -2.38, .96, .96); c.fillStyle = '#0b4fb0'; c.fillRect(-.43, -2.33, .86, .86);
      text(c, 'P', 0, -1.87, .78, '#fff');
      return [-.55, -2.45, 1.1, 1.1];
    },
    stop_signal(c) {
      draw.pole(c);
      for (const [r, color] of [[.54, '#fff'], [.48, '#c8172b']]) {
        c.fillStyle = color; c.beginPath();
        for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; c.lineTo(r * Math.cos(a), -1.9 + r * Math.sin(a)); }
        c.fill();
      }
      text(c, 'STOP', 0, -1.88, .3, '#fff');
      return [-.58, -2.48, 1.16, 1.16];
    },
    red_light(c) {
      draw.pole(c); c.fillStyle = '#20262e'; c.beginPath(); c.roundRect(-.27, -2.75, .54, 1.4, .1); c.fill();
      disc(c, 0, -2.48, .17, '#ff3b46'); disc(c, 0, -2.05, .17, '#4a4a34'); disc(c, 0, -1.62, .17, '#2f4a3a');
      return [-.36, -2.84, .72, 1.58];
    },
    pedon(c) {
      c.lineCap = 'round'; c.strokeStyle = '#2b3340'; c.lineWidth = .17;
      c.beginPath(); c.moveTo(0, -.85); c.lineTo(-.16, -.08); c.moveTo(0, -.85); c.lineTo(.18, -.08); c.stroke();
      c.strokeStyle = '#f08a5d'; c.lineWidth = .4; c.beginPath(); c.moveTo(0, -1.3); c.lineTo(0, -.98); c.stroke();
      c.lineWidth = .13; c.beginPath(); c.moveTo(-.1, -1.35); c.lineTo(-.33, -.86); c.moveTo(.1, -1.35); c.lineTo(.32, -.9); c.stroke();
      disc(c, 0, -1.74, .18, '#e8b48f');
      return [-.48, -2.02, .96, 2.08];
    },
  };

  function text(c, s, x, y, size, color) {
    // il testo dei canvas non regge corpi sotto 1px: si disegna grande e si riduce
    c.save(); c.translate(x, y); c.scale(size / 100, size / 100);
    c.font = '800 100px Overpass, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color;
    c.fillText(s, 0, 8); c.restore();
  }

  function scene(cv, t) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height, px = W / cv.clientWidth;
    const hor = H * .46, f = W * .62, s = t * SPEED;
    const X = (x, z) => W / 2 + x * f / z, Y = z => hor + EYE * f / z;

    const sky = c.createLinearGradient(0, 0, 0, hor);
    sky.addColorStop(0, '#9cc3ea'); sky.addColorStop(1, '#e9f1f8');
    c.fillStyle = sky; c.fillRect(0, 0, W, hor + 1);
    c.fillStyle = '#b4c6d6'; c.beginPath(); c.moveTo(0, hor);
    c.bezierCurveTo(W * .12, hor - H * .2, W * .22, hor - H * .12, W * .34, hor - H * .05);
    c.bezierCurveTo(W * .5, hor - H * .02, W * .62, hor - H * .24, W * .8, hor - H * .12);
    c.lineTo(W, hor - H * .06); c.lineTo(W, hor); c.fill();
    c.fillStyle = '#a9bf9c'; c.fillRect(0, hor, W, H - hor);

    const strip = (x1, x2, z1, z2, color) => {
      z1 = Math.max(z1, .5); if (z2 <= z1) return;
      c.fillStyle = color; c.beginPath();
      c.moveTo(X(x1, z1), Y(z1)); c.lineTo(X(x2, z1), Y(z1)); c.lineTo(X(x2, z2), Y(z2)); c.lineTo(X(x1, z2), Y(z2)); c.fill();
    };
    strip(-1.95, 1.95, .5, 400, '#4b535e');
    strip(-1.8, -1.7, .5, 400, '#e8ecf0'); strip(1.7, 1.8, .5, 400, '#e8ecf0');
    for (let z = -(s % 3); z < 60; z += 3) strip(-.05, .05, z, z + 1.5, '#e8ecf0');

    const seen = [];
    things.map(o => ({ ...o, d: (((o.z - s) % LOOP) + LOOP) % LOOP }))
      .filter(o => o.d > 1.5 && o.d < 34).sort((a, b) => b.d - a.d)
      .forEach(o => {
        const k = f / o.d;
        c.save(); c.globalAlpha = Math.min(1, (34 - o.d) / 10);
        c.translate(X(o.x, o.d), Y(o.d)); c.scale(k, k);
        const box = draw[o.kind](c); c.restore();
        if (box && o.d < 13) seen.push({ o, x: X(o.x, o.d) + box[0] * k, y: Y(o.d) + box[1] * k, w: box[2] * k, h: box[3] * k });
      });

    c.font = `600 ${13 * px}px "Overpass Mono", monospace`; c.textBaseline = 'middle'; c.textAlign = 'left';
    for (const { o, x, y, w, h } of seen) {
      if (x + w < 0 || x > W) continue;
      const tw = c.measureText(o.kind).width + 10 * px, th = 20 * px;
      const lx = Math.max(0, Math.min(W - tw, x - px)), ly = Math.max(0, y - th);
      c.strokeStyle = FOUND; c.lineWidth = 2.5 * px; c.strokeRect(x, y, w, h);
      c.fillStyle = FOUND; c.fillRect(lx, ly, tw, th);
      c.fillStyle = '#12161c'; c.fillText(o.kind, lx + 5 * px, ly + th / 2 + px);
    }
  }

  const feeds = [...document.querySelectorAll('canvas[data-fps]')].map(cv => ({ cv, fps: +cv.dataset.fps, last: -1, on: true }));
  const button = $('play');
  let playing = !matchMedia('(prefers-reduced-motion:reduce)').matches;
  let t = 0, before = 0, raf = 0;

  const paint = force => feeds.forEach(v => {
    const n = Math.floor(t * v.fps);
    if (n === v.last && !force) return;
    v.last = n; scene(v.cv, n / v.fps);
  });
  const tick = now => {
    t += Math.min(.1, (now - before) / 1000); before = now;
    paint(); raf = requestAnimationFrame(tick);
  };
  const update = () => {
    cancelAnimationFrame(raf);
    button.textContent = playing ? 'Ferma l’animazione' : 'Avvia l’animazione';
    if (playing && feeds.some(v => v.on)) { before = performance.now(); raf = requestAnimationFrame(tick); }
  };

  const fit = new ResizeObserver(() => {
    const k = Math.min(devicePixelRatio || 1, 2);
    for (const { cv } of feeds) { cv.width = Math.round(cv.clientWidth * k); cv.height = Math.round(cv.clientHeight * k); }
    paint(true);
  });
  const view = new IntersectionObserver(list => {
    for (const e of list) feeds.find(v => v.cv === e.target).on = e.isIntersecting;
    update();
  });
  feeds.forEach(v => { fit.observe(v.cv); view.observe(v.cv); });
  button.hidden = false;
  button.addEventListener('click', () => { playing = !playing; update(); });
  document.fonts?.ready.then(() => paint(true));
  update();
}

/* ---------- Modello 3D da girare ----------
   24 pose, una ogni 15 gradi, generate da TouchlessMedViewer (6 colonne per 4 righe). */
{
  const stage = $('stage'), model = $('model'), cursor = $('cursor'), angle = $('angle');
  const FRAMES = 24, STEP = 16;     // pixel di trascinamento per ogni posa
  const show = n => {
    n = ((n % FRAMES) + FRAMES) % FRAMES;
    model.style.backgroundPosition = `${n % 6 * 20}% ${Math.floor(n / 6) * 100 / 3}%`;
    angle.value = n; angle.setAttribute('aria-valuetext', `${n * 15} gradi`);
  };
  let from = null;
  const follow = e => {
    const r = stage.getBoundingClientRect();
    cursor.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`;
  };
  const stop = () => { from = null; cursor.style.opacity = 0; };
  stage.addEventListener('pointerdown', e => {
    from = { x: e.clientX, n: +angle.value }; stage.setPointerCapture(e.pointerId); follow(e); cursor.style.opacity = 1;
  });
  stage.addEventListener('pointermove', e => { if (from) { follow(e); show(from.n - Math.round((e.clientX - from.x) / STEP)); } });
  stage.addEventListener('pointerup', stop); stage.addEventListener('pointercancel', stop);
  angle.addEventListener('input', () => show(+angle.value));
  show(+angle.value);
}

/* ---------- Copia dell'email ---------- */
if (navigator.clipboard) {
  const b = $('copy'), label = b.textContent;
  b.hidden = false; b.setAttribute('aria-live', 'polite');
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('divicocarlo97@gmail.com'); b.textContent = 'Indirizzo copiato'; }
    catch { b.textContent = 'Copia non riuscita'; }
    setTimeout(() => { b.textContent = label; }, 2500);
  });
}
