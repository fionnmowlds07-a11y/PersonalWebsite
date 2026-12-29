// Runs a walkthrough. Scrolling gives one number, t: chapter 3 half way through is 3.5. Everything on the stage is drawn from it.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ease, span } from '../view';
import { quiet } from '../faces';
import { glide as lag } from '../pace';
gsap.registerPlugin(ScrollTrigger);
export interface Stage { root: HTMLElement; el: HTMLElement; W: number; H: number; small: boolean; dpr: number; t: number; clock: number; dt: number; /** 0 to 1 just after the page opens */ enter: number; $: <E extends Element = HTMLElement>(s: string) => E; $$: <E extends Element = HTMLElement>(s: string) => E[]; on: (i: number, a?: number, b?: number, c?: number, d?: number) => number; stop: AbortSignal }
export interface Scene { draw: (s: Stage) => void; size?: (s: Stage) => void; /** How the opening picture is left behind: where to dive in, how far, and until when */ dive?: { x: number; y: number; to: number; until?: number; fade?: number }; /** The scene carries the opening picture on by itself, and has hidden the cover */ own?: boolean; end?: () => void }
export type Make = (s: Stage) => Scene | Promise<Scene>;

/** Values that travel between keys: [t, a, b, ...]. Between two keys it eases, so a repeated value is a rest. */
export const track = (t: number, keys: number[][]) => { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[Math.min(keys.length - 1, i + 1)], k = a === b ? 0 : ease(span(t, a[0], b[0])); return a.slice(1).map((v, j) => v + (b[j + 1] - v) * k); };
/** Puts an element somewhere. Hidden at 0 so the browser can skip it, and never seen when what it sits in is hidden. */
export const put = (el: HTMLElement | SVGElement, seen: number, move = '') => { const s = el.style; if (seen <= 0.001) { if (s.visibility !== 'hidden') s.visibility = 'hidden'; return; } s.visibility = 'inherit'; s.opacity = seen >= 0.999 ? '1' : seen.toFixed(3); s.transform = move; };
export const text = (el: Element, v: string) => { if (el.textContent !== v) el.textContent = v; };
export const out = (k: number) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;

