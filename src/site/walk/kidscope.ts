// Kidscope's walkthrough, and the quietest of the six on purpose. Its phone straightens up and stays, and one thing changes at a time.
import { ease, mix, span } from '../view';
import { out, put, text, track, type Make } from './walk';
const PALE = 3.44, DEEP = 7.21;
export const kidscope: Make = (s) => {
  const { $, $$ } = s, cover = $('.cover'), handset = cover.querySelector<HTMLElement>('.handset')!, phone = $('.phone'), glass = $('.glass'), [page, docs] = $$<HTMLImageElement>('.glass .long'), modes = $$('.glass .mode'), blues = $('.blues'), deep = $('.deep'), ratio = $('.ratio b'), fill = $('.rule .fill'), tools = $('.tools'), picks = $$('.tools p'), aloud = $('.aloud'), said = $$('.aloud span'), wave = $$('.wave i'), docsIn = $('.docs-in'), count = $('.docs-in b'), sheets = $$('.grid i'), tests = $('.tests'), ticks = $$('.tests i');
  let dx = 0, dy = 0, big = 1, far = 1000, run = { page: 0, docs: 0 };
  const size = () => { const { W, H } = s; big = H / phone.offsetHeight; dx = W * 0.5 - (phone.offsetLeft + phone.offsetWidth / 2); dy = H * 0.62 - (phone.offsetTop + phone.offsetHeight / 2); far = 1.2 * Math.max(W, H); const w = glass.clientWidth, h = glass.clientHeight, tall = (5200 / 780) * w; run = { page: tall - h, docs: tall - h }; };
  const beside = (el: HTMLElement, i: number) => { const p = s.t - i, k = ease(span(p, 0, 0.12)) * (1 - ease(span(p, 0.92, 1))); put(el, k, `translateY(${((1 - k) * (p < 0.5 ? 1 : -1) * s.H * 0.05).toFixed(1)}px)`); return k > 0; };
  const draw = () => {
    const t = s.t; if (handset.style.visibility !== 'hidden') handset.style.visibility = 'hidden'; const lit = 1 - ease(span(t, 0.1, 0.8)); cover.style.setProperty('--lit', lit.toFixed(3)); if (cover.classList.contains('gone') !== lit <= 0) cover.classList.toggle('gone', lit <= 0);
    const up = 1 - ease(span(t, 0.08, 0.92)); put(phone, 1); phone.style.transform = up ? `translate(${(dx * up).toFixed(1)}px,${(dy * up).toFixed(1)}px) scale(${mix(1, big, up).toFixed(4)}) perspective(${far.toFixed(0)}px) rotateX(${(5 * up).toFixed(2)}deg) rotateY(${(-16 * up).toFixed(2)}deg) rotateZ(${(4 * up).toFixed(2)}deg)` : 'none';
    // Its pages. The next one fades in over the one before, so the phone is never empty.
    const down = t < 6 ? track(t, [[1.15, 0], [1.85, 1], [1.98, 1], [2.2, 0]])[0] : track(t, [[7, 0], [8, 0.55]])[0], long = t < 3 ? ease(span(t, 1, 1.1)) : ease(span(t, 6.94, 7.06)), files = ease(span(t, 4.96, 5.08)) * (t < 6.5 ? 1 : 1 - ease(span(t, 6.94, 7.06)));
    const at = t < 3 || t >= 4 ? 0 : Math.min(4, Math.floor(span(t, 3.1, 3.92) * 5)), when = (i: number) => 3.1 + (i / 5) * 0.82; modes.forEach((m, i) => { let k = 1; if (i) k = ease(span(t, when(i) - 0.025, when(i) + 0.025)) * (1 - ease(span(t, i < 4 ? when(i + 1) + 0.025 : 3.95, i < 4 ? when(i + 1) + 0.03 : 4))); put(m, t < 7.1 ? k : 0); });
    // the long page lies over the plain one, at the same place, while it scrolls
    page.style.zIndex = '1'; docs.style.zIndex = '2'; put(page, t < 3 ? long * (1 - ease(span(t, 2.25, 2.35))) : long, `translateY(${(-down * run.page).toFixed(1)}px)`); put(docs, files, `translateY(${(-track(t, [[5.15, 0], [5.85, 1], [6, 1], [6.9, 0.2]])[0] * run.docs).toFixed(1)}px)`);
    if (beside(blues, 2)) { const k = ease(span(t, 2.36, 2.66)), v = mix(PALE, DEEP, k); deep.style.transform = `scaleY(${k.toFixed(4)})`; text(ratio, v.toFixed(2)); fill.style.transform = `scaleX(${(v / 9).toFixed(4)})`; }
    if (beside(tools, 3)) picks.forEach((p, i) => p.classList.toggle('on', i === at));
    if (beside(aloud, 4)) { const k = span(t, 4.16, 4.86), on = k <= 0 || k >= 1 ? -1 : k < 0.55 ? 0 : k < 0.82 ? 1 : 2; said.forEach((x, i) => x.classList.toggle('on', i === on)); wave.forEach((x, i) => { x.style.transform = `scaleY(${(on < 0 ? 0.12 : 0.22 + 0.6 * Math.abs(Math.sin(s.clock * 3.1 + i * 0.9) * Math.sin(s.clock * 1.7 + i * 0.4))).toFixed(3)})`; }); }
    if (beside(docsIn, 5)) { const k = span(t, 5.12, 5.62); let n = 0; sheets.forEach((x, i) => { const e = out(span(k * 44 - i, 0, 6)); if (e > 0.3) n++; put(x, e, `translateY(${((1 - e) * -30).toFixed(1)}px)`); }); text(count, String(n)); }
    if (beside(tests, 6)) { const k = span(t, 6.12, 6.66) * 18; ticks.forEach((x, i) => { const e = out(span(k - i, 0, 2)); put(x, e, `scale(${mix(0.4, 1, e).toFixed(3)})`); }); }
  };
  return { draw, size, own: true };
};
