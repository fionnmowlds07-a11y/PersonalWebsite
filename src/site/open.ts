// A picture grows out of its card until it fills the window, and then the next page is swapped in underneath it.
import gsap from 'gsap';
import { navigate } from 'astro:transitions/client';
import { quiet } from './faces';
export const trip = { from: '', to: '', busy: false, /** left from further down the project's page, so its opening picture wasn't on screen */ deep: false };
/** Sets off promptly, moves steadily and lands softly */
export const travel = (k: number) => { k = Math.min(1, Math.max(0, k)) ** 0.8; return k * k * k * (k * (k * 6 - 15) + 10); };
const slugOf = (u: URL) => u.pathname.match(/^\/projects\/([\w-]+)/)?.[1] ?? '';
document.addEventListener('astro:after-swap', () => document.documentElement.classList.remove('opening', 'leaving', 'deep'));
document.addEventListener('astro:before-preparation', (e) => { trip.from = slugOf(e.from); trip.to = slugOf(e.to); trip.deep = scrollY > innerHeight * 0.4; });
/** Fetch the page early, so it is ready by the time the picture has grown */
export const fetchEarly = (href: string) => { fetch(href).catch(() => {}); };
export const go = async (href: string, grow: (k: number) => void) => {
  if (trip.busy) return; if (quiet) { navigate(href); return; } trip.busy = true; document.documentElement.classList.add('opening'); fetchEarly(href); const s = { k: 0 };
  await gsap.to(s, { k: 1, duration: 0.8, ease: travel, onUpdate: () => grow(s.k) }); trip.busy = false; navigate(href);
};
/** A picture lying flat on the page grows to fill the window. It is laid out once at its full size and only moved after that, so it stays smooth. */
export const growBox = (el: HTMLElement) => {
  const r = el.getBoundingClientRect(), W = innerWidth, H = innerHeight, round = parseFloat(getComputedStyle(el).borderRadius) || 0, small = Math.max(r.width / W, r.height / H);
  Object.assign(el.style, { position: 'fixed', zIndex: '40', margin: '0', left: '0', top: '0', width: `${W}px`, height: `${H}px`, transformOrigin: '0 0', borderRadius: '0', transition: 'none', willChange: 'transform, clip-path' }); document.body.append(el);
  return (k: number) => { const s = small + (1 - small) * k, w = r.width + (W - r.width) * k, h = r.height + (H - r.height) * k, x = r.left * (1 - k), y = r.top * (1 - k), ix = Math.max(0, W * s - w) / 2, iy = Math.max(0, H * s - h) / 2; el.style.transform = `translate(${(x - ix).toFixed(2)}px,${(y - iy).toFixed(2)}px) scale(${s.toFixed(5)})`; el.style.clipPath = `inset(${(iy / s).toFixed(2)}px ${(ix / s).toFixed(2)}px round ${((round * (1 - k)) / s).toFixed(2)}px)`; };
};
/** Leaving a project: its words go first, then the page */
export const leave = async (href: string) => { if (trip.busy) return; if (quiet) { navigate(href); return; } trip.busy = true; fetchEarly(href); const root = document.documentElement; root.classList.add('leaving'); if (scrollY > innerHeight * 0.4) root.classList.add('deep'); await new Promise((r) => setTimeout(r, 190)); trip.busy = false; navigate(href); };
