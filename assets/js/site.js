// Runs once per page: menu button, videos, and the filters on News and Publications.
function initPage(root) {
  // Photos of a post share one shape, the nearest to their average: wide, square or upright.
  for (const g of root.querySelectorAll('.gallery')) {
    const r = [...g.querySelectorAll('img')].map((i) => Math.log(i.getAttribute('width') / i.getAttribute('height')));
    const m = Math.exp(r.reduce((a, b) => a + b, 0) / r.length);
    if (m < 1.16) { g.style.setProperty('--shape', m < 0.87 ? '3 / 4' : '1'); g.classList.toggle('up', m < 0.87); }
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
