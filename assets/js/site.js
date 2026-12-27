// Runs once per page: menu button, videos, and the filters on News and Publications.
function initPage(root) {
  // Photos of a post fill whole rows without being cut: three in a row, and one or two rows of two when
  // the number asks for it (2, 2+2, 3+2, 3+3, ...). Rows of two go where all rows come out most equal in height.
  for (const g of root.querySelectorAll('.gallery')) {
    const imgs = [...g.querySelectorAll('img')], n = imgs.length;
    const r = imgs.map((i) => i.getAttribute('width') / i.getAttribute('height'));
    const twos = n < 2 ? 0 : [0, 2, 1][n % 3], count = twos + (n - 2 * twos) / 3;
    const split = (sizes) => { let k = 0; return sizes.map((s) => r.slice(k, k += s)); };
    const sum = (row) => row.reduce((a, b) => a + b, 0);
    let best = [n], score = Infinity;
    for (let i = count - 1; n > 1 && i >= 0; i--) for (let j = i; j >= 0; j--) {
      if (twos === 2 ? i === j : i !== j) continue;
      const sizes = Array.from({ length: count }, (_, k) => (twos && (k === i || k === j) ? 2 : 3)), h = split(sizes).map(sum);
      const s = Math.max(...h) / Math.min(...h);
      if (s < score - 0.05) { score = s; best = sizes; }
    }
    const phone = Array.from({ length: Math.ceil(n / 2) }, (_, k) => (n % 2 && !k ? 1 : 2));
    for (const [sizes, w, m] of [[best, '--w', '--n'], [phone, '--pw', '--pn']]) {
      let k = 0;
      for (const row of split(sizes)) for (const x of row) { imgs[k].style.setProperty(w, x / sum(row)); imgs[k++].style.setProperty(m, row.length - 1); }
    }
    // Upright photos: narrower rather than taller than the window.
    g.style.maxWidth = Math.round(660 * Math.min(...split(best).map(sum))) + 'px';
  }
  // Research: the bar of section links gets its background once it sticks, and marks the current part.
  const sub = root.querySelector('.sub');
  if (sub) {
    const links = [...sub.querySelectorAll('a')], parts = links.map((l) => root.querySelector('#' + l.dataset.part));
    const mark = () => {
      if (!sub.isConnected) return removeEventListener('scroll', mark);
      const line = sub.getBoundingClientRect().bottom, now = parts.findLastIndex((p) => p.getBoundingClientRect().top <= line + 90);
      sub.classList.toggle('stuck', root.querySelector('.head').getBoundingClientRect().bottom < line);
      links.forEach((l, i) => { if (i === now) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); });
    };
    addEventListener('scroll', mark, { passive: true }); addEventListener('resize', mark); mark();
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const videos = [...root.querySelectorAll('video.auto')], motion = root.querySelector('.motion');
  let on = !still || !motion;
  const seen = new Set(), held = new Set();
  const apply = () => {
    for (const v of videos) { v.muted = true; if (!on || !seen.has(v) || held.has(v)) { v.pause(); continue; }
      // Pictures side by side start one after another on wide screens.
      const wait = innerWidth > 960 && !v.dataset.started ? Number(v.dataset.wait || 0) : 0;
      v.dataset.started = 1;
      if (wait) setTimeout(() => { if (on && seen.has(v) && !held.has(v)) v.play().catch(() => {}); }, wait); else v.play().catch(() => {});
    }
    if (motion) motion.textContent = on ? motion.dataset.pause : motion.dataset.play;
  };
  const watch = new IntersectionObserver((list) => {
    for (const e of list) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }
    apply();
  }, { threshold: 0.25 });
  videos.forEach((v) => watch.observe(v));
  // The home video stops and restarts on a click or tap; the button appears only for keyboard users.
  if (motion) { motion.onclick = () => { on = !on; apply(); }; for (const v of videos) v.onclick = motion.onclick; }
  // A video in a figure stops and restarts by itself, with a click, a tap, Enter or the space bar.
  else for (const v of videos) {
    const flip = () => { if (v.paused) { held.delete(v); v.play().catch(() => {}); } else { held.add(v); v.pause(); } };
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
  if (!still) appear(root);
  // Lists of papers under the research topics start folded on phones.
  if (matchMedia('(max-width: 860px)').matches) for (const d of root.querySelectorAll('details.rel')) d.open = false;

  for (const box of root.querySelectorAll('.find')) {
    const items = [...root.querySelectorAll(box.dataset.find)], groups = [...root.querySelectorAll(box.dataset.group)];
    const input = box.querySelector('input'), chips = [...box.querySelectorAll('button')], none = box.querySelector('.none');
    let topic = '';
    const run = () => {
      const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
      let count = 0;
      for (const i of items) {
        const text = i.textContent.toLowerCase();
        i.hidden = (topic && i.dataset.topic !== topic) || !words.every((w) => text.includes(w));
        if (!i.hidden) count++;
      }
      for (const g of groups) g.hidden = ![...g.querySelectorAll(box.dataset.find.split(' ').pop())].some((i) => !i.hidden);
      none.textContent = words.length || topic ? (count === 1 ? '1 result' : count + ' results') : '';
    };
    input.oninput = run;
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
// Email addresses are written with [at] in the pages, to keep them from address collectors, and become links here.
function mail(root) {
  for (const a of root.querySelectorAll('a.em')) { a.textContent = a.dataset.u + '@' + a.dataset.d; a.href = 'mailto:' + a.textContent; }
}
function initMenu() {
  const b = document.querySelector('.mb'), nav = document.getElementById('menu');
  const show = (open) => { nav.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'Close' : 'Menu'; };
  b.onclick = () => { show(!nav.classList.contains('open')); };
  nav.addEventListener('click', () => show(false));
}
initMenu();
initPage(document);
