// Per-page: the tab marker, reveal on scroll, and lines that draw as you scroll.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
gsap.config({ nullTargetWarn: false });
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const norm = (p: string) => (p === '/' ? '/' : p.replace(/\/$/, ''));
let ctx: gsap.Context | undefined, io: IntersectionObserver | undefined;

const markTab = () => {
  const here = norm(location.pathname), parent = document.body.dataset.section;
  let current: HTMLElement | undefined;
  document.querySelectorAll<HTMLAnchorElement>('[data-tab]').forEach((a) => {
    const on = norm(a.pathname) === here, inside = !on && a.dataset.tab === parent;
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    a.classList.toggle('is-parent', inside);
    if (on || inside) current = a;
  });
  document.querySelectorAll('[data-cv]').forEach((cv) => { if (here === '/cv') cv.setAttribute('aria-current', 'page'); else cv.removeAttribute('aria-current'); });
  const m = document.querySelector<HTMLElement>('.tabs__marker');
  if (!m) return;
  m.style.opacity = current ? '1' : '0';
  if (!current) return;
  for (const [k, v] of [['--x', current.offsetLeft], ['--y', current.offsetTop], ['--w', current.offsetWidth], ['--h', current.offsetHeight]] as const) m.style.setProperty(k, `${v}px`);
};
const stop = () => { ctx?.revert(); ctx = undefined; io?.disconnect(); };

export const startPages = () => {
  document.addEventListener('astro:page-load', () => {
    stop(); markTab();
    if (document.body.dataset.section === undefined) return;
    io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io!.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach((el) => {
      // Already on screen when the page appears: show at once, the page transition does the animating
      if (el.getBoundingClientRect().top < innerHeight * 0.92) el.classList.add('instant', 'is-in');
      else io!.observe(el);
    });
    if (reduced()) return;
    ctx = gsap.context(() => gsap.utils.toArray<HTMLElement>('[data-draw]').forEach((el) => {
      gsap.fromTo(el, { '--draw': 0 }, { '--draw': 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 62%', scrub: 0.4 } });
    }));
  });
  document.addEventListener('astro:before-swap', stop);
  addEventListener('resize', markTab);
  document.fonts?.ready.then(markTab);
};
