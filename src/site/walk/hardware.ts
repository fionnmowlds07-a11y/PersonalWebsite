// Hardware Inspector's walkthrough. The laptop on its card is a film of this same scene, so the live one takes over where the film was, comes apart, and is read piece by piece.
import { Laptop, PARTS, type Pose } from '../laptop';
import { LOOP, ease, mix, span } from '../view';
import { quiet } from '../faces';
import { out, put, text, track, type Make } from './walk';
const RUNS = [1, 2, 4, 8, 16], TOTAL = 27;
export const hardware: Make = (s) => {
  const { $, $$ } = s, canvas = $<HTMLCanvasElement>('canvas.gl'), cover = $('.cover'), film = cover.querySelector('video'), shade = $('.shade'), laptop = new Laptop(canvas), lat = $('.vis.lat'), cols = $$('.cols > i').map((el) => ({ el, bar: el.firstElementChild as HTMLElement, ns: el.dataset.ns!, size: el.dataset.size! })), ns = $('.big-ns b'), of = $('.big-ns small'), levels = $$('.lev'), files = $('.files'), paths = $$<SVGPathElement>('.files path'), labels = $$('.files p'), list = $('.vis.list'), count = $('.list .n b'), devs = $$('.dev').map((el) => ({ el, name: el.querySelector<HTMLElement>('span')! })), run = $('.vis.run'), bands = $$('.bands > i'), n = $('.mat p b'), word = $('.mat p span'), bars = $$('.bars p:not(.key)').map((el) => { const i = el.querySelector<HTMLElement>('.lane i')!; return { el, i, k: Number(i.dataset.k) }; });
  const begun = (film?.currentTime ?? 0) % LOOP; let room = { w: 1, h: 1 }, shown = 0, wide: number[] = [];
  const size = () => { room = { w: s.W, h: s.H }; wide = labels.map((l) => l.offsetWidth); };
  const draw = () => {
    const t = s.t, { small } = s, side = ease(span(t, 0.1, 0.9)), right = small ? 0 : 0.2;
    if (cover.style.visibility !== 'hidden') { cover.style.visibility = 'hidden'; film?.pause(); }
    // Where the laptop is, from chapter to chapter
    const [apart, turn, off, chip, screen, x, y, zoom] = track(t, small
      ? [[0, 1, -0.55, 0, 0, 0, 0, 0, 1], [0.9, 1, -0.45, 0, 0, 0, 0, -0.2, 0.46], [1.1, 1, -0.45, 0, 0, 0, 0, -0.2, 0.46], [1.42, 1, -0.2, 1, 1, 0, 0, -0.2, 0.5], [2, 1, 0.3, 1, 0.8, 0, 0, -0.18, 0.27], [2.9, 1, 0.05, 1, 0.8, 0, 0, -0.18, 0.27], [3.14, 1, -0.2, 1, 0.8, 0, 0, -0.32, 0.27], [3.98, 1, 0.2, 1, 0.8, 0, 0, -0.32, 0.27], [4.98, 0, -0.6, 0, 0, 0, 0, -0.2, 0.4], [5.3, 0, 0, 0, 0, 1, 0, -0.2, 0.35], [6, 0, 0, 0, 0, 1, 0, -0.2, 0.35]]
      : [[0, 1, -0.55, 0, 0, 0, 0, 0, 1], [0.9, 1, -0.42, 0, 0, 0, right, 0.02, 0.92], [1.1, 1, -0.42, 0, 0, 0, right, 0.02, 0.92], [1.42, 1, -0.2, 1, 1, 0, right, 0, 0.9], [2, 1, 0.3, 1, 0.8, 0, right - 0.03, 0, 0.5], [2.9, 1, 0.05, 1, 0.8, 0, right - 0.03, 0, 0.5], [3.14, 1, -0.2, 1, 0.8, 0, right - 0.03, -0.27, 0.5], [3.98, 1, 0.2, 1, 0.8, 0, right - 0.03, -0.27, 0.5], [4.98, 0, -0.7, 0, 0, 0, right, 0.02, 0.86], [5.3, 0, 0, 0, 0, 1, right - 0.02, 0, 0.78], [6, 0, 0, 0, 0, 1, right - 0.02, 0, 0.78]]);
    const seen = t < 1.6 ? 1 - ease(span(t, 1.32, 1.46)) : t < 4.5 ? ease(span(t, 1.96, 2.1)) * (1 - ease(span(t, 3.92, 4))) : ease(span(t, 4.94, 5.08));
    if (seen !== shown || !shown) { shown = seen; canvas.style.visibility = seen > 0.001 ? 'visible' : 'hidden'; canvas.style.opacity = seen.toFixed(3); }
    if (seen > 0.001) { const pose: Pose = { time: begun + (quiet ? 0 : s.clock), apart, turn, off, chip, screen, room: ease(span(t, 0.08, 0.7)), read: ease(span(t, 5.4, 5.86)), shift: [x, y], zoom }; laptop.show(pose, room.w, room.h, s.dpr); }
    put(shade, seen > 0.001 ? side * seen : 0);
    // Cache, then memory
    const a = ease(span(t, 1.38, 1.5)) * (1 - ease(span(t, 1.93, 2))); put(lat, a); if (a) { const k = span(t, 1.44, 1.78) * cols.length, at = Math.min(cols.length - 1, Math.max(0, Math.floor(k))); cols.forEach((c, i) => { c.bar.style.transform = `scaleY(${out(k - i).toFixed(4)})`; c.el.classList.toggle('on', i === at); }); text(ns, Number(cols[at].ns).toFixed(1)); text(of, `to read from ${cols[at].size}`); [0, 5, 9, 13].forEach((c, i) => put(levels[i], ease(span(k, c + 1, c + 3)))); }
    // Which file each part comes from
    const f = ease(span(t, 2.24, 2.32)) * (1 - ease(span(t, 2.88, 2.96))); put(files, f); if (f) labels.forEach((l, i) => { const k = ease(span(t, 2.28 + i * 0.09, 2.4 + i * 0.09)), [px, py] = laptop.where(l.dataset.part as keyof typeof PARTS), left = i % 2 === 0, lx = small ? (left ? 14 : s.W - wide[i] - 14) : left ? s.W * 0.42 : s.W - wide[i] - 110, ly = s.H * (small ? [0.12, 0.12, 0.5, 0.5][i] : [0.13, 0.13, 0.84, 0.84][i]), ex = left ? lx + wide[i] * 0.6 : lx + wide[i] * 0.4, ey = i < 2 ? ly + l.offsetHeight : ly; put(l, k, `translate(${lx.toFixed(1)}px,${(ly + (1 - k) * (i < 2 ? -14 : 14)).toFixed(1)}px)`); const p = paths[i], L = Math.hypot(px - ex, py - ey); p.setAttribute('d', `M${ex.toFixed(1)} ${ey.toFixed(1)}L${px.toFixed(1)} ${py.toFixed(1)}`); p.style.strokeDasharray = `${(L * k).toFixed(1)} ${(L + 9).toFixed(1)}`; p.style.opacity = k > 0.02 ? '1' : '0'; });
    // The devices: a number first, then its name
    const d = s.on(3, 0, 0.12, 0.92, 1); put(list, d, `translateY(${((1 - d) * 40).toFixed(1)}px)`); if (d) { const p = t - 3; text(count, String(Math.round(TOTAL * span(p, 0.12, 0.6)))); devs.forEach((x, i) => { const k = out(span(p, 0.12 + i * 0.055, 0.2 + i * 0.055)), m = ease(span(p, 0.26 + i * 0.055, 0.36 + i * 0.055)); put(x.el, k, `translateY(${((1 - k) * 18).toFixed(1)}px)`); put(x.name, m, `translateX(${((1 - m) * 26).toFixed(1)}px)`); }); }
    // The same job, shared between more and more threads
    const r = s.on(4, 0, 0.1, 0.92, 1); put(run, r, `translateY(${((1 - r) * 40).toFixed(1)}px)`); if (r) { const p = t - 4, k = span(p, 0.1, 0.78) * 5, i = Math.min(4, Math.floor(k)), go = Math.min(1, (k - i) / 0.8); bands.forEach((el, j) => { const on = j < RUNS[i]; if (el.hidden === on) el.hidden = !on; if (on) (el.firstElementChild as HTMLElement).style.transform = `scaleX(${go.toFixed(4)})`; }); text(n, String(RUNS[i])); text(word, i ? 'threads' : 'thread'); bars.forEach((b, j) => { const e = ease(span(k, j + 0.1, j + 0.8)); b.el.style.opacity = mix(0.35, 1, span(e, 0, 0.3)).toFixed(3); b.i.style.transform = `scaleX(${(b.k * e).toFixed(4)})`; }); }
  };
  return { draw, size, own: true, end: () => laptop.end() };
};
