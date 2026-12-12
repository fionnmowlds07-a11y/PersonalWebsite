// Page changes. Between tabs: rows of blocks sweep across in tab order, the page name types itself as they arrive, then the rows sweep off.
// Project to project: the pages push each other sideways, as on the original site.
import { gsap } from 'gsap';

// Seconds. HOLD is how long the finished name stays on screen: raise it to linger, lower it to speed up.
const HOLD = 0.08;
const ROWS_IN = 0.22, ROWS_OUT = 0.26, JITTER = 0.06, TYPE = 0.16, TYPE_AT = 0.08;

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const tabs = (): string[] => JSON.parse(document.body.dataset.tabs ?? '[]');
const projects = (): Record<string, { order: number; title: string }> => JSON.parse(document.body.dataset.projects ?? '{}');
const norm = (p: string) => (p === '/' ? '/' : p.replace(/\/$/, ''));
const slug = (u: URL) => norm(u.pathname).match(/^\/projects\/([^/]+)$/)?.[1];
const rank = (u: URL): number | undefined => (norm(u.pathname) === '/projects' ? 0 : projects()[slug(u) ?? '']?.order);

const root = () => document.querySelector<HTMLElement>('.sweep')!;
const rows = () => [...document.querySelectorAll<HTMLElement>('.sweep__row')];
const text = () => document.querySelector<HTMLElement>('.sweep__label span')!;
// Rows do not arrive in step: like lines of code, each has its own timing
const jitter = (i: number) => (((i * 37) % 11) / 10) * JITTER;

let tl: gsap.core.Timeline | undefined, release: (() => void) | undefined;
let covered = false, dir = 1, pending: string | undefined, pushTimer: number | undefined;
let lastPush: { push?: string; at: number } = { at: 0 };

const cover = (label: string) => new Promise<void>((done) => {
  const el = root(), already = !el.hidden;
  tl?.kill(); release?.(); release = done;
  el.classList.toggle('is-back', dir < 0);
  el.hidden = false;
  text().textContent = '';
  const typed = { n: 0 };
  tl = gsap.timeline({ onComplete: done }).set('.sweep__label', { opacity: 1 }, 0);
  // Another tab chosen part way through: close the rows from wherever they are
  if (already) tl.to(rows(), { xPercent: 0, duration: 0.2, ease: 'power2.out' }, 0);
  else tl.fromTo(rows(), { xPercent: -130 * dir }, { xPercent: 0, duration: ROWS_IN, ease: 'power3.out', stagger: jitter }, 0);
  tl.to(typed, { n: label.length, duration: TYPE, ease: 'none', onUpdate: () => { text().textContent = label.slice(0, Math.round(typed.n)); } }, already ? 0.1 : TYPE_AT)
    .to({}, { duration: HOLD });
});
const uncover = () => {
  tl?.kill();
  tl = gsap.timeline({ onComplete: () => { root().hidden = true; } })
    .to('.sweep__label', { opacity: 0, duration: 0.15 }, 0)
    .to(rows(), { xPercent: 130 * dir, duration: ROWS_OUT, ease: 'power2.in', stagger: (i: number) => jitter(i + 3) }, 0.05);
};

export const startTransitions = () => {
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.('a[data-push]') as HTMLElement | null;
    lastPush = { push: a?.dataset.push, at: Date.now() };
  }, true);

  document.addEventListener('astro:before-preparation', (e: any) => {
    window.clearTimeout(pushTimer);
    pending = undefined; covered = false;
    if (reduced()) return;
    const from = new URL(location.href), to: URL = e.to;
    const a = rank(from), b = rank(to);
    if (root().hidden && a !== undefined && b !== undefined && a !== b) {
      pending = (Date.now() - lastPush.at < 1500 ? lastPush.push : undefined) ?? (b > a ? 'left' : 'right');
      return;
    }
    const list = tabs(), place = (u: URL) => (slug(u) ? list.length : norm(u.pathname) === '/cv' ? list.length + 1 : list.indexOf(norm(u.pathname)));
    dir = place(to) >= place(from) ? 1 : -1;
    const link = [...document.querySelectorAll<HTMLAnchorElement>('[data-tab]')].find((l) => norm(l.pathname) === norm(to.pathname));
    const label = link?.querySelector('.tabs__t')?.textContent?.trim() ?? (slug(to) ? projects()[slug(to)!]?.title : norm(to.pathname) === '/cv' ? 'CV' : '') ?? '';
    const load = e.loader;
    e.loader = async () => { await Promise.all([cover(label), load()]); covered = true; };
  });
  document.addEventListener('astro:before-swap', (e: any) => {
    // The rows hide the swap, so skip the browser's page snapshots there: they are the costly part
    if (pending) return;
    const vt = e.viewTransition;
    if (vt) { vt.ready?.catch(() => {}); vt.finished?.catch(() => {}); vt.skipTransition?.(); }
  });
  document.addEventListener('astro:after-swap', () => {
    document.documentElement.classList.add('js');
    if (!pending) return;
    document.documentElement.dataset.push = pending;
    pending = undefined;
    pushTimer = window.setTimeout(() => document.documentElement.removeAttribute('data-push'), 1200);
  });
  document.addEventListener('astro:page-load', async () => {
    if (!covered) return;
    covered = false;
    // Wait for a heavy page (the CV viewer) to finish drawing, but never for long
    if (document.querySelector('[data-viewer][data-src]')) { // the CV page only, not the photo viewer dialog
      await Promise.race([
        new Promise((r) => document.addEventListener('viewer-ready', r, { once: true })),
        new Promise((r) => setTimeout(r, 600)),
      ]);
    }
    // Fonts are cached after the first page, but the check can still take a few hundred ms: don't hold the rows for it
    await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 60))]);
    const mine = tl;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    if (tl === mine) uncover(); // unless another tab was chosen meanwhile
  });
};
