// Runs once per page: menu button, videos, and the filters on News and Publications.
function initPage(root) {
  // Photos of a post fill whole rows without being cut. data-rows on the gallery says how: "2,3" is a row of two, then
  // a row of three; "1+2" is one large photo with two smaller ones above each other beside it. Without it: rows of two first,
  // as many as the number needs, then rows of three.
  for (const g of root.querySelectorAll('.gallery')) {
    const imgs = [...g.querySelectorAll('img')], n = imgs.length, shape = (i) => i.getAttribute('width') / i.getAttribute('height');
    const twos = n < 2 ? 0 : [0, 2, 1][n % 3], auto = n < 2 ? [n] : [...Array(twos).fill(2), ...Array((n - 2 * twos) / 3).fill(3)];
    const rows = (g.dataset.rows || auto.join()).split(','), add = (a, b) => a + b;
    const share = (i, w) => { if (i.srcset) i.sizes = `(min-width: 641px) ${Math.ceil(84 * w)}vw, 92vw`; };
    let k = 0, widest = Infinity;
    for (const row of rows) {
      const [first, beside] = row.split('+').map(Number);
      if (beside) {
        const big = imgs[k], small = imgs.slice(k + 1, k + 1 + beside), stack = document.createElement('div');
        const part = 1 / (1 + shape(big) * small.map((i) => 1 / shape(i)).reduce(add));
        big.after(stack); stack.className = 'stack'; stack.append(...small); big.classList.add('big');
        g.style.setProperty('--part', part); g.style.setProperty('--gaps', 1 + shape(big) * (beside - 1));
        share(big, 1 - part); small.forEach((i) => share(i, part));
        widest = Math.min(widest, 720 * shape(big) / (1 - part)); k += 1 + beside;
      } else {
        const now = imgs.slice(k, k + first), sum = now.map(shape).reduce(add);
        for (const i of now) { i.style.setProperty('--w', shape(i) / sum); i.style.setProperty('--n', first - 1); share(i, shape(i) / sum); }
        widest = Math.min(widest, (first > 1 ? 720 : 790) * sum); k += first;
      }
    }
    // Phones: the first photo across, then pairs; when that leaves one over, a second photo across or a last row of three.
    const phone = n < 4 ? [1, ...(n > 2 ? [2] : n > 1 ? [1] : [])] : n === 4 ? [1, 1, 2] : [1, ...Array((n - (n % 2 ? 1 : 4)) / 2).fill(2), ...(n % 2 ? [] : [3])];
    for (let i = 0; i < n;) {
      const now = imgs.slice(i, i += phone.shift()), sum = now.map(shape).reduce(add);
      for (const x of now) { x.style.setProperty('--pw', shape(x) / sum); x.style.setProperty('--pn', now.length - 1); }
    }
    // Rows stay lower than the window: a narrower gallery rather than a taller one.
    g.style.maxWidth = Math.round(widest) + 'px';
  }
  // Research and Publications: the bar of links gets its background once it sticks, and marks the current part.
  // On a page without a title strip (EXCAD FEM) the bar always has its background. A link without data-part leads to another page.
  // A link can stand for several parts (data-part="y2019 y2018"). Links whose parts a search has hidden are dimmed.
  const sub = root.querySelector('.sub');
  if (sub) {
    const links = [...sub.querySelectorAll('[data-part]')], row = sub.querySelector('.in'), head = root.querySelector('.head');
    const parts = links.map((l) => l.dataset.part.split(' ').map((id) => root.querySelector('#' + id))), shown = (list) => list.find((p) => p.getClientRects().length);
    let last = -1;
    const mark = () => {
      if (!sub.isConnected) return removeEventListener('scroll', mark);
      const line = sub.getBoundingClientRect().bottom, now = parts.findLastIndex((p) => shown(p)?.getBoundingClientRect().top <= line + 90);
      if (head) sub.classList.toggle('stuck', head.getBoundingClientRect().bottom < line);
      links.forEach((l, i) => { if (i === now) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); l.classList.toggle('off', !shown(parts[i])); });
      // Where the links do not all fit, the current one is kept in view.
      if (now !== last && row.scrollWidth > row.clientWidth) row.scrollTo({ left: now < 0 ? 0 : links[now].offsetLeft - row.offsetLeft - (row.clientWidth - links[now].offsetWidth) / 2, behavior: 'smooth' });
      last = now;
    };
    links.forEach((l, i) => l.addEventListener('click', (e) => { const p = shown(parts[i]); if (p && p !== parts[i][0]) { e.preventDefault(); p.scrollIntoView(); } }));
    for (const e of ['input', 'change', 'click']) root.addEventListener(e, () => requestAnimationFrame(mark));
    addEventListener('scroll', mark, { passive: true }); addEventListener('resize', mark); mark();
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const videos = [...root.querySelectorAll('video.auto')], motion = root.querySelector('.motion');
  let on = !still || !motion;
  const seen = new Set(), held = new Set();
  // iPhones in Low Power Mode refuse to start a video by themselves. A moving picture (assets/img/moving/, same name) then takes its place; until it has loaded, the first touch starts the videos.
  const stand = new Map(), refused = new Set();
  // data-from (seconds): where the story of a looped video begins. It starts there each time the video comes into view; without motion, data-still, the last scene, is shown.
  const rewind = (v) => { if (v.dataset.from && v.readyState) v.currentTime = v.dataset.from; };
  for (const v of videos) if (v.dataset.from) {
    if (still) v.poster = v.dataset.still;
    else if (v.readyState) rewind(v); else v.addEventListener('loadedmetadata', () => rewind(v), { once: true });
  }
  const play = (v) => {
    if (stand.get(v)?.isConnected) return;
    v.play().then(() => refused.delete(v), (e) => {
      if (e.name !== 'NotAllowedError' || refused.has(v)) return;
      refused.add(v);
      const i = new Image(); i.className = v.className; i.alt = v.getAttribute('aria-label') || ''; i.width = v.width; i.height = v.height;
      i.onload = () => { if (v.isConnected && v.paused && refused.has(v) && on && !held.has(v)) { v.replaceWith(i); stand.set(v, i); } };
      // A tap on the picture stops it: the video comes back, paused, and the next tap plays it.
      i.onclick = () => { i.replaceWith(v); stand.delete(v); refused.delete(v); if (motion) { on = false; apply(); } else held.add(v); };
      i.src = v.getAttribute('src').replace('/video/', '/img/moving/').replace('.mp4', '.webp');
    });
  };
  const touch = (e) => { if (!root.isConnected || e.target.closest?.('.auto')) return; for (const v of refused) if (on && seen.has(v) && !held.has(v)) play(v); };
  for (const t of ['touchend', 'click']) document.addEventListener(t, touch, { capture: true, passive: true });
  const due = new Map();
  const apply = () => {
    for (const v of videos) { v.muted = true; if (!on || !seen.has(v) || held.has(v)) { v.pause(); continue; }
      if (due.has(v)) continue;
      // Pictures side by side start one after another on wide screens.
      const wait = innerWidth > 960 && !v.dataset.started ? Number(v.dataset.wait || 0) : 0;
      v.dataset.started = 1;
      if (wait) due.set(v, setTimeout(() => { due.delete(v); if (on && seen.has(v) && !held.has(v)) play(v); }, wait)); else play(v);
    }
    if (motion) motion.textContent = on ? motion.dataset.pause : motion.dataset.play;
  };
  const watch = new IntersectionObserver((list) => {
    for (const e of list) {
      const v = e.target, part = e.intersectionRatio;
      if (!v.dataset.from) { if (part >= .25) seen.add(v); else seen.delete(v); continue; }
      // The pictures on Research start once half of them shows (or they fill much of the window), and stop and go back to the beginning when they have left it.
      if (part >= .5 || e.intersectionRect.height > innerHeight * .4) seen.add(v);
      else if (part < .05 && seen.delete(v)) { clearTimeout(due.get(v)); due.delete(v); delete v.dataset.started; v.pause(); if (!held.has(v)) rewind(v); }
    }
    apply();
  }, { threshold: [0, .05, .15, .25, .33, .42, .5] });
  videos.forEach((v) => watch.observe(v));
  // The home video stops and restarts on a click or tap; the button appears only for keyboard users.
  if (motion) { motion.onclick = () => { on = !on; apply(); }; for (const v of videos) v.onclick = () => { on = v.paused; apply(); }; }
  // A video in a figure stops and restarts by itself, with a click, a tap, Enter or the space bar.
  else for (const v of videos) {
    const flip = () => { if (v.paused) { held.delete(v); play(v); } else { held.add(v); v.pause(); } };
    if (still) held.add(v);
    v.tabIndex = 0; v.title = 'Click to pause or play';
    v.onclick = flip; v.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } };
  }
  apply();
  // Research pictures on the home page stay still, and move while the pointer is on them.
  if (!still && matchMedia('(hover: hover)').matches) for (const a of root.querySelectorAll('.tiles a')) {
    const pic = a.querySelector('.pic');
    let v;
    const go = () => {
      if (!v) {
        v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.src = pic.dataset.video;
        v.onplaying = () => { if (a.matches(':hover, :focus-visible')) pic.classList.add('on'); };
        pic.append(v);
      }
      v.currentTime = 0; v.play().catch(() => {});
    };
    const stop = () => { if (v && !a.matches(':hover, :focus-visible')) { v.pause(); pic.classList.remove('on'); } };
    a.onmouseenter = a.onfocus = go; a.onmouseleave = a.onblur = stop;
  }
  mail(root);
  if (!still) { appear(root); for (const b of root.querySelectorAll('.build')) build(b); }
  // Lists of papers under the research topics start folded on phones.
  if (matchMedia('(max-width: 860px)').matches) for (const d of root.querySelectorAll('details.rel')) d.open = false;

  for (const box of root.querySelectorAll('.find')) {
    const items = [...root.querySelectorAll(box.dataset.find)], groups = [...root.querySelectorAll(box.dataset.group)];
    const input = box.querySelector('input'), chips = [...box.querySelectorAll('button')], none = box.querySelector('.none');
    // Menus that can be combined (data-by="topic" looks at each item's data-topic). Each shows how many items its choices would leave.
    const menus = [...box.querySelectorAll('select')], has = (i, m, v) => !v || (i.dataset[m.dataset.by] || '').split(' ').includes(v);
    for (const m of menus) for (const o of m.options) o.dataset.name = o.textContent;
    let topic = '';
    const run = () => {
      const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
      let count = 0;
      for (const i of items) {
        const text = i.textContent.toLowerCase();
        i.hidden = (topic && i.dataset.topic !== topic && !(i.dataset.topic || '').split(' ').includes(topic)) || !words.every((w) => text.includes(w));
        i.found = !i.hidden;
        if (!menus.every((m) => has(i, m, m.value))) i.hidden = true;
        if (!i.hidden) count++;
      }
      for (const g of groups) g.hidden = ![...g.querySelectorAll(box.dataset.find.split(' ').pop())].some((i) => !i.hidden);
      for (const m of menus) for (const o of m.options) {
        const n = items.filter((i) => i.found && has(i, m, o.value) && menus.every((x) => x === m || has(i, x, x.value))).length;
        if (o.value) { o.textContent = `${o.dataset.name} (${n})`; o.disabled = !n && !o.selected; }
      }
      none.textContent = words.length || topic || menus.some((m) => m.value) ? (count === 1 ? '1 result' : count + ' results') : '';
    };
    input.oninput = run;
    menus.forEach((m) => { m.onchange = run; });
    if (menus.length) run();
    chips.forEach((c) => { c.onclick = () => { topic = c.dataset.topic; chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c))); run(); }; });
  }
}
// Headings, text and pictures below the first screen fade in and rise a little, once, when they come into view.
// Only this function ever hides them, so without it (no JavaScript, reduced motion, print) everything simply shows.
// Pictures that blend into the background (.ill, .pic img) must be moved themselves, not inside a moving box.
function appear(root) {
  const parts = ['.about > *', '.band .in > h2, .gf h2, .grp > h2, .cg > h2, .pg', '.latest .row, .sponsors .in > p', '.tiles .pic img', '.tiles strong', '.tiles span', '.cards.four .card',
    '.ap > div', '.area .ill, .area .txt, .area .ev', '.pi', '.people .person:has(img)', '.cl article', '.reach > div, .write > div', '.gallery img'];
  const waiting = new Map();
  const watch = new IntersectionObserver((list) => {
    const now = list.filter((e) => e.isIntersecting && waiting.has(e.target));
    for (const e of list) {
      if (waiting.has(e.target)) continue;
      // First look, right after the page opens: what is on the screen already stays as it is.
      if (e.boundingClientRect.top < innerHeight) { watch.unobserve(e.target); continue; }
      const move = e.target.animate({ opacity: [0, 1], translate: ['0 20px', '0 0'] }, { duration: 600, easing: 'cubic-bezier(.2, .7, .2, 1)', fill: 'backwards' });
      move.pause(); waiting.set(e.target, move);
    }
    // Neighbours in a row follow each other from left to right.
    const columns = [...new Set(now.map((e) => Math.round(e.boundingClientRect.left)))].sort((a, b) => a - b);
    for (const e of now) {
      const move = waiting.get(e.target);
      move.effect.updateTiming({ delay: 80 * Math.min(4, columns.indexOf(Math.round(e.boundingClientRect.left))) });
      move.play(); watch.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  for (const e of root.querySelectorAll(parts.join(', '))) watch.observe(e);
  addEventListener('beforeprint', () => { for (const move of waiting.values()) move.cancel(); });
}
// A picture whose parts appear one after another: thin lines reach out from the part before, and the next part grows with them.
// The names below appear with their parts. It plays once, when it is first on the screen, and stays finished.
// Pointing at it with a mouse or tapping it fades the later parts and plays it again.
// data-step: 1 or 2. data-zoom="x y s": the part starts moved by x y (picture = 1000 wide) at the size s. data-spread="x% y%": it spreads from this point.
function build(box) {
  const parts = [...box.parentNode.querySelectorAll('[data-step]')], begin = [.7, 2.6], grow = 1.4, fade = .5, done = begin[1] + grow;
  const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x < .5 ? 4 * x * x * x : 1 - (2 - 2 * x) ** 3 / 2; };
  let time = 0, last = 0, frame = 0, seen = false, was = '';
  const draw = () => {
    const step = begin.map((b) => (time - b) / grow), out = 1 - ease((time - done) / fade);
    const now = step.map((x) => Math.min(1, Math.max(0, x))).join() + out;
    if (now === was) return;
    was = now; box.classList.add('on');
    const unit = box.clientWidth / 1000;
    for (const p of parts) {
      const x = step[p.dataset.step - 1], e = ease(x);
      p.style.opacity = x <= 0 ? 0 : out * (p.localName === 'line' ? 1 : Math.min(1, p.dataset.zoom ? x * 6 : p.dataset.spread ? 1 : p.localName === 'span' ? ease(x * 1.6 - .6) : x * 8));
      if (p.localName === 'line') {
        const [a, b] = p.dataset.from.split(' ').map(Number), k = p.parentNode.parentNode.querySelector('[data-spread]') ? ease(x * 1.8) : e;
        p.end ||= [p.x2.baseVal.value, p.y2.baseVal.value];
        p.setAttribute('x2', a + (p.end[0] - a) * k); p.setAttribute('y2', b + (p.end[1] - b) * k);
      } else if (p.dataset.zoom) {
        const [a, b, s] = p.dataset.zoom.split(' ').map(Number);
        p.style.transform = e < 1 ? `translate(${a * unit * (1 - e)}px, ${b * unit * (1 - e)}px) scale(${s + (1 - s) * e})` : '';
      } else if (p.dataset.spread) {
        const r = 135 * ease(x * 1.8 - .8);
        p.style.webkitMaskImage = p.style.maskImage = r < 135 ? `radial-gradient(circle farthest-corner at ${p.dataset.spread}, #000 ${r - 25}%, transparent ${r}%)` : '';
      }
    }
  };
  const run = (now) => {
    if (!box.isConnected) return;
    const before = time;
    time += Math.min(.05, (now - last) / 1000); last = now;
    if (before < done && time >= done) { time = done; draw(); frame = 0; return; }
    if (time >= done + fade) time = begin[0] / 2;
    draw(); frame = requestAnimationFrame(run);
  };
  const start = () => new IntersectionObserver(([e]) => {
    cancelAnimationFrame(frame);
    frame = 0; seen = e.isIntersecting;
    if (seen && time !== done) { last = performance.now(); frame = requestAnimationFrame(run); }
  }, { threshold: .3 }).observe(box);
  const again = () => { if (seen && !frame && time === done) { last = performance.now(); frame = requestAnimationFrame(run); } };
  box.parentNode.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') again(); });
  box.parentNode.addEventListener('click', again);
  Promise.allSettled([...box.querySelectorAll('img')].map((i) => i.decode())).then(start);
}
// Email addresses are written with [at] in the pages, to keep them from address collectors, and become links here.
function mail(root) {
  for (const a of root.querySelectorAll('a.em')) { a.textContent = a.dataset.u + '@' + a.dataset.d; a.href = 'mailto:' + a.textContent; }
}
function initMenu() {
  const b = document.querySelector('.mb'), nav = document.getElementById('menu');
  const show = (open) => { nav.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open)); b.setAttribute('aria-label', open ? 'Close menu' : 'Menu'); };
  b.onclick = () => { show(!nav.classList.contains('open')); };
  nav.addEventListener('click', () => show(false));
}
initMenu();
initPage(document);
