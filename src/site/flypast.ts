// Scrolling carries you round a black showroom. The cards and the giant names sit on the same curve, so everything swings past together,
// and the light goes down on one project and comes up on the next.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { projects, ROOM } from './projects';
import { glide as lag } from './pace';
import { wake, quiet, onFrame, redraw, type Face } from './faces';
import { go, travel, trip, fetchEarly } from './open';
import { stroke } from '../mockups/stroke';
import { Ribbon, type Drawn } from './ribbon';
import { Cards } from './cards';
gsap.registerPlugin(ScrollTrigger);
const RAD = Math.PI / 180, clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), soft = (k: number) => k * k * k * (k * (k * 6 - 15) + 10);
/** Between one project and the next: hold, swing, hold */
const HOLD = 0.2, swing = (t: number) => soft(clamp((t - HOLD) / (1 - 2 * HOLD)));

/** The whole carousel is kept between pages, so coming back to it is immediate */
let kept: { root: HTMLElement; resume: () => () => void } | undefined;
export const flypast = (fresh: HTMLElement) => { if (!kept) kept = build(fresh); else if (kept.root !== fresh) fresh.replaceWith(kept.root); return kept.resume(); };
const build = (root: HTMLElement) => {
  const $ = <E extends HTMLElement>(s: string) => root.querySelector<E>(s)!, all = <E extends HTMLElement>(s: string) => [...root.querySelectorAll<E>(s)], stage = $('.stage'), film = $('[data-film]'), N = projects.length;
  const hello = $('[data-hello]'); { const canvas = hello.querySelector<HTMLCanvasElement>('canvas')!, say = hello.querySelector<HTMLElement>('.say')!; stroke(canvas, { getBoundingClientRect: () => ({ top: canvas.getBoundingClientRect().top + say.offsetTop }) } as unknown as HTMLElement); }
  const say = film.querySelector<HTMLElement>('.say')!, rowing = film.querySelector<HTMLCanvasElement>('canvas');
  const cards = all<HTMLAnchorElement>('[data-card]'), faces: Face[] = all('.face').map(wake), jumps = all<HTMLAnchorElement>('[data-jump]');
  if (quiet) return { root, resume: () => { document.documentElement.classList.add('still'); faces.forEach((f) => f.land(true)); say.style.opacity = ''; trip.from = ''; return () => {}; } };

  const rooms = all('[data-room]').map((el) => ({ el, caption: el.querySelector<HTMLElement>('.caption')!, on: false })), ribbon = new Ribbon($<HTMLCanvasElement>('.paint'), projects, ROOM);
  let W = 0, H = 0, cw = 0, ch = 0, cy = 0, tall = false, step = 1, persp = 1, size = 0; const state = { r: 0, grow: 0, open: -1, show: 1, tiltX: 0, tiltY: 0 }, held = { rows: false };
  const measure = () => {
    W = stage.clientWidth; H = stage.clientHeight; tall = W < H; persp = tall ? H * 0.62 : W * 0.72; cw = tall ? W * 0.8 : Math.min(W * 0.5, H * 0.86); ch = tall ? Math.min(cw * 1.2, H * 0.5) : cw / 1.6; cy = tall ? H * 0.43 : H * 0.5; size = tall ? H * 0.17 : Math.min(W * 0.185, H * 0.32); step = root.offsetHeight > H ? (root.offsetHeight - H) / (N + 0.25) : H;
    stage.style.setProperty('--persp', `${persp}px`); stage.style.setProperty('--cw', `${cw}px`); stage.style.setProperty('--ch', `${ch}px`); stage.style.setProperty('--cy', `${cy}px`); ribbon.measure(W, H, persp, size, tall ? [-0.1, 0.33, 0.66] : [-0.15, 0.5], tall ? 44 : 66, tall ? 0.72 : 0.8); if (held.rows) drawer.warm(faces, { tall, base: [cw, ch], full: [W, H] }); render();
  };
  const canvas = $('.paint'); let waiting = false, swung = 0, bar = -2, listed = false, stale = false, inView = true; /** Everything that wants a new picture asks here, so it is drawn once a frame however many ask */ const soon = () => { stale = true; }, tick = () => { if (stale) { stale = false; render(); } }, drawer = new Cards(ribbon.gl, soon); root.classList.add('drawn');
  const render = () => {
    const r = state.r, base = Math.min(N - 1e-6, Math.floor(r)), at = base + swing(r - base), here = Math.round(at);
    /* The light follows each card, and its words arrive once it has settled */
    const drawn: Drawn[] = [];
    rooms.forEach((room, n) => {
      const i = n + 1, d = at - i, k = Math.abs(d); const light = 1 - soft(clamp((k - 0.05) / 0.41)); if (light > 0) drawn.push({ name: n, light, at: W / 2 - Math.sin(clamp(d, -1, 1) * 80 * RAD) * W * 0.6, spin: (r - i) * 40 + d * 44 });
      const on = k < 0.3; if (room.on !== on) { room.on = on; room.el.classList.toggle('on', on); } if (on) { room.caption.style.opacity = String((1 - clamp((k - 0.02) / 0.26)) * (1 - clamp(state.grow * 3.2))); room.caption.style.transform = `translate3d(${-d * W * 0.3}px,${(state.grow * H * 0.16).toFixed(1)}px,0)`; }
    }); ribbon.draw(drawn, state.grow); ribbon.flat(); const now = performance.now(); let busy = false;
    /* Cards. The one that is opening goes last, over everything */
    let last: (() => boolean) | undefined;
    cards.forEach((card, n) => {
      const i = n + 1, q = i - at, seen = Math.abs(q) < 0.995; card.style.visibility = seen ? 'visible' : 'hidden'; faces[n].play(Math.abs(q) < 0.12); if (Math.abs(q) < 0.05) faces[n].land(true); else if (Math.abs(q) > 0.9) faces[n].land(false); if (!seen) return;
      const g = state.open === n ? state.grow : 0, a = q * 80 + clamp(i - r, -0.5, 0.5) * 16, t = a * RAD, R = W * (tall ? 0.95 : 0.66), k = 1 - g, dom = g > 0 && waiting; faces[n].el.toggleAttribute('data-off', !dom);
      // Only while the carousel is still loading does the page's own card stand in, filling the window
      if (card.classList.contains('dom') !== dom) { card.classList.toggle('dom', dom); card.style.width = dom ? `${W}px` : ''; card.style.height = dom ? `${H}px` : ''; card.style.zIndex = dom ? '9' : ''; card.style.setProperty('--g', dom ? '1' : '0'); if (dom) redraw(); } if (dom) { card.style.transform = 'none'; return; }
      const pose = { mid: [Math.sin(t) * R * k, (cy - H / 2) * k, (R - Math.cos(t) * R) * 0.9 * k] as [number, number, number], size: [cw + (W - cw) * g, ch + (H - ch) * g] as [number, number], turn: [(-a + state.tiltY * 7) * RAD * k, -state.tiltX * 5 * RAD * k] as [number, number], tall, base: [cw, ch] as [number, number], full: [W, H] as [number, number], grown: g };
      const paint = () => drawer.draw(faces[n], projects[n].colour, pose, [W, H], persp, Math.abs(q) < 0.12, now, Math.abs(q) < 0.5 && faces[n].el.classList.contains('landed')); if (g) last = paint; else busy = paint() || busy;
      card.style.transform = `translate3d(${W / 2 - cw / 2 + Math.sin(t) * R}px,${cy - ch / 2}px,${(R - Math.cos(t) * R) * 0.9}px) rotateY(${-a + state.tiltY * 7}deg) rotateX(${-state.tiltX * 5}deg)`;
    }); if (last) busy = (last as () => boolean)() || busy; canvas.style.opacity = state.show < 1 ? state.show.toFixed(3) : '';
    if (busy && inView) soon();
    /* The river shrinks to a card and swings away */
    const f = clamp(at), small = soft(clamp(f / 0.55)), away = soft(clamp((f - 0.3) / 0.7)); film.style.visibility = f > 0.985 ? 'hidden' : 'visible';
    if (f <= 0.985) { const t = -away * 82 * RAD, R = W * 0.7, s = 1 - small * 0.46; film.style.transform = f ? `translate3d(${Math.sin(t) * R}px,${(cy - H / 2) * small}px,${(R - Math.cos(t) * R) * 0.8}px) rotateY(${away * 82}deg) scale(${s})` : 'none'; }
    if (rowing && f !== swung) { swung = f; rowing.dataset.moved = String(performance.now()); }
    say.style.opacity = String(1 - clamp(f / 0.12)); say.style.visibility = f > 0.12 ? 'hidden' : '';
    if (here !== bar) { bar = here; const p = projects[here - 1]; stage.dataset.at = String(here); stage.style.setProperty('--lit', p?.colour ?? '#f1ede2'); jumps.forEach((j, n) => { if (n === here - 1) j.setAttribute('aria-current', 'true'); else j.removeAttribute('aria-current'); }); }
    // The list steps aside while two rooms are on screen
    const calm = Math.abs(at - here) < 0.04 && !state.grow; if (calm !== listed) { listed = calm; stage.toggleAttribute('data-calm', calm); }
  };
  ScrollTrigger.config({ ignoreMobileResize: true }); Promise.all(['720 100px "Anybody Variable"', '450 20px "Atkinson Hyperlegible Next Variable"', ...projects.flatMap((p) => (p.type ? [`${p.type.weight} 100px "${p.type.family}"`] : []))].map((f) => document.fonts.load(f))).then(() => { ribbon.write(); held.rows = true; drawer.warm(faces, { tall, base: [cw, ch], full: [W, H] }); render(); });
  const pageY = () => root.getBoundingClientRect().top + scrollY, spot = (n: number) => pageY() + (n + 1) * step;
  const open = (n: number) => { state.open = n; go(`/projects/${projects[n].slug}`, (k) => { state.grow = k; render(); }); };
  root.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; const t = e.target as HTMLElement, card = t.closest<HTMLElement>('[data-card]'), link = t.closest<HTMLElement>('[data-open]'), jump = t.closest<HTMLElement>('[data-jump]') ?? t.closest<HTMLElement>('a[href="#p-rowvision"]');
    if (jump) { e.preventDefault(); const n = Number(jump.dataset.jump ?? 0), y = spot(n); gsap.killTweensOf(window); const s = { y: scrollY }; gsap.to(s, { y, duration: 0.9, ease: 'power2.inOut', onUpdate: () => scrollTo({ top: s.y, behavior: 'instant' }) }); }
    else if (card || link) { e.preventDefault(); open(Number(card?.dataset.card ?? link!.dataset.open)); }
  });
  cards.forEach((c) => c.addEventListener('pointerenter', () => fetchEarly(c.href), { once: true }));
  // Tabbing to a project brings it round
  all('[data-open]').forEach((a) => a.addEventListener('focus', () => { if (a.matches(':focus-visible')) scrollTo({ top: spot(Number(a.dataset.open)), behavior: 'instant' }); }));
  const lean = gsap.quickTo(state, 'tiltX', { duration: 0.6, ease: 'power3' }), turn = gsap.quickTo(state, 'tiltY', { duration: 0.6, ease: 'power3', onUpdate: soon }); if (matchMedia('(hover: hover)').matches) stage.addEventListener('pointermove', (e) => { lean(e.clientY / H - 0.5); turn(e.clientX / W - 0.5); });
  const resume = () => {
    const from = projects.findIndex((p) => p.slug === trip.from), deep = trip.deep; trip.from = ''; if (from >= 0) { faces[from].land(true); drawer.settle(projects[from].slug); }
    faces.forEach((f) => f.back()); state.open = -1; state.grow = 0; state.show = 1; bar = -2; const seen = new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) soon(); }); seen.observe(root); measure(); gsap.ticker.add(tick); const clipOn = onFrame(() => { if (Math.abs(state.r - 1) < 1 && inView) soon(); });
    const glide = gsap.fromTo(state, { r: 0 }, { r: N + 0.25, ease: 'none', onUpdate: soon, scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: lag(), onRefresh: () => { if (stage.clientWidth !== W || stage.clientHeight !== H) measure(); } } });
    /* Coming back from a project: start on its card, still filling the window, and shrink it into place once the first pictures are out of the way */
    let begin = 0; if (from >= 0) {
      scrollTo({ top: spot(from), behavior: 'instant' }); ScrollTrigger.update(); glide.scrollTrigger!.getTween()?.progress(1); glide.progress((from + 1) / (N + 0.25)); state.open = from; state.grow = 1; state.show = deep ? 0 : 1; waiting = !drawer.ready(projects[from].slug, tall); render(); const since = performance.now(); let calm = 0, was = since;
      const wait = (now: number) => { calm = now - was < 40 ? calm + 1 : 0; was = now; const ready = drawer.ready(projects[from].slug, tall) || now - since > 1500; if (!ready || (calm < 2 && now - since < 500)) { begin = requestAnimationFrame(wait); return; } waiting = false; render(); if (deep) gsap.to(state, { show: 1, duration: 0.3, ease: 'power1.out' }); gsap.to(state, { grow: 0, duration: 0.8, ease: travel, onUpdate: render, onComplete: () => { state.open = -1; render(); } }); }; begin = requestAnimationFrame(wait);
    } else if (location.hash.startsWith('#p-')) { const n = projects.findIndex((p) => `#p-${p.slug}` === location.hash); if (n >= 0) scrollTo({ top: spot(n), behavior: 'instant' }); }
    return () => { cancelAnimationFrame(begin); waiting = false; clipOn(); seen.disconnect(); gsap.ticker.remove(tick); glide.scrollTrigger?.kill(); glide.kill(); gsap.killTweensOf(state); faces.forEach((f) => f.play(false)); };
  };
  return { root, resume };
};
