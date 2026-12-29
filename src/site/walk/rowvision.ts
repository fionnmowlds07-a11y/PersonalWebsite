// RowVision: one picture the whole way through the first half. My own pair fills the window, settles into a frame, gets its joints drawn on,
// and then rows under your scroll. After that it's the report, the boats, the camera and the crew.
import { stroke } from '../../stage/stroke';
import { ease, mix, span } from '../view';
import { Pile } from './pages';
import { CLIP, STROKE, arc, inLoop, inStroke, lines, place, youBox, type Body, type P2 } from '../pose';
import { Plate, fill, onFrame, quiet, shown } from '../faces';
import { COUNT, cut, FW, Sheet, loadStill } from './frames';
import { out, put, text, track, type Make } from './walk';

/** Darkness for words to lie on, painted small once and stretched over the picture */
const veil = (across: boolean, stops: [number, number][]) => { const c = document.createElement('canvas'); c.width = across ? 128 : 4; c.height = across ? 4 : 128; const g = c.getContext('2d')!, p = g.createLinearGradient(0, 0, across ? 128 : 0, across ? 0 : 128); stops.forEach(([at, a]) => p.addColorStop(at, `rgb(7 11 9 / ${a})`)); g.fillStyle = p; g.fillRect(0, 0, c.width, c.height); return c; };
const FINISH = stroke.finishes.find((f) => f > STROKE.first)! - STROKE.first, phase = (f: number) => (f < 2.5 || f > COUNT - 3.5 ? 'Catch' : Math.abs(f - FINISH) < 2.5 ? 'Finish' : f < FINISH ? 'Drive' : 'Recovery');
/** How much closer than the cut-out pictures, and the point in them that sits in the middle of the frame */
const ZOOM = 1.42, all = Array.from({ length: COUNT }, (_, i) => inStroke(i)), mean = (f: (b: Body, i: number) => number) => all.reduce((n, b, i) => n + f(b, i), 0) / COUNT, MID: P2 = [mean((b, i) => (b.sh[0] + b.an[0]) / 2 - cut(i)[0]), mean((b, i) => (b.hd[1] + b.an[1]) / 2 - cut(i)[1])];

