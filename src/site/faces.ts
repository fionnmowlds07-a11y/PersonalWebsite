// Brings the project pictures to life. Clips are kept for the whole visit and handed from page to page, so a picture never restarts or blinks.
import { onPicture } from './pictures';
import { CLIP, inLoop, lines, place, type Body } from './pose';
export const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* RowVision. Every frame of the clip carries its own number in a strip under the picture. The clip is copied once, and both the
   picture and the number come from that copy, so the joints always belong to the picture they are drawn on. */
let pair: HTMLVideoElement | undefined; const drawers = new Set<() => void>(), SHEET = { willReadFrequently: true } as const, sheet = () => { const c = document.createElement('canvas'); c.width = CLIP.w; c.height = CLIP.h + CLIP.strip; return c; };
/** The clip's latest frame: its picture, and which frame it is */
export const shown: { pic?: CanvasImageSource; frame: number } = { frame: 0 };
let spare: HTMLCanvasElement, held: HTMLCanvasElement, probe: CanvasRenderingContext2D;
const take = () => {
  (spare.getContext('2d', SHEET) as CanvasRenderingContext2D).drawImage(pair!, 0, 0); probe.drawImage(spare, 0, CLIP.h + 5, CLIP.block * CLIP.blocks, 8, 0, 0, CLIP.blocks, 1); const px = probe.getImageData(0, 0, CLIP.blocks, 1).data, bit = (i: number) => (px[i * 4] > 128 ? 1 : 0); let n = 0, sum = 0; const digits = CLIP.blocks - 4; for (let i = 0; i < digits; i++) n |= bit(2 + i) << i; for (let i = 0; i < digits; i += 2) sum += (n >> i) & 3;
  if (!bit(0) || bit(1) || n >= CLIP.n || (sum & 3) !== (bit(digits + 2) | (bit(digits + 3) << 1))) return; // not a whole frame: keep the last good one
  if (n === shown.frame && shown.pic === held) return; // the same picture as last time
  [held, spare] = [spare, held]; shown.pic = held; shown.frame = n; drawers.forEach((d) => d());
};
const clip = () => {
  if (pair) return pair; const v = (pair = document.createElement('video')); v.muted = v.loop = v.playsInline = true; v.preload = 'auto'; v.src = '/site/walk/rv-pair.mp4'; spare = sheet(); held = sheet(); const c = document.createElement('canvas'); c.width = CLIP.blocks; c.height = 1; probe = c.getContext('2d', { willReadFrequently: true })!; probe.imageSmoothingEnabled = false;
  const first = new Image(); first.src = '/site/walk/rv-pair.webp'; first.onload = () => { if (!shown.pic) { shown.pic = first; drawers.forEach((d) => d()); } }; // frame 0, until the clip has loaded
  onPicture(v, take); return v;
};
/** How the clip fills a box: the rower stays just right of the middle */
export const fill = (w: number, h: number, b: Body) => { const k = Math.max(w / CLIP.w, h / CLIP.h) * 1.12; return { k, x: Math.min(0, Math.max(w - CLIP.w * k, 0.52 * w - b.hp[0] * k)), y: Math.min(0, Math.max(h - CLIP.h * k, 0.6 * h - b.hp[1] * k)) }; };
/** A picture of the clip and the joints over it, on two layers. The picture is drawn at its own size and the graphics card stretches it, because
    Firefox takes longer than a frame to do that in a canvas. The joints get a small, sharp layer of their own, just big enough for the rower. */
export class Plate {
  readonly g: CanvasRenderingContext2D; private o: CanvasRenderingContext2D; private dpr = Math.min(devicePixelRatio || 1, 2);
  constructor(readonly pic: HTMLCanvasElement, private over: HTMLCanvasElement) { pic.width = CLIP.w; pic.height = CLIP.h; this.g = pic.getContext('2d')!; this.g.imageSmoothingQuality = 'medium'; this.o = over.getContext('2d')!; }
  move(x: number, y: number, k: number) { this.pic.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${k.toFixed(5)})`; }
  /** b is where the joints are on the page, k is how big the picture is */
  joints(b: Body | undefined, k: number, draw: (g: CanvasRenderingContext2D) => void) {
    if (!b) { this.over.style.visibility = 'hidden'; return; } const { over, o, dpr } = this, w = Math.ceil(300 * k), h = Math.ceil(190 * k), x = Math.round(b.hp[0] - 135 * k), y = Math.round(b.hp[1] - 125 * k), W = Math.ceil(w * dpr), H = Math.ceil(h * dpr);
    if (over.width !== W || over.height !== H) { over.width = W; over.height = H; over.style.width = `${W / dpr}px`; over.style.height = `${H / dpr}px`; } over.style.visibility = ''; over.style.transform = `translate(${x}px,${y}px)`; o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W, H); o.setTransform(dpr, 0, 0, dpr, -x * dpr, -y * dpr); draw(o);
  }
}
const drawPair = (box: HTMLElement, plate: Plate) => {
  const w = box.clientWidth, h = box.clientHeight; if (!w || !shown.pic || box.dataset.off !== undefined) return; const b = inLoop(shown.frame), f = fill(w, h, b);
  plate.g.drawImage(shown.pic, 0, 0, CLIP.w, CLIP.h, 0, 0, CLIP.w, CLIP.h); plate.move(f.x, f.y, f.k); plate.joints(place(b, f.x, f.y, f.k), f.k, (g) => lines(g, place(b, f.x, f.y, f.k), Math.max(0.8, f.k * 0.62)));
};
/** Draw every picture of the clip again, now */
export const redraw = () => drawers.forEach((d) => d());
/** Something else that wants to be drawn whenever the clip moves on */
export const onFrame = (f: () => void) => { drawers.add(f); return () => { drawers.delete(f); }; };

/* Other clips: the same video element moves to wherever its project is shown next */
const films = new Map<string, HTMLVideoElement>();
export interface Face { el: HTMLElement; slug: string; /** Once a card has landed, what's inside it moves */ land: (yes: boolean) => void; play: (yes: boolean) => void; film?: HTMLVideoElement; /** The clip was lent to another page: fetch it back */ back: () => void; end: () => void }
export const wake = (el: HTMLElement): Face => {
  const slug = el.dataset.face!, off: (() => void)[] = []; let film: HTMLVideoElement | undefined; const layers = el.querySelectorAll('canvas');
  if (layers.length) { film = clip(); const plate = new Plate(layers[0], layers[1]), draw = () => drawPair(el, plate); drawers.add(draw); const size = new ResizeObserver(draw); size.observe(el); draw(); off.push(() => { drawers.delete(draw); size.disconnect(); }); }
  else { const own = el.querySelector('video'); if (own) { const kept = films.get(slug); if (kept) { own.replaceWith(kept); film = kept; } else { films.set(slug, own); film = own; } } }
  let on = false; const play = (yes: boolean) => { if (on === yes) return; on = yes; if (yes && !quiet) film?.play().catch(() => {}); else film?.pause(); };
  let down: boolean | undefined; const land = (yes: boolean) => { if (down === yes) return; down = yes; el.classList.toggle('landed', yes); };
  const back = () => { if (film && !layers.length && !el.contains(film)) el.prepend(film); };
  return { el, slug, land, play, film, back, end: () => { play(false); off.forEach((f) => f()); } };
};
