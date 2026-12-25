// Animation kit. Every value must come from t (seconds): no CSS animation, timers, Date or Math.random,
// because frames are rendered out of order by several pages at once.
const $ = (html, parent) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return parent.appendChild(d.firstElementChild); };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const P = (t, start, dur) => cl((t - start) / dur);              // progress 0..1
const mix = (a, b, k) => a + (b - a) * k;
const out = x => 1 - Math.pow(1 - x, 4);                         // fast in, soft stop
const inn = x => x * x * x;                                      // slow in, fast exit
const io = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const spr = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-7 * x) * Math.cos(11 * x); // spring
const hit = (t, at, dur = .4) => t < at || t > at + dur ? 0 : 1 - (t - at) / dur;   // decaying pulse
const show = (e, on) => { e.style.display = on ? '' : 'none'; return on; };
// Spring entrance. r = resting angle, s0 = start scale, dy = start offset in px.
const pop = (e, t, at, r = 0, s0 = .6, dy = 70) => {
  const k = spr(P(t, at, 1));
  e.style.opacity = cl(k * 3);
  e.style.transform = `translateY(${(1 - k) * dy}px) scale(${mix(s0, 1, k)}) rotate(${r + (1 - k) * 8}deg)`;
};
// Circle wipe that reveals e from (x, y).
const wipe = (e, t, at, x = 540, y = 960, dur = .55) => { if (show(e, t >= at)) e.style.clipPath = `circle(${io(P(t, at, dur)) * Math.hypot(Math.max(x, 1080 - x), Math.max(y, 1920 - y))}px at ${x}px ${y}px)`; };
const start = (render, fonts = ['800 50px "Plus Jakarta Sans"', '700 50px "Plus Jakarta Sans"']) => {
  window.render = render;
  window.ready = Promise.all([...[...document.images].map(i => i.decode()), ...fonts.map(f => document.fonts.load(f)), document.fonts.ready])
    .then(() => { render(+location.hash.slice(1) || 0); });
};