export const rowvision: Make = async (s) => {
  const still = await loadStill(), pic = new Sheet('stroke'), $ = s.$, lens = $('.lens'), plate = new Plate(lens.querySelector('.pic')!, lens.querySelector('.joints')!), g = plate.g, cover = $('.cover'), under = cover.querySelector<HTMLElement>('.face')!, read = $('.read'), tiles = [...read.querySelectorAll<HTMLElement>('dl > div')], says = tiles.map((x) => x.querySelector('dd')!), lane = $('.lane-line'), head = lane.querySelector<HTMLElement>('b')!;
  const board = $('.board'), photos = [...board.children] as HTMLElement[], marks = s.$$('.mark').map((el) => ({ el, to: Number(el.dataset.to), says: el.querySelector('b i')!, pin: el.querySelector<HTMLElement>('.pin')! })), fleet = s.$('.fleet'), seats = s.$$<SVGGElement>('.fleet .seat').map((el) => ({ el, oars: [...el.querySelectorAll<SVGGElement>('.oar')], n: el.querySelector('text')! })), hull = s.$<SVGPathElement>('.fleet .shell'), deck = s.$<SVGPathElement>('.fleet .deck'), rig = s.$<SVGPathElement>('.fleet .rig'), cox = s.$<SVGGElement>('.fleet .cox'), you = s.$<SVGGElement>('.fleet .you'), water = s.$$<SVGPathElement>('.fleet .water path'), sizes = s.$$('.fleet li');
  const views = s.$('.views'), strip = s.$('.strip'), clips = s.$$<HTMLVideoElement>('.strip video'), by = s.$('.told-by'), notes = s.$$('.notes p'), cam = s.$<SVGGElement>('.told-by .cam'), clock = s.$('.clock'), bars = s.$$('.clock .bars > i:not(.now)').map((el) => ({ el, from: parseFloat(el.style.left) / 100, wide: parseFloat(el.style.width) / 100 })), tells = s.$$('.clock .lane:not(.key) > span'), now = s.$('.clock .now'), papers = s.$('.papers'), sheets = papers.dataset.files!.split(' '), pile = new Pile(papers.querySelector('canvas')!, sheets, 900 / 1274), steps = s.$('.steps');
  let extra: Sheet | undefined; const ready = pic.warm(g, s.stop); if (innerWidth >= 900) void ready.then(async () => { const half = new Sheet('between'); await half.warm(g, s.stop); extra = half; last = ''; }).catch(() => {}); else ready.catch(() => {});
  const left = veil(true, [[0, 0.92], [0.2, 0.86], [0.34, 0.62], [0.46, 0.26], [0.58, 0.06], [0.68, 0]]), low = veil(false, [[0.62, 0], [0.86, 0.7], [1, 1]]), ends = veil(false, [[0, 0.9], [0.3, 0.6], [0.48, 0.05], [0.6, 0.05], [0.78, 0.72], [1, 0.94]]);
  // The knee through the stroke, with its catches and its finish marked on it
  const high = (i: number) => 86 - ((all[i].knee - 55) / 125) * 82; lane.querySelector('path')!.setAttribute('d', all.map((_, i) => `${i ? 'L' : 'M'}${((i / (COUNT - 1)) * 800).toFixed(1)} ${high(i).toFixed(1)}`).join('')); lane.querySelectorAll<HTMLElement>('i').forEach((el, n) => { const i = [0, FINISH, COUNT - 1][n]; el.style.left = `${(i / (COUNT - 1)) * 100}%`; el.style.top = `${(high(i) / 90) * 100}%`; });
  let home = 0, box = { x: 0, y: 0, w: 1, h: 1 }, last = '', content = '', playing: HTMLVideoElement | undefined;
  const size = () => {
    const { W, H, small } = s, edge = parseFloat(getComputedStyle(s.el.querySelector('.beat')!).left); last = content = '';
    if (small) { const w = Math.min(W - 2 * edge, H * 0.29 * 1.6); box = { x: (W - w) / 2, y: 76, w, h: w / 1.6 }; } else { const w = Math.min(W * 0.61 - edge - 62, H * 0.56 * 1.6); box = { x: W - edge - 62 - w, y: H * 0.115, w, h: w / 1.6 }; } home = small ? box.x : edge; const ph = papers.clientHeight, page = small ? H * 0.58 - 78 : H * 0.86; pile.size(papers.clientWidth, ph, page, s.dpr);
    s.el.style.setProperty('--x', `${box.x}px`); s.el.style.setProperty('--y', `${box.y + box.h + H * 0.022}px`); s.el.style.setProperty('--w', `${box.w}px`); s.el.style.setProperty('--l', `${home}px`); s.el.style.setProperty('--top', `${box.y}px`);
  };
  // Drawn once out of sight, so the first scroll into the stroke doesn't wait for it
  g.drawImage(still, 0, 0, 2, 2);
  /** Draws the picture itself, only when it has changed */
  const fresh = (is: string, f: () => void) => { if (is !== content) { content = is; f(); g.globalAlpha = 1; } };
  const whole = (im: CanvasImageSource, a = 1, x = 0, y = 0, k = 1) => { g.globalAlpha = a; g.drawImage(im, 0, 0, CLIP.w, CLIP.h, x, y, CLIP.w * k, CLIP.h * k); };
  /** The film: which picture, how big, and what is drawn on it */
  const paint = () => {
    const { t, W, H, small } = s, end = t > 8.9, seen = t < 4.17 || end; lens.style.visibility = seen ? 'visible' : 'hidden'; if (!seen || !shown.pic) { plate.joints(undefined, 1, () => {}); return; }
    const now = `${end ? Math.min(t, 9.2).toFixed(5) : t.toFixed(5)},${t < 2.04 || end ? shown.frame : -1}`; if (now === last) return; last = now;
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2, kb = (box.w / FW) * ZOOM, unit = (k: number) => Math.max(0.8, k * 0.62);
    /** Darkness for the words, laid over the window but painted into the picture */
    const shade = (c: HTMLCanvasElement, a: number, x: number, y: number, k: number, h = H) => { if (a <= 0) return; g.globalAlpha = a; g.drawImage(c, -x / k, -y / k, W / k, h / k); };
    /** On a phone the picture lifts clear of the words, and melts into the black above them */
    const up = small ? ease(span(t, 0.88, 1.1)) : 0, tallness = H * (end && small ? 0.52 : 1 - 0.42 * up);
    if (end) { // the whole window again, rising from below
      const rise = ease(span(t, 8.94, 9.2)), b = inLoop(shown.frame), f = fill(W, tallness, b), on = place(b, f.x, f.y, f.k); lens.style.clipPath = small ? `inset(0 0 ${(H - tallness + 2).toFixed(1)}px 0)` : 'none'; lens.style.opacity = '1'; lens.style.transform = `translateY(${((1 - rise) * H).toFixed(1)}px)`;
      fresh(`end ${shown.frame}`, () => { whole(shown.pic!); shade(small ? low : ends, 1, f.x, f.y, f.k, tallness); }); plate.move(f.x, f.y, f.k); plate.joints(on, f.k, (o) => lines(o, on, unit(f.k))); return;
    }
    const settle = ease(span(t, 1.99, 2.3)), swap = quiet ? (t >= 2 ? 1 : 0) : ease(span(t, 1.92, 2.01)), lift = ease(span(t, 3.94, 4.16)), x = mix(0, box.x, settle), y = mix(0, box.y, settle), w = mix(W, box.w, settle), h = mix(tallness, box.h, settle);
    lens.style.opacity = '1'; lens.style.transform = lift ? `translateX(${((home - box.x) * lift).toFixed(1)}px)` : 'none'; lens.style.clipPath = settle || up ? `inset(${y.toFixed(1)}px ${(W - x - w).toFixed(1)}px ${(H - y - h + (up && !settle ? 2 : 0)).toFixed(1)}px ${x.toFixed(1)}px round ${(14 * settle).toFixed(1)}px)` : 'none';
    let b: Body, k: number, live: Body | undefined;
    if (t < 3) {
      // Both pictures are held by the rower's hip, so one can take over from the other without a jump
      const base = all[0], c = cut(0), at = (body: Body): [number, number, number] => { const f = fill(W, tallness, body), z = f.k * (kb / f.k) ** settle, hx = mix(f.x + body.hp[0] * f.k, cx + (base.hp[0] - c[0] - MID[0]) * kb, settle), hy = mix(f.y + body.hp[1] * f.k, cy + (base.hp[1] - c[1] - MID[1]) * kb, settle); return [hx - body.hp[0] * z, hy - body.hp[1] * z, z]; };
      const now = inLoop(shown.frame), [lx, ly, lk] = at(now), [sx, sy, sk] = at(base), why = s.on(1, 0.0, 0.16, 0.92, 1.0);
      if (swap < 1) { fresh(`${shown.frame} ${swap.toFixed(3)} ${why.toFixed(3)} ${up.toFixed(3)}`, () => { whole(shown.pic!); if (swap) whole(still, swap, (sx - lx) / lk, (sy - ly) / lk, sk / lk); if (small) shade(low, up * (1 - span(t, 1.92, 2.01)), lx, ly, lk, tallness); else shade(left, why, lx, ly, lk); }); plate.move(lx, ly, lk); live = place(now, lx, ly, lk); } else { fresh('still', () => whole(still)); plate.move(sx, sy, sk); }
      b = place(base, sx, sy, sk); k = sk;
    } else {
      // Between two frames it shows some of each, so a slow scroll glides
      const f = span(t - 3, 0.1, 0.88) * (COUNT - 1), i = Math.min(COUNT - 2, Math.floor(f)), u = f - i, dx = cx - MID[0] * kb, dy = cy - MID[1] * kb, show = (n: number, a: number, from: Sheet = pic) => { const c = from.frame(n); if (!c) { void ready.then(() => { last = ''; }); return; } g.globalAlpha = a; g.drawImage(c, 0, 0); };
      fresh(`stroke ${f.toFixed(2)}`, () => { if (!extra) { show(i, 1); if (u > 0.01) show(i + 1, u); } else if (u < 0.5) { show(i, 1); if (u > 0.01) show(i, u * 2, extra); } else { show(i, 1, extra); if (u > 0.51) show(i + 1, u * 2 - 1); } }); plate.move(dx, dy, kb); const p = cut(i), q = cut(i + 1); b = place(inStroke(f), dx - mix(p[0], q[0], u) * kb, dy - mix(p[1], q[1], u) * kb, kb); k = kb;
    }
    // One thing at a time: a box finds the rower, the lines draw on, then each angle opens and stays
    const p = t - 2, line = small ? 10 : Math.max(13, box.w * 0.0185), gone = 1 - span(t, 3.0, 3.08), fade = 1 - span(t, 1.85, 1.92);
    if (live && fade > 0) { const l = live; plate.joints(l, k, (o) => lines(o, l, unit(k), 1, fade)); } else plate.joints(p > 0.3 ? b : undefined, k, (o) => { youBox(o, b, Math.min(span(p, 0.32, 0.38), 1 - span(p, 0.63, 0.68)), line); lines(o, b, unit(k), ease(span(p, 0.4, 0.64))); if (gone > 0) { arc(o, b, 'knee', Math.min(gone, span(p, 0.67, 0.73)), line); arc(o, b, 'back', Math.min(gone, span(p, 0.75, 0.81)), line); arc(o, b, 'elbow', Math.min(gone, span(p, 0.83, 0.89)), line); } });
  };
  const draw = () => {
    const t = s.t, i = Math.floor(t), p = t - i, { W, H, small } = s; paint(); if (under.dataset.off === undefined && shown.pic) { under.dataset.off = ''; cover.style.visibility = 'hidden'; }
    // The numbers under the film arrive with their angle, then follow the stroke
    const f = span(t - 3, 0.1, 0.88) * (COUNT - 1), body = inStroke(t < 3 ? 0 : f), away = ease(span(t, 3.93, 4.02)), move = ''; [span(t, 3.02, 3.1), span(t, 2.7, 2.75), span(t, 2.78, 2.83), span(t, 2.86, 2.91)].forEach((k, n) => put(tiles[n], ease(k) * (1 - away), move)); put(lane, ease(span(t, 3.02, 3.1)) * (1 - away), move);
    if (t > 2.6 && t < 4.1) { text(says[0], phase(f)); text(says[1], `${Math.round(body.knee)}°`); const back = Math.round(body.back); text(says[2], `${Math.abs(back)}° ${back >= 0 ? 'forward' : 'back'}`); text(says[3], `${Math.round(body.elbow)}°`); head.style.left = `${(f / (COUNT - 1)) * 100}%`; }
    // The same frame glides across, and what it shows becomes the report: the catch, then the finish
    const over = ease(span(t, 3.94, 4.16)), off = ease(span(t, 4.93, 5.06)), turn = ease(span(t, 4.46, 4.56)); put(board, over > 0 && off < 1 ? ease(span(t, 3.98, 4.12)) * (1 - off) : 0, `translate(${((box.x - home) * (1 - over)).toFixed(1)}px,${(-off * H * 0.12).toFixed(1)}px)`); photos[1].style.opacity = turn.toFixed(3);
    marks.forEach((m, k) => { const from = k ? 4.5 : 4.14, seen = ease(span(t, from, from + 0.08)), k1 = ease(span(t, from + 0.06, from + 0.24)); put(m.el, seen * (1 - off) * (k ? 1 : mix(1, 0.55, turn)), `translateY(${((1 - seen) * 24 - off * H * 0.12).toFixed(1)}px)`); if (seen) { m.pin.style.transform = `translateX(${((m.pin.parentElement!.clientWidth * m.to) / 40 * k1).toFixed(1)}px)`; text(m.says, `${Math.round(m.to * k1)}°`); } });
    // Boats, from above. You stay in your seat; the boat grows ahead of you and the view pulls back.
    const at5 = t - 5, sea = s.on(5, 0, 0.12, 0.92, 1.03); put(fleet, sea, `translateY(${((1 - sea) * (at5 < 0.5 ? 1 : -1) * H * 0.1).toFixed(1)}px)`); if (sea) {
      const n = track(at5, [[0.2, 1], [0.27, 1], [0.38, 2], [0.45, 2], [0.57, 4], [0.64, 4], [0.8, 8], [1, 8]])[0], [m, long, first] = track(n, [[1, 98, 8.2, 4.1], [2, 82, 10.4, 4.3], [4, 66, 13.4, 4.1], [8, 52, 17.6, 4.5]]), Y = 300, x = (d: number) => 500 + (long / 2 - d) * m, wide = 0.31 * m + 6;
      const L = x(long), R = x(0), shell = (w: number, a: number, z: number) => `M${a} ${Y}C${mix(a, z, 0.22)} ${Y - w} ${mix(a, z, 0.3)} ${Y - w} ${mix(a, z, 0.5)} ${Y - w}S${mix(a, z, 0.8)} ${Y - w} ${z} ${Y}C${mix(a, z, 0.8)} ${Y + w} ${mix(a, z, 0.7)} ${Y + w} ${mix(a, z, 0.5)} ${Y + w}S${mix(a, z, 0.22)} ${Y + w} ${a} ${Y}Z`;
      // One stroke every 2.6 seconds: a quicker drive, a slower recovery
      const beat = (s.clock % 2.6) / 2.6, swing = beat < 0.4 ? mix(-1, 1, ease(beat / 0.4)) : mix(1, -1, ease((beat - 0.4) / 0.6)), wet = beat < 0.4 ? 1 : 0.55; let rigs = '', front = x(first), back = x(first);
      seats.forEach(({ el, oars, n: num }, k) => { const here = Math.min(1, Math.max(0, n - k)); el.style.visibility = here > 0.02 ? '' : 'hidden'; if (here <= 0.02) return; const at = x(first + k * 1.36), gate = 0.84 * m, out_ = (n < 1.5 ? 1.95 : 2.45) * m, bw = 0.42 * m; front = Math.min(front, at); back = Math.max(back, at); el.setAttribute('transform', `translate(${at.toFixed(1)} ${Y})`); el.style.opacity = here.toFixed(2);
        oars.forEach((o, side) => { const up = side ? 1 : -1, mine = (k % 2 ? 1 : 0) === side, on = mine ? 1 : Math.max(0, 2 - n) * (k === 0 ? 1 : 0); o.style.visibility = on > 0.02 ? 'inherit' : 'hidden'; if (on <= 0.02) return; o.style.opacity = on.toFixed(2); o.setAttribute('transform', `translate(0 ${(up * gate).toFixed(1)}) rotate(${(up * swing * 34 - up * 6).toFixed(2)})`); const tip = up * out_, root = up * (bw * 1.35); o.firstElementChild!.setAttribute('d', `M0 ${(-up * 0.5 * m).toFixed(1)}V${(tip - root).toFixed(1)}M${(-bw * 0.42).toFixed(1)} ${(tip - root).toFixed(1)}H${(bw * 0.42).toFixed(1)}V${tip.toFixed(1)}H${(-bw * 0.42).toFixed(1)}Z`); (o.firstElementChild as SVGElement).style.fillOpacity = String(wet); rigs += `M${at - 0.34 * m} ${Y + up * wide * 0.8}L${at} ${Y + up * gate}L${at + 0.34 * m} ${Y + up * wide * 0.8}`; });
        el.classList.toggle('me', k === 0); text(num, String(Math.max(1, Math.round(n) - k))); });
      hull.setAttribute('d', shell(wide, L, R)); deck.setAttribute('d', `M${mix(L, front, 0.5)} ${Y}H${front - 0.9 * m}M${back + 0.9 * m} ${Y}H${mix(R, back, 0.4)}`); rig.setAttribute('d', rigs); const c = span(n, 5, 7.6); cox.style.visibility = c ? '' : 'hidden'; cox.style.opacity = String(c); cox.setAttribute('transform', `translate(${x(2.7)} ${Y})`); you.setAttribute('transform', `translate(${x(first)} ${Y - 22})`);
      water.forEach((w, k) => { w.style.strokeDashoffset = `${(-s.clock * (150 + k % 3 * 14) * (m / 80)).toFixed(1)}`; }); sizes.forEach((li, k) => li.classList.toggle('on', k === (n < 1.5 ? 0 : n < 3 ? 1 : n < 6 ? 2 : 3)));
    }
    // Three real clips in the same frame: side-on, from behind, and too far away. The camera goes round the boat as they change.
    const at6 = t - 6, see = s.on(6, -0.03, 0.12, 0.92, 1.03), face = track(at6, [[0.34, 0], [0.46, 1], [0.62, 1], [0.74, 2], [1, 2]])[0], rise = `translateY(${((1 - see) * (at6 < 0.5 ? 1 : -1) * H * 0.1).toFixed(1)}px)`; put(views, see, rise); put(by, see, rise); if (see) { strip.style.transform = `translateX(${(-face * 100).toFixed(2)}%)`; notes.forEach((el, k) => { const k1 = 1 - span(Math.abs(face - k), 0.15, 0.6); el.style.opacity = k1.toFixed(3); el.style.visibility = k1 ? '' : 'hidden'; }); const [deg, away] = track(face, [[0, 0, 0], [1, 90, 0], [2, 0, 34]]); cam.setAttribute('transform', `rotate(${-deg.toFixed(1)}) translate(0 ${away.toFixed(1)})`); const want = clips[Math.round(face)]; if (want !== playing) { playing?.pause(); playing = want; if (!quiet) want.play().catch(() => {}); } } else { if (playing) { playing.pause(); playing = undefined; } if (t > 5.3 && t < 6 && clips[0].preload !== 'auto') clips.forEach((v) => { v.preload = 'auto'; }); }
    // The crew's bars grow behind one clock hand
    const at7 = t - 7, beat = s.on(7, -0.03, 0.12, 0.93, 1.05); put(clock, beat, `translateY(${((1 - beat) * (at7 < 0.5 ? 1 : -1) * H * 0.1).toFixed(1)}px)`); if (beat) { const at = span(at7, 0.18, 0.7); now.style.left = `${(at * 100).toFixed(2)}%`; now.style.opacity = String(Math.min(span(at7, 0.14, 0.18), 1 - span(at, 0.97, 1))); bars.forEach((b) => { b.el.style.transform = `scaleX(${span(at, b.from, b.from + b.wide).toFixed(4)})`; }); tells.forEach((x, k) => { x.style.opacity = String(ease(span(at7, 0.66 + k * 0.03, 0.74 + k * 0.03))); }); }
    // The report: a pile of pages comes up from below, then they leave one at a time off the top
    if (t > 4.5) void pile.load();
    const pages = t > 7.98 && t < 9.1; put(papers, pages ? 1 : 0); if (pages) { const u = t - 8, m = sheets.length - 1, gone = track(u, [[0.34, 0], [0.92, m]])[0]; sheets.forEach((_, k) => { const deep = m - k, come = out(span(u, 0.02 + k * 0.025, 0.24 + k * 0.025)), go = k ? ease(span(u, 0.34 + deep * 0.095, 0.47 + deep * 0.095)) : ease(span(u, 0.96, 1.08)), rest = Math.max(0, deep - gone); pile.set(k, come > 0.001 && go < 1, rest * 0.0105, (1 - come) * 1.18 - rest * 0.009 - go * 1.18, 1 - rest * 0.012); }); pile.draw(); }
    const made = s.on(9, 0.1, 0.3); put(steps, made); if (made) [...steps.children].forEach((li, k) => li.classList.toggle('on', p > 0.2 + k * 0.1));
  };
  const stop = onFrame(() => { if (s.t < 2.04 || s.t > 8.9) paint(); });
  return { draw, size, own: true, end: () => { stop(); playing?.pause(); pile.end(); } };
};