export const walk = (root: HTMLElement, make: Make) => {
  const el = root.querySelector<HTMLElement>('.hold')!, stop = new AbortController(), beats = [...root.querySelectorAll<HTMLElement>('.beat')], rail = [...root.querySelectorAll<HTMLButtonElement>('.rail button')], cover = root.querySelector<HTMLElement>('.cover')!, big = root.querySelector<HTMLElement>('.big')!, letters = [...big.querySelectorAll<HTMLElement>('i')], mark = root.querySelector<HTMLElement>('.mark-big');
  const lens = beats.map((b) => Number(b.dataset.len)), starts = lens.map((_, i) => lens.slice(0, i).reduce((a, b) => a + b, 0)), from = beats.map((b) => Number(b.dataset.from ?? 0.08)), total = lens.reduce((a, b) => a + b, 0), n = beats.length;
  const s: Stage = { root, el, W: 1, H: 1, small: false, dpr: 1, t: 0, clock: 0, dt: 0, enter: quiet ? 1 : 0, stop: stop.signal, $: (q) => el.querySelector(q)!, $$: (q) => [...el.querySelectorAll(q)] as never, on: (i, a = 0.08, b = 0.24, c = 0.86, d = 0.98) => { const p = s.t - i; return p < 0.5 ? ease(span(p, a, b)) : 1 - ease(span(p, c, d)); } };
  const state = { u: 0 }; let scene: Scene | undefined, live = false, gone = false, before = 0, at = -1, left = false;
  const size = () => { s.W = el.clientWidth; s.H = el.clientHeight; s.small = s.W < 900; s.dpr = Math.min(devicePixelRatio || 1, 2); scene?.size?.(s); if (scene) paint(); };
  const where = (u: number) => { const y = u * total; let i = n - 1; while (i > 0 && starts[i] > y) i--; return i + Math.min(1, (y - starts[i]) / lens[i]); };
  const words = () => {
    const i = Math.min(n - 1, Math.floor(s.t)), p = s.t - i, now = p > from[i] && (i === n - 1 || p < 0.92) ? i : -1;
    beats.forEach((b, k) => { b.classList.toggle('on', k === now); b.classList.toggle('past', k < i || (k === i && p >= 0.92 && k < n - 1)); });
    const room = p > 0.94 && i < n - 1 ? i + 1 : i; if (room !== at) { at = room; el.style.background = beats[at].dataset.bg!; el.style.color = beats[at].dataset.ink!; el.dataset.at = String(at); rail.forEach((r, k) => { if (k === at) r.setAttribute('aria-current', 'step'); else r.removeAttribute('aria-current'); }); }
  };
  const paint = () => {
    const raw = where(state.u), t = raw; s.t = quiet ? (t < 0.5 ? 0 : Math.floor(t) + 0.62) : t; words();
    const d = scene?.dive ?? { x: 50, y: 50, to: 1.6 }, until = d.until ?? 0.92, k = span(s.t, 0, until), go = k * k, fade = 1 - span(s.t, until - (d.fade ?? 0.3), until);
    const away = fade <= 0; if (away !== left && !scene?.own) { left = away; cover.classList.toggle('gone', away); el.dispatchEvent(new CustomEvent('cover', { detail: !away })); } if (!away && !scene?.own) { cover.style.transformOrigin = `${d.x}% ${d.y}%`; cover.style.transform = go ? `scale(${(1 + (d.to - 1) * go).toFixed(4)})` : ''; cover.style.opacity = fade >= 1 ? '' : fade.toFixed(3); }
    const lift = span(s.t, 0.04, 0.7); if (mark) { mark.style.opacity = String(1 - span(lift, 0, 0.3)); mark.style.visibility = lift >= 0.3 ? 'hidden' : ''; } big.style.visibility = lift >= 1 ? 'hidden' : ''; if (lift < 1) letters.forEach((l, i) => { const m = ease(span(lift, (i / letters.length) * 0.45, (i / letters.length) * 0.45 + 0.55)); l.style.translate = m ? `0 ${(-m * 130).toFixed(1)}%` : ''; l.style.rotate = m ? `${(m * (i % 2 ? 7 : -7)).toFixed(1)}deg` : ''; l.style.opacity = m ? String(1 - span(m, 0.55, 1)) : ''; });
    scene?.draw(s);
  };
  const frame = (now: number) => { if (!live || gone) return; requestAnimationFrame(frame); s.dt = Math.min(0.1, (now - before) / 1000); before = now; if (!quiet) s.clock += s.dt; if (scene && s.enter < 1) s.enter = Math.min(1, s.enter + s.dt / 0.9); paint(); };
  size(); Promise.resolve(make(s)).then((x) => { if (gone) { x.end?.(); return; } scene = x; scene.size?.(s); before = performance.now(); io.observe(el); if (quiet) paint(); });
  const io = new IntersectionObserver(([e]) => { const was = live; live = e.isIntersecting; if (live && !was) { before = performance.now(); requestAnimationFrame(frame); } }), ro = new ResizeObserver(size); ro.observe(el);
  const glide = gsap.fromTo(state, { u: 0 }, { u: 1, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: quiet ? true : lag() } });
  const goTo = (i: number, smooth = true) => scrollTo({ top: root.offsetTop + (i ? ((starts[i] + lens[i] * 0.5) / total) * (root.offsetHeight - innerHeight) : 0), behavior: smooth && !quiet ? 'smooth' : 'instant' });
  rail.forEach((r) => r.addEventListener('click', () => goTo(Number(r.dataset.go)), { signal: stop.signal }));
  // Tabbing to a link in a chapter that isn't showing brings that chapter in
  beats.forEach((b, i) => b.addEventListener('focusin', () => { if (Math.floor(s.t) !== i) goTo(i, false); }, { signal: stop.signal }));
  return () => { gone = true; live = false; stop.abort(); io.disconnect(); ro.disconnect(); glide.scrollTrigger?.kill(); glide.kill(); gsap.killTweensOf(state); scene?.end?.(); };
};
