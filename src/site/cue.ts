// Telling people to scroll, the way rowvision.app does: a pill before the first scroll that comes back after 4 seconds without one, and a bar along
// the bottom for how much is left. Tapping the pill goes on to the next part.
import gsap from 'gsap';
import { quiet } from './faces';
import { trip } from './open';
const WAIT = 4000, finger = () => matchMedia('(pointer: coarse)').matches;
export const cue = (section: HTMLElement) => {
  const stop = new AbortController(), on = { signal: stop.signal, passive: true }, walk = section.classList.contains('walk'), stage = section.querySelector<HTMLElement>(walk ? '.hold' : '.stage')!, swipe = finger();
  const pill = document.createElement('button'), says = document.createElement('span'), bar = document.createElement('div'), fill = document.createElement('i'); pill.type = 'button'; pill.className = 'cue'; pill.tabIndex = -1; bar.className = 'cuebar'; for (const el of [pill, bar]) el.setAttribute('aria-hidden', 'true');
  pill.append(says); pill.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>'); if (swipe) pill.classList.add('up'); bar.append(fill); document.body.append(bar, pill); const colour = walk ? getComputedStyle(section).getPropertyValue('--letters') : ''; if (colour) { pill.style.setProperty('--cue', colour); fill.style.background = colour; }
  /** Where each part comes to rest, as a share of the whole scroll */
  const stops = (() => { if (!walk) { const n = section.querySelectorAll('[data-card]').length; return Array.from({ length: n }, (_, i) => (i + 1) / (n + 0.25)); } const l = [...section.querySelectorAll<HTMLElement>('.beat')].map((b) => Number(b.dataset.len)), all = l.reduce((a, b) => a + b, 0); let sum = 0; return l.map((x) => { const at = (sum + x * 0.5) / all; sum += x; return at; }).slice(1); })();
  const top = () => section.getBoundingClientRect().top + scrollY, range = () => section.offsetHeight - innerHeight, far = () => (scrollY - top()) / range();
  /** Out of the way of the words: above the name or the buttons at the start, and after that on the lower edge of the card, or at the very top of a phone, clear of every chapter's words */
  const place = () => {
    const H = innerHeight, small = innerWidth <= 900, start = far() < 0.02; let y = H - 50;
    if (!walk) { const say = stage.querySelector('.say')!.getBoundingClientRect(); if (!start) { const v = getComputedStyle(stage); y = parseFloat(v.getPropertyValue('--cy')) + parseFloat(v.getPropertyValue('--ch')) / 2 - 21; } else y = small ? H - 58 : say.top - 58; }
    else if (start) y = stage.querySelector('.big')!.getBoundingClientRect().top - 56; else if (small) { const bar = document.querySelector('.bar')?.getBoundingClientRect(); y = bar && bar.bottom > 8 ? bar.bottom + 12 : 14; }
    pill.style.top = `${Math.round(Math.max(14, Math.min(H - 50, y)))}px`;
  };
  let y0 = scrollY, timer = 0, moving: gsap.core.Tween | undefined;
  const hide = () => pill.classList.remove('on'), show = () => { const k = far(); if (trip.busy || document.hidden || k < -0.01 || k > 0.985) return; says.textContent = k < 0.02 ? (swipe ? 'Swipe up' : 'Scroll') + (walk ? ' to see how it works' : ' to see my work') : swipe ? 'Keep swiping' : 'Keep scrolling'; place(); pill.classList.add('on'); };
  const wait = (ms: number) => { clearTimeout(timer); timer = window.setTimeout(show, ms); };
  const moved = () => { const k = far(); fill.style.transform = `scaleX(${Math.min(1, Math.max(0, k)).toFixed(4)})`; bar.classList.toggle('on', k > 0.002 && k < 1.001); if (Math.abs(scrollY - y0) > 5) { y0 = scrollY; hide(); wait(WAIT); } };
  const drop = () => { moving?.kill(); moving = undefined; };
  pill.addEventListener('click', () => { const k = far(), next = stops.find((s) => s > k + 0.012), y = next === undefined ? top() + section.offsetHeight : top() + next * range(); hide(); drop(); if (quiet) { scrollTo({ top: y, behavior: 'instant' }); return; } const s = { y: scrollY }; moving = gsap.to(s, { y, duration: 1.2, ease: 'power2.inOut', onUpdate: () => scrollTo({ top: s.y, behavior: 'instant' }) }); }, { signal: stop.signal });
  // A finger or a wheel always wins over the pill's own scrolling
  addEventListener('scroll', moved, on); addEventListener('touchstart', drop, on); addEventListener('wheel', drop, on); addEventListener('resize', () => { if (pill.classList.contains('on')) place(); }, on); moved(); wait(1300);
  return () => { stop.abort(); clearTimeout(timer); drop(); pill.remove(); bar.remove(); };
};
