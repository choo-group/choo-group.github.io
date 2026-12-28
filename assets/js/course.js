// Moving pictures of a course page. A part whose front matter has `motion:` gets a canvas in place of its still picture.
// Only one picture moves at a time; the others rest in their finished state. On wide screens they take turns from left to right.
// Where they stand below each other, the one nearest the middle of the screen moves at once and repeats. A click pauses.
// Visitors who prefer reduced motion see the finished state, and a picture plays once when they click it.
(() => {
  const W = 440, H = 260, NAVY = '#0f0f70', ORANGE = '#f78f1e', PALE = '#8b8bc4', GREY = '#9a9a8c', INK = '#22222e', TAU = 2 * Math.PI;
  const clamp = (v) => Math.min(1, Math.max(0, v)), ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };

  // The damped vibration x'' + 0.2 x' + x = 0, x(0) = 1, x'(0) = 0, in closed form.
  const Z = 0.1, WD = Math.sqrt(1 - Z * Z), exact = (t) => Math.exp(-Z * t) * (Math.cos(WD * t) + Z / WD * Math.sin(WD * t));
  // The same vibration computed with the fourth-order Runge–Kutta method and step h, up to t = 12.
  const rk4 = (h) => {
    const f = ([x, v]) => [v, -2 * Z * v - x], add = (y, k, s) => [y[0] + s * k[0], y[1] + s * k[1]], out = [[0, 1]];
    let y = [1, 0];
    for (let i = 1; i <= Math.round(12 / h); i++) {
      const a = f(y), b = f(add(y, a, h / 2)), c = f(add(y, b, h / 2)), d = f(add(y, c, h));
      y = [0, 1].map((j) => y[j] + h / 6 * (a[j] + 2 * b[j] + 2 * c[j] + d[j]));
      out.push([i * h, y[0]]);
    }
    return out;
  };

  // Drawing helpers. k enlarges the lettering where the picture is small.
  const line = (c, pts, color, width = 2.5, dash = []) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.strokeStyle = color; c.lineWidth = width; c.setLineDash(dash); c.stroke(); c.setLineDash([]); };
  const dot = (c, x, y, r = 4.5, color = ORANGE) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = color; c.fill(); };
  const text = (c, s, x, y, { size = 15, align = 'left', italic = false, color = INK } = {}) => { c.font = `${italic ? 'italic ' : ''}${size}px Poppins, Arial, sans-serif`; c.textAlign = align; c.fillStyle = color; c.fillText(s, x, y); return c.measureText(s).width; };
  const arrow = (c, x0, y0, x1, y1, color, width = 3) => {
    const l = Math.hypot(x1 - x0, y1 - y0), u = [(x1 - x0) / l, (y1 - y0) / l], b = [x1 - 11 * u[0], y1 - 11 * u[1]];
    line(c, [[x0, y0], b], color, width);
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(b[0] - 5 * u[1], b[1] + 5 * u[0]); c.lineTo(b[0] + 5 * u[1], b[1] - 5 * u[0]); c.closePath(); c.fillStyle = color; c.fill();
  };
  const curve = (f, from, to, step) => { const p = []; for (let t = from; t < to; t += step) p.push(f(t)); p.push(f(to)); return p; };

  const scenes = {
    // Part 1: a mass on a spring and a damper, and its position drawn over time.
    vibration: { length: 8.5, draw(c, s, k) {
      const t = Math.min(25, 25 * clamp((s - 0.5) / 7.6)), A = 50, y0 = 184, m = 60, top = 12, X = (q) => 128 + q * 11.8, Y = (q) => y0 - A * q, y = Y(exact(t)), head = y - 16;
      line(c, [[24, top], [96, top]], GREY, 1.5);
      for (let i = 0; i < 9; i++) line(c, [[28 + 8 * i, top], [34 + 8 * i, top - 7]], GREY, 1);
      // Spring
      const a = top + 10, b = head - 10, coils = [[44, top], [44, a]];
      for (let i = 0; i < 14; i++) coils.push([44 + (i % 2 ? -9 : 9), a + (b - a) * (i + 0.5) / 14]);
      line(c, [...coils, [44, b], [44, head]], NAVY, 1.8);
      // Damper: the piston hangs from the ceiling, the cylinder moves with the mass
      line(c, [[78, top], [78, 108]], NAVY, 1.8); line(c, [[70, 108], [86, 108]], NAVY, 3.5);
      line(c, [[67, head - 101], [67, head - 4], [89, head - 4], [89, head - 101]], NAVY, 1.8); line(c, [[78, head - 4], [78, head]], NAVY, 1.8);
      c.fillStyle = NAVY; c.beginPath(); c.roundRect(m - 32, head, 64, 32, 4); c.fill();
      // Curve
      line(c, [[128, 100], [128, 246]], GREY, 1); line(c, [[118, y0], [432, y0]], GREY, 1);
      text(c, 'x', 118, 112, { size: 15 * k, italic: true, align: 'right' }); text(c, 't', 430, y0 + 6 + 12 * k, { size: 15 * k, italic: true, align: 'right' });
      if (t > 0) line(c, curve((q) => [X(q), Y(exact(q))], 0, t, 0.08), NAVY);
      line(c, [[m + 32, y], [X(t) - 5, y]], ORANGE, 1.2, [3, 4]); dot(c, m, y); dot(c, X(t), y, 5.5);
      text(c, 'x″ + 0.2 x′ + x = 0', 430, 48, { size: 16 * k, italic: true, align: 'right' });
    } },
    // Part 2: the matrix A = [3 1; 1 3] acts on the plane. Vectors turn, its eigenvectors only stretch, by 4 and by 2.
    eigen: { length: 5.6, draw(c, s, k) {
      const e = ease((s - 0.7) / 3), cx = 270, cy = 130, S = 35, r = Math.SQRT1_2, M = [[1 + 2 * e, e], [e, 1 + 2 * e]];
      const at = ([x, y]) => [cx + S * x, cy - S * y], to = ([x, y]) => at([M[0][0] * x + M[0][1] * y, M[1][0] * x + M[1][1] * y]), round = (f) => curve((a) => f([Math.cos(a), Math.sin(a)]), 0, TAU, TAU / 120);
      line(c, [[cx, 8], [cx, 252]], GREY, 1); line(c, [[110, cy], [430, cy]], GREY, 1);
      line(c, round(at), NAVY, 1.4, [4, 4]); line(c, round(to), NAVY);
      for (const v of [[1, 0], [0, 1], [-1, 0], [0, -1]]) arrow(c, cx, cy, ...to(v), PALE, 2);
      for (const v of [[r, r], [-r, r]]) arrow(c, cx, cy, ...to(v), ORANGE, 3.2);
      // Matrix
      const z = 15 * k, x = 14, mid = 34 + 6 * k, w = text(c, 'A =', x, mid + 0.35 * z, { size: z, italic: true }), l = x + w + 8, n = 2.2 * z, h = 1.25 * z;
      for (const [q, i, j] of [['3', 0, 0], ['1', 1, 0], ['1', 0, 1], ['3', 1, 1]]) text(c, q, l + n * (0.5 + 1.0 * i) * 0.9 + 2, mid + (j ? 0.95 : -0.25) * z, { size: z, align: 'center' });
      const right = l + 1.8 * n + 4;
      line(c, [[l + 5, mid - h], [l, mid - h], [l, mid + h], [l + 5, mid + h]], INK, 1.3); line(c, [[right - 5, mid - h], [right, mid - h], [right, mid + h], [right - 5, mid + h]], INK, 1.3);
      // Eigenvalues appear with the stretch
      c.globalAlpha = ease((s - 3) / 0.7);
      const label = (sub, val, px, py, align) => {
        c.font = `${z}px Poppins, Arial, sans-serif`; const rest = ` = ${val}`, a = c.measureText('λ').width, b = 0.5 * z, left = align === 'right' ? px - a - b - c.measureText(rest).width : px;
        text(c, 'λ', left, py, { size: z }); text(c, sub, left + a, py + 0.25 * z, { size: 0.7 * z }); text(c, rest, left + a + b, py, { size: z });
      };
      label('1', 4, 379, 29, 'left'); label('2', 2, 200, 98, 'right');
      c.globalAlpha = 1;
    } },
    // Part 3: the vibration of Part 1 computed step by step, first with a large step, then with a small one.
    steps: { length: 7.4, coarse: rk4(1.5), fine: rk4(0.5), draw(c, s, k) {
      const X = (t) => 30 + 32 * t, Y = (q) => 130 - 100 * q, small = s >= 3.3, pts = small ? this.fine : this.coarse, n = small ? clamp((s - 3.6) / 2.8) * (pts.length - 1) : clamp((s - 0.4) / 2.1) * (pts.length - 1);
      line(c, [[30, 14], [30, 246]], GREY, 1); line(c, [[14, 130], [428, 130]], GREY, 1);
      text(c, 'x', 20, 34, { size: 15 * k, italic: true, align: 'right' }); text(c, 't', 428, 136 + 12 * k, { size: 15 * k, italic: true, align: 'right' });
      line(c, curve((t) => [X(t), Y(exact(t))], 0, 12, 0.05), NAVY);
      const done = Math.floor(n + 1e-9), go = pts.slice(0, done + 1).map(([t, q]) => [X(t), Y(q)]);
      if (done < pts.length - 1) { const [a, b] = [pts[done], pts[done + 1]], f = n - done; go.push([X(a[0] + f * (b[0] - a[0])), Y(a[1] + f * (b[1] - a[1]))]); }
      line(c, go, ORANGE, 1.6); pts.slice(0, done + 1).forEach(([t, q]) => dot(c, X(t), Y(q)));
      const z = 15 * k; c.font = `${z}px Poppins, Arial, sans-serif`;
      const left = 428 - c.measureText('Numerical').width, row = (i) => 24 + i * 1.45 * z;
      line(c, [[left - 34, row(0) - 5], [left - 10, row(0) - 5]], NAVY); text(c, 'Exact', left, row(0), { size: z });
      line(c, [[left - 34, row(1) - 5], [left - 10, row(1) - 5]], ORANGE, 1.6); dot(c, left - 22, row(1) - 5); text(c, 'Numerical', left, row(1), { size: z });
      text(c, small ? 'Step 0.5' : 'Step 1.5', left, row(2), { size: z });
    } },
  };

  // Scenes of other courses, from the file named by `scenes:` in the course's front matter
  if (window.courseScenes) Object.assign(scenes, window.courseScenes({ NAVY, ORANGE, PALE, GREY, INK, TAU, clamp, ease, line, dot, text, arrow, curve }));

  const figures = [];
  for (const img of document.querySelectorAll('.parts img[data-motion]')) {
    const scene = scenes[img.dataset.motion]; if (!scene) continue;
    if (scene.start) scene.start();
    const canvas = document.createElement('canvas'), c = canvas.getContext('2d'), f = { canvas, scene, seen: false, time: scene.length };
    canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', img.closest('figure').querySelector('figcaption').textContent);
    f.draw = () => {
      const box = getComputedStyle(canvas), width = canvas.clientWidth - 2 * parseFloat(box.paddingLeft); if (width <= 0) return;
      const px = Math.min(3, devicePixelRatio || 1), w = Math.round(width * px), h = Math.round(w * H / W);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      c.setTransform(w / W, 0, 0, w / W, 0, 0); c.clearRect(0, 0, W, H); c.lineJoin = c.lineCap = 'round';
      scene.draw(c, f.time, Math.min(1.4, Math.max(1, 12.5 / (15 * width / W))));
    };
    img.replaceWith(canvas); f.draw(); figures.push(f);
  }
  if (!figures.length) return;
  const all = () => figures.forEach((f) => f.draw());
  Promise.all(['15px Poppins', 'italic 15px Poppins'].map((f) => document.fonts.load(f))).then(all);
  addEventListener('resize', all);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const f of figures) f.canvas.addEventListener('click', () => {
      if (f.time < f.scene.length) return;
      let last = performance.now(); f.time = 0;
      const step = (ms) => { f.time = Math.min(f.scene.length, f.time + Math.min(0.05, Math.max(0, ms - last) / 1000)); last = ms; f.draw(); if (f.time < f.scene.length) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    return;
  }

  let now = null, rest = 0.6, last = 0, frame = 0, paused = false;
  const stacked = matchMedia('(max-width: 1040px)'), off = (f) => { const b = f.canvas.getBoundingClientRect(); return Math.abs(b.top + b.height / 2 - innerHeight / 2); };
  const middle = () => figures.filter((f) => f.seen).sort((a, b) => off(a) - off(b))[0] || null;
  const tick = (ms) => {
    frame = 0;
    if (stacked.matches) {   // hand over as soon as another picture reaches the middle
      const f = middle();
      if (f && f !== (now || f1)) { if (now) { now.time = now.scene.length; now.draw(); } now = f; now.time = 0; }
    }
    const dt = Math.min(0.05, (ms - last) / 1000); last = ms;
    if (now && !now.seen) { now.time = now.scene.length; now.draw(); now = null; rest = 0.3; }
    if (now) {
      now.time += dt;
      if (now.time >= now.scene.length) { now.time = now.scene.length; f1 = now; now = null; rest = stacked.matches ? 1.5 : figures.filter((f) => f.seen).length > 1 ? 1 : 2.5; }
      (now || f1).draw();
    } else if ((rest -= dt) <= 0) {
      const next = figures.indexOf(f1) + 1, order = [...figures.slice(next), ...figures.slice(0, next)];
      now = stacked.matches ? middle() : order.find((f) => f.seen) || null; if (now) now.time = 0;
    }
    wake();
  };
  let f1 = null;
  const wake = () => { if (!frame && !paused && figures.some((f) => f.seen)) frame = requestAnimationFrame(tick); };
  const watch = new IntersectionObserver((list) => { for (const e of list) figures.find((f) => f.canvas === e.target).seen = e.intersectionRatio >= 0.6; last = performance.now(); wake(); }, { threshold: [0, 0.6, 1] });
  for (const f of figures) { watch.observe(f.canvas); f.canvas.addEventListener('click', () => { paused = !paused; last = performance.now(); wake(); }); }
})();
