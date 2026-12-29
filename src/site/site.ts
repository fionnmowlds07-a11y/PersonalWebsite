// Starts whatever is on the page, and clears it away before the next page is swapped in.
import { flypast } from './flypast';
import { wake, quiet } from './faces';
import { go, growBox, leave, trip } from './open';
import { cue } from './cue';
import type { Make } from './walk/walk';
const scenes: Record<string, () => Promise<Make>> = { rowvision: () => import('./walk/rowvision').then((m) => m.rowvision), studyrightireland: () => import('./walk/studyright').then((m) => m.studyright), rowcoach: () => import('./walk/rowcoach').then((m) => m.rowcoach), chimley: () => import('./walk/chimley').then((m) => m.chimley), 'hardware-inspector': () => import('./walk/hardware').then((m) => m.hardware), kidscope: () => import('./walk/kidscope').then((m) => m.kidscope) };
let ends: (() => void)[] = [];
const start = () => {
  const root = document.documentElement, stop = new AbortController(), on = { signal: stop.signal }, lights = document.querySelector<HTMLButtonElement>('.lights')!, bar = document.querySelector<HTMLElement>('.bar')!; ends = [() => stop.abort()];
  const show = () => { const down = root.dataset.lights === 'down'; lights.setAttribute('aria-pressed', String(down)); lights.setAttribute('aria-label', down ? 'Turn the lights up' : 'Turn the lights down'); }; show();
  lights.addEventListener('click', () => { if (root.dataset.lights === 'down') delete root.dataset.lights; else root.dataset.lights = 'down'; try { localStorage.lights = root.dataset.lights ?? 'up'; } catch { /* private window */ } show(); }, on);
  let y0 = scrollY; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - y0) > 6 || y < 80) { bar.classList.toggle('away', y > 80 && y > y0); y0 = y; } }, { passive: true, signal: stop.signal });
  const fly = document.querySelector<HTMLElement>('.fly'); if (fly) ends.push(flypast(fly));
  document.querySelectorAll<HTMLElement>('[data-face]').forEach((el) => { if (el.closest('.fly')) return; const f = wake(el); f.land(true); const io = new IntersectionObserver(([e]) => f.play(e.isIntersecting)); io.observe(el); ends.push(() => { io.disconnect(); f.end(); }); });
  const next = document.querySelector<HTMLAnchorElement>('.next'); next?.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); go(next.href, growBox(next.querySelector<HTMLElement>('.pic')!)); }, on);
  document.querySelector<HTMLAnchorElement>('[data-back]')?.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); leave('/'); }, on);
  const long = document.querySelector<HTMLElement>('[data-walk]'); if (long) { let gone = false; ends.push(() => { gone = true; }); Promise.all([import('./walk/walk'), scenes[long.dataset.walk!]()]).then(([w, make]) => { if (!gone) ends.push(w.walk(long, make)); }); }
  root.classList.toggle('still', quiet);
  const told = long ?? (quiet ? null : document.querySelector<HTMLElement>('.fly')); if (told) ends.push(cue(told));
  document.querySelectorAll<HTMLVideoElement>('.end video').forEach((v) => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !quiet) v.play().catch(() => {}); else v.pause(); }, { rootMargin: '30% 0px' }); io.observe(v); ends.push(() => io.disconnect()); });
  const days = document.querySelector('.days'); days?.addEventListener('pointerover', (e) => { const t = (e.target as HTMLElement).dataset.tip; if (t) document.querySelector('[data-day]')!.textContent = t; }, on);
};
start();
document.addEventListener('astro:before-swap', () => { ends.forEach((f) => f()); ends = []; });
document.addEventListener('astro:after-swap', start);
