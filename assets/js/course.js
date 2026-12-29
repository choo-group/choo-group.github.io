// Moving pictures of the course pages and of the cards on Teaching. A part or course with `motion:` gets a canvas in place of its still picture.
// Every picture on the screen moves, each at its own pace; on phones only the one nearest the middle does. A click pauses on a course page.
// Visitors who prefer reduced motion see the finished state, and a picture plays once when they click it.
(() => {
  const W = 440, H = 260, NAVY = '#0f0f70', ORANGE = '#f78f1e', PALE = '#8b8bc4', GREY = '#9a9a8c', INK = '#22222e', TAU = 2 * Math.PI;
  const clamp = (v) => Math.min(1, Math.max(0, v)), ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };

  // The damped vibration x'' + 0.2 x' + x = 0, x(0) = 1, x'(0) = 0, in closed form.
  const Z = 0.1, WD = Math.sqrt(1 - Z * Z), exact = (t) => Math.exp(-Z * t) * (Math.cos(WD * t) + Z / WD * Math.sin(WD * t));
  // A damped pendulum let go from high up, θ'' + 0.2 θ' + sin θ = 0, θ(0) = 2.6, θ'(0) = 0. The equation is nonlinear and has no solution
  // in closed form, so it is computed with the fourth-order Runge–Kutta method and step h, up to t = 14.
  const pendulum = (h) => {
    const f = ([x, v]) => [v, -0.2 * v - Math.sin(x)], add = (y, k, s) => [y[0] + s * k[0], y[1] + s * k[1]], out = [[0, 2.6]];
    let y = [2.6, 0];
    for (let i = 1; i <= Math.round(14 / h); i++) {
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
    // Part 2: a two-story building let go from a bent position, m x″ + k [2 -1; -1 1] x = 0, where x₁ is the lower floor and x₂ the upper one
    // (equal floor masses and story stiffnesses; m = k = 1). The eigenvalue problem K v = ω² v gives two modes; the motion of the building is their sum at every moment.
    building: { length: 9.5, start() {
      const [a, b, d] = [2, -1, 1], mean = (a + d) / 2, r = Math.hypot((a - d) / 2, b);
      this.modes = [mean - r, mean + r].map((w2) => { const v = [-b, a - w2], n = Math.hypot(...v); return { w: Math.sqrt(w2), v: v.map((x) => x / n) }; });
      const x0 = [32.5, 21.5]; for (const m of this.modes) m.q = x0[0] * m.v[0] + x0[1] * m.v[1];
    }, draw(c, s, k) {
      const t = 6 * Math.PI / this.modes[0].w * clamp((s - 0.5) / 8.5), parts = this.modes.map((m) => m.v.map((x) => m.q * x * Math.cos(m.w * t))), sum = [0, 1].map((i) => parts[0][i] + parts[1][i]);
      const base = 220, story = 70, half = 28;
      const frame = (x, u, color, name) => {
        const at = [0, ...u];
        line(c, [[x, base], [x, base - 2 * story - 14]], GREY, 1, [3, 4]); line(c, [[x - half - 12, base], [x + half + 12, base]], GREY, 1.5);
        for (const side of [-half + 4, half - 4]) for (const i of [0, 1]) line(c, curve((q) => [x + side + at[i] + (at[i + 1] - at[i]) * q * q * (3 - 2 * q), base - story * (i + q)], 0, 1, 0.05), color, 2);
        for (const i of [1, 2]) { c.fillStyle = color; c.beginPath(); c.roundRect(x + at[i] - half, base - story * i - 6, 2 * half, 12, 3); c.fill(); dot(c, x + at[i], base - story * i, 4); }
        text(c, name, x, base + 8 + 13 * k, { size: 14 * k, align: 'center' });
      };
      frame(90, sum, NAVY, 'Building'); frame(241, parts[0], PALE, 'Mode 1'); frame(376, parts[1], PALE, 'Mode 2');
      text(c, '=', 166, base - story + 7, { size: 20 * k, align: 'center' }); text(c, '+', 314, base - story + 7, { size: 20 * k, align: 'center' });
      // The floors are named on the building, and the equation shows its matrix; the entries that tie the floors together are orange
      const z = 14 * k, sub = 0.68 * z, x = (i, dd = '') => ({ s: 'x', i, dd }), wide = (q, size = z) => { c.font = `${size}px Poppins, Arial, sans-serif`; return c.measureText(q).width; };
      const width = (q) => (typeof q === 'object' ? wide('x') + Math.max(wide(q.i, sub), wide(q.dd)) : wide(q));
      const put = (q, left, y, color = INK) => {
        if (typeof q !== 'object') { text(c, q, left, y, { size: z, color }); return; }
        const w = text(c, 'x', left, y, { size: z, italic: true }); text(c, q.i, left + w, y + 0.24 * z, { size: sub }); if (q.dd) text(c, q.dd, left + w, y - 0.1 * z, { size: z });
      };
      [1, 2].forEach((i) => put(x(`${i}`), 90 + sum[i - 1] - half - 5 - width(x(`${i}`)), base - story * i + 5));
      const terms = ['m', [[x('1', '″')], [x('2', '″')]], '+', 'k', [['2', '−1'], ['−1', '1']], [[x('1')], [x('2')]], '=', [['0'], ['0']]], mid = 31, gap = 0.75 * z, pad = 0.42 * z;
      // Digits line up in each column; a minus sign hangs to the left of its digit, in a space that the whole column keeps free
      const signed = (q) => typeof q === 'string' && q[0] === '−', digit = (q) => (signed(q) ? q.slice(1) : q), room = (m, j) => (m.some((row) => signed(row[j])) ? wide('−') : 0);
      const columns = (m) => m[0].map((_, j) => room(m, j) + Math.max(...m.map((row) => width(digit(row[j]))))), size = (m) => (Array.isArray(m) ? columns(m).reduce((a, b) => a + b) + gap * (m[0].length - 1) + 2 * pad : wide(m) + (m === '+' || m === '=' ? 0.7 * z : 0));
      let left = 430 - terms.reduce((a, m) => a + size(m) + 0.34 * z, -0.34 * z);
      for (const m of terms) {
        const w = size(m);
        if (!Array.isArray(m)) text(c, m, left + w / 2, mid + 0.35 * z, { size: z, italic: m === 'm' || m === 'k', align: 'center' });
        else {
          let at = left + pad; const h = 1.42 * z;
          columns(m).forEach((cw, j) => { m.forEach((row, i) => {
            const free = room(m, j), q = digit(row[j]), px = at + free + (cw - free - width(q)) / 2, py = mid + (i ? 1.08 : -0.34) * z, color = signed(row[j]) ? '#b45f06' : INK;
            put(q, px, py, color); if (signed(row[j])) put('−', px - wide('−'), py, color);
          }); at += cw + gap; });
          for (const [e, d] of [[left, 4], [left + w, -4]]) line(c, [[e + d, mid - h], [e, mid - h], [e, mid + h], [e + d, mid + h]], INK, 1.2);
        }
        left += w + 0.34 * z;
      }
    } },
    // Part 3: a large swing, found one step at a time. There is no exact curve to compare with
    pendulum: { length: 9, pts: pendulum(0.5), draw(c, s, k) {
      const X = (t) => 212 + 14 * t, Y = (q) => 160 - 40 * q, px = 92, py = 118, L = 78, at = (q) => [px + L * Math.sin(q), py + L * Math.cos(q)];
      const pts = this.pts, n = clamp((s - 0.5) / 8) * (pts.length - 1), done = Math.floor(n + 1e-9), next = pts[Math.min(done + 1, pts.length - 1)], q = pts[done][1] + (n - done) * (next[1] - pts[done][1]);
      line(c, [[px, 14], [px, 214]], GREY, 1, [3, 4]);
      line(c, [[px, py], at(2.6)], '#dcdcec', 2.5); dot(c, ...at(2.6), 13, '#dcdcec');
      for (let i = Math.max(0, done - 5); i < done; i++) { c.globalAlpha = 0.12 + 0.1 * (i - done + 6); dot(c, ...at(pts[i][1]), 9, PALE); } c.globalAlpha = 1;
      const [x, y] = at(q); line(c, [[px, py], [x, y]], NAVY, 2.5); dot(c, px, py, 4, NAVY); dot(c, x, y, 13, NAVY); dot(c, x, y);
      line(c, [[212, 48], [212, 246]], GREY, 1); line(c, [[204, 160], [430, 160]], GREY, 1);
      text(c, 'θ', 200, 64, { size: 15 * k, italic: true, align: 'right' }); text(c, 't', 430, 166 + 12 * k, { size: 15 * k, italic: true, align: 'right' });
      // One Runge–Kutta step, written as in the lecture notes: the increments k contain the time step. The two points it links have the same colors in the graph
      const z = 14.5 * k, small = 0.66 * z, NEW = '#b45f06', wide = (v, size = z, italic = false) => { c.font = `${italic ? 'italic ' : ''}${size}px Poppins, Arial, sans-serif`; return c.measureText(v).width; };
      const terms = [['θ', 'n+1', NEW], ' = ', ['θ', 'n', NAVY], ' + ', '/', ' (', ['k', '1'], ' + 2', ['k', '2'], ' + 2', ['k', '3'], ' + ', ['k', '4'], ')'], sixth = wide('6') + 4;
      const size = (m) => (m === '/' ? sixth : typeof m === 'string' ? wide(m) : wide(m[0], z, true) + wide(m[1], small, m[0] === 'θ') + 1); let left = 430 - terms.reduce((a, m) => a + size(m), 0);
      for (const m of terms) {
        if (m === '/') { const x = left + sixth / 2; text(c, '1', x, 26 - 0.28 * z, { size: z, align: 'center' }); text(c, '6', x, 26 + 1.02 * z, { size: z, align: 'center' }); line(c, [[left, 26], [left + sixth, 26]], INK, 1.2); }
        else if (typeof m === 'string') text(c, m, left, 26 + 0.35 * z, { size: z });
        else { const w = text(c, m[0], left, 26 + 0.35 * z, { size: z, italic: true, color: m[2] || INK }); text(c, m[1], left + w + 0.5, 26 + 0.58 * z, { size: small, italic: m[0] === 'θ', color: m[2] || INK }); }
        left += size(m);
      }
      line(c, pts.slice(0, done + 1).map(([t, v]) => [X(t), Y(v)]), ORANGE, 1.6); pts.slice(0, done + 1).forEach(([t, v]) => dot(c, X(t), Y(v), 3.4));
      if (done > 0) { dot(c, X(pts[done - 1][0]), Y(pts[done - 1][1]), 4.6, NAVY); dot(c, X(pts[done][0]), Y(pts[done][1]), 4.6, NEW); }
    } },
  };

  // Scenes of other courses, from the file named by `scenes:` in the course's front matter
  if (window.courseScenes) Object.assign(scenes, window.courseScenes({ NAVY, ORANGE, PALE, GREY, INK, TAU, clamp, ease, line, dot, text, arrow, curve }));

  const figures = [];
  for (const img of document.querySelectorAll('img[data-motion]')) {
    const scene = scenes[img.dataset.motion]; if (!scene) continue;
    if (scene.start) scene.start();
    const canvas = document.createElement('canvas'), c = canvas.getContext('2d'), f = { canvas, scene, seen: 0, rest: 0, time: scene.length };
    canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', img.alt);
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

  // Phones: the picture nearest the middle of the screen plays and repeats. Wider windows: every picture on screen plays at its own
  // easy pace, starting a little after its neighbor, and rests in its final state before it repeats.
  const phone = matchMedia('(max-width: 640px)'), HOLD = 3, PACE = 0.8, off = (f) => { const b = f.canvas.getBoundingClientRect(); return Math.abs(b.top + b.height / 2 - innerHeight / 2); };
  const finish = (f) => { f.time = f.scene.length; f.draw(); }, middle = () => figures.filter((f) => f.seen >= 0.6).sort((a, b) => off(a) - off(b))[0] || null;
  const play = (f, dt, pace, hold) => {
    if (f.rest > 0) { if ((f.rest -= dt) <= 0) f.time = 0; return; }
    f.time += dt * pace; if (f.time >= f.scene.length) { f.time = f.scene.length; f.rest = hold; } f.draw();
  };
  let now = null, last = 0, frame = 0, paused = false;
  const first = () => figures.forEach((f, i) => { finish(f); f.rest = 0.4 + 0.7 * (i % 3); });
  const tick = (ms) => {
    frame = 0; const dt = Math.min(0.05, Math.max(0, ms - last) / 1000); last = ms;
    if (phone.matches) {   // hand over as soon as another picture reaches the middle
      const f = middle(); if (f !== now) { if (now) finish(now); now = f; if (f) { f.time = 0; f.rest = 0; } }
      if (now) play(now, dt, 1, 1.5);
    } else for (const f of figures) if (f.seen >= 0.3) play(f, dt, PACE, HOLD);
    wake();
  };
  const wake = () => { if (!frame && !paused && figures.some((f) => f.seen >= 0.3)) frame = requestAnimationFrame(tick); };
  const watch = new IntersectionObserver((list) => { for (const e of list) figures.find((f) => f.canvas === e.target).seen = e.intersectionRatio; if (!frame) last = performance.now(); wake(); }, { threshold: [0, 0.3, 0.6, 1] });
  first(); phone.addEventListener('change', () => { now = null; first(); });
  for (const f of figures) { watch.observe(f.canvas); if (f.canvas.closest('.parts')) f.canvas.addEventListener('click', () => { paused = !paused; last = performance.now(); wake(); }); }
})();
