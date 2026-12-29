// The carousel's cards, drawn into the same canvas as the room, from the first swing until one fills the window. The page's own cards lie
// invisibly on top of them for clicking and the keyboard. (Tilting or growing them as part of the page halved the frame rate in Firefox.)
import { onPicture } from './pictures';
import cut from '../data/cards.json';
import { CLIP, inLoop, lines } from './pose';
import { fill, shown, type Face } from './faces';
const vertex = `#version 300 es
in vec2 p; uniform vec2 uWin, uSize, uTurn; uniform vec3 uMid; uniform vec4 uRect; uniform float uP; out vec2 vUv, vAt; // uTurn: round, then tipped. uRect: where this layer lies on the card
void main() {
  vec2 on = uRect.xy + p * uRect.zw; vAt = (on - .5) * uSize; vUv = p; vec3 v = vec3(vAt, 0.); v = vec3(v.x, v.y * cos(uTurn.y), v.y * sin(uTurn.y)); v = vec3(v.x * cos(uTurn.x) + v.z * sin(uTurn.x), v.y, v.z * cos(uTurn.x) - v.x * sin(uTurn.x)) + uMid;
  float w = (uP - v.z) / uP; gl_Position = vec4(v.x / uWin.x * 2., -v.y / uWin.y * 2., 0., w);
}`;
const fragment = `#version 300 es
precision highp float; in vec2 vUv, vAt; uniform vec2 uSize; uniform vec4 uCut; uniform vec3 uInk; uniform float uAlpha, uRound; uniform int uPart; uniform sampler2D uPic; out vec4 o;
void main() {
  vec2 q = abs(vAt) - uSize * .5 + uRound; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uRound, soft = max(fwidth(d), .0001), in_ = clamp(.5 - d / soft, 0., 1.); vec4 c;
  if (uPart == 0) c = texture(uPic, uCut.xy + vUv * uCut.zw) * uAlpha; else if (uPart == 1) c = vec4(uInk, 1.) * clamp((d + 2.) / soft + .5, 0., 1.) * uAlpha; else c = vec4(uInk, 1.);
  o = c * in_;
}`;
const STRAIGHT = navigator.userAgent.includes('Firefox');
type Rect = [number, number, number, number]; const ALL: Rect = [0, 0, 1, 1];
interface Pic { tex: WebGLTexture; w: number; h: number; ready: boolean }
/** base is the card's size at rest, full is the window's, and grown says how far it is from one to the other */
export interface Pose { mid: [number, number, number]; size: [number, number]; turn: [number, number]; tall: boolean; base: [number, number]; full: [number, number]; grown: number }
interface Spot { x: number; y: number; s: number }
const PARTS: Record<string, Record<string, string>> = { rowcoach: { phone: '.handset' }, kidscope: { phone: '.handset' }, chimley: { before: '.rota', after: '.rota', wa: '.wa', fb: '.fb', wb: '.wb' } };
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number], out = (k: number) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 4;
const STILL: Record<string, string> = { studyrightireland: '/site/sheets.webp', rowcoach: '/compare/overhead.webp', 'hardware-inspector': '/site/laptop.webp' }, BACK: Record<string, string> = { chimley: '#1e1a15', kidscope: '#2f7fb3', studyrightireland: '#d9c79d', 'hardware-inspector': '#1d2740', rowcoach: '#101317', rowvision: '#2f6fae' };
/** Where each of Chimley's messages flies in from, as a share of the card, and how long it waits */
const FROM: Record<string, [number, number, number]> = { wa: [-0.46, -0.12, 0], fb: [-0.5, 0, 0.14], wb: [-0.3, 0.5, 0.28] };

export class Cards {
  private prog: WebGLProgram; private at: Record<string, WebGLUniformLocation | null>; private pics = new Map<string, Pic>(); private films = new Map<string, { pic: Pic; fresh: boolean }>(); private copy = document.createElement('canvas').getContext('2d', { alpha: false })!; private pen = document.createElement('canvas').getContext('2d')!; private last = -1; private lastAt = ''; private landed = new Map<string, number>();
  constructor(private gl: WebGL2RenderingContext, private changed: () => void) {
    const prog = (this.prog = gl.createProgram()!); for (const [type, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(prog, s); }
    gl.bindAttribLocation(prog, 0, 'p'); gl.linkProgram(prog); this.at = Object.fromEntries(['uWin', 'uSize', 'uTurn', 'uMid', 'uRect', 'uP', 'uCut', 'uInk', 'uAlpha', 'uRound', 'uPart', 'uPic'].map((n) => [n, gl.getUniformLocation(prog, n)]));
  }
  private blank(): Pic { const gl = this.gl, tex = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, tex); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return { tex, w: 1, h: 1, ready: false }; }
  private put(p: Pic, im: TexImageSource, w: number, h: number, clear = false) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, p.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, clear); if (p.ready && p.w === w && p.h === h) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, im); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); Object.assign(p, { w, h, ready: true }); }
  /** One frame of a video. Firefox is quickest taking it straight from the video, Chrome by way of a small canvas (42 against 54 frames a second). */
  private film(p: Pic, v: HTMLVideoElement) { const w = v.videoWidth, h = v.videoHeight; if (STRAIGHT) return this.put(p, v, w, h); const g = this.copy, c = g.canvas; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } g.drawImage(v, 0, 0, w, h); this.put(p, c, w, h); }
  /** Keeps an eye on a video, so it is copied only when it has a new frame */
  private watch(v: HTMLVideoElement) {
    const f = { pic: this.blank(), fresh: v.readyState >= 2 && v.currentTime > 0 }; onPicture(v, () => { f.fresh = true; this.changed(); }); return f;
  }
  /** A picture from a file, ready a little later */
  still(src: string) {
    let p = this.pics.get(src); if (p) return p; p = this.blank(); this.pics.set(src, p); const im = new Image(); im.src = src; im.decode().then(() => { const gl = this.gl; if (gl.isContextLost()) return; this.put(p, im, im.naturalWidth, im.naturalHeight, true); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); this.changed(); }).catch(() => {}); return p;
  }
  /** Loads every card's pictures ahead of time */
  warm(faces: Face[], pose: Pick<Pose, 'tall' | 'base' | 'full'>) { for (const f of faces) { this.parts(f.slug, pose.tall); if (PARTS[f.slug]) { this.spots(f, pose.base, pose.tall); this.spots(f, pose.full, pose.tall); } } }
  private parts(slug: string, tall: boolean) { if (STILL[slug]) this.still(STILL[slug]); return Object.fromEntries(Object.keys(PARTS[slug] ?? {}).map((n) => [n, this.still(`/site/cards/${slug}-${n}-${tall ? 'tall' : 'wide'}.webp`)])); }
  /** Whether everything on a card can be drawn yet */
  ready(slug: string, tall: boolean) { return Object.values(this.parts(slug, tall)).every((p) => p.ready) && (slug === 'rowvision' ? !!shown.pic : !STILL[slug] || !!this.films.get(slug)?.pic.ready || this.still(STILL[slug]).ready); }
  /** Where the page itself would put each part of a card of this size, asked once by laying it out unseen */
  private spots(face: Face, [w, h]: [number, number], tall: boolean) {
    const key = `${face.slug},${w.toFixed(1)},${h.toFixed(1)}`, kept = this.laid.get(key); if (kept) return kept; const box = document.createElement('div'), el = face.el.cloneNode(true) as HTMLElement; box.className = 'measure'; box.style.width = `${w}px`; box.style.height = `${h}px`; el.classList.add('landed'); el.querySelectorAll('video').forEach((v) => v.remove()); box.append(el); document.body.append(box);
    const found: Record<string, Spot> = {}; for (const [n, q] of Object.entries(PARTS[face.slug])) { const r = el.querySelector(q)!.getBoundingClientRect(), was = cut[`${face.slug}-${n}-${tall ? 'tall' : 'wide'}` as keyof typeof cut]; found[n] = { x: (r.left + r.width / 2) / w, y: (r.top + r.height / 2) / h, s: r.width / was.bw }; } box.remove(); this.laid.set(key, found); return found;
  }
  private laid = new Map<string, Record<string, Spot>>();
  /** True while something in the card still has to finish moving */
  draw(face: Face, colour: string, pose: Pose, win: [number, number], persp: number, playing: boolean, now: number, landed: boolean): boolean {
    const { gl, at } = this, { slug } = face, [w, h] = pose.size; gl.useProgram(this.prog); gl.uniform2f(at.uWin, ...win); gl.uniform1f(at.uP, persp); gl.uniform2f(at.uSize, w, h); gl.uniform2f(at.uTurn, ...pose.turn); gl.uniform3f(at.uMid, ...pose.mid); gl.uniform1f(at.uRound, 18 * (1 - pose.grown)); gl.uniform1i(at.uPic, 0); let busy = false;
    const quad = (rect: Rect = ALL) => { gl.uniform4f(at.uRect, ...rect); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }, flat = (part: number, ink: string, alpha = 1) => { gl.uniform1i(at.uPart, part); gl.uniform1f(at.uAlpha, alpha); gl.uniform3f(at.uInk, ...rgb(ink)); quad(); };
    const lay = (p: Pic | undefined, cut: Rect = ALL, rect: Rect = ALL, alpha = 1) => { if (!p?.ready || alpha <= 0) return; gl.uniform1i(at.uPart, 0); gl.bindTexture(gl.TEXTURE_2D, p.tex); gl.uniform4f(at.uCut, ...cut); gl.uniform1f(at.uAlpha, alpha); quad(rect); };
    /** Fills the card with a picture, cutting off what doesn't fit */
    const cover = (p: Pic | undefined) => { if (!p?.ready) return; const k = Math.max(w / p.w, h / p.h), cw = w / k / p.w, ch = h / k / p.h; lay(p, [(1 - cw) / 2, (1 - ch) / 2, cw, ch]); };
    flat(2, BACK[slug]);
    if (slug === 'rowvision') this.rower(w, h, lay);
    else if (STILL[slug]) {
      const v = face.film; let f = this.films.get(slug); if (v && !f) this.films.set(slug, (f = this.watch(v))); if (v && f?.fresh && v.readyState >= 2 && !v.seeking && (playing || !f.pic.ready)) { this.film(f.pic, v); f.fresh = false; } cover(f?.pic.ready ? f.pic : this.still(STILL[slug]));
    }
    if (PARTS[slug]) {
      // Each part goes from its place on the card to its place on the project's own page
      const p = this.parts(slug, pose.tall), from = this.spots(face, pose.base, pose.tall), to = pose.grown ? this.spots(face, pose.full, pose.tall) : from, k = pose.grown;
      const part = (n: string, alpha = 1, dx = 0, dy = 0) => { const c = cut[`${slug}-${n}-${pose.tall ? 'tall' : 'wide'}` as keyof typeof cut], a = from[n], b = to[n], s = a.s + (b.s - a.s) * k, x = (a.x + (b.x - a.x) * k + dx) * w, y = (a.y + (b.y - a.y) * k + dy) * h; lay(p[n], ALL, [(x + c.x * s) / w, (y + c.y * s) / h, (c.w * s) / w, (c.h * s) / h], alpha); };
      if (p.phone) part('phone');
      else {
        if (!landed) this.landed.delete(slug); else if (!this.landed.has(slug)) this.landed.set(slug, now); const t = landed ? (now - this.landed.get(slug)!) / 1000 : -1, there = Math.min(1, Math.max(0, (t - 0.62) / 0.2)); if (there < 1) part('before'); part('after', there); if (t >= 0) { for (const n of ['wa', 'fb', 'wb']) { const [x, y, wait] = FROM[n], j = 1 - out((t - wait) / 0.7); part(n, Math.min(1, Math.max(0, (t - wait) / 0.12)), x * j, y * j); } if (t < 1.2) busy = true; }
      }
    }
    if (pose.grown < 1) flat(1, colour, 1 - pose.grown); return busy;
  }
  /** The card has been seen landed already, so nothing on it replays */
  settle(slug: string) { this.landed.set(slug, -1e6); }
  private rower(w: number, h: number, lay: (p: Pic | undefined, cut?: Rect, rect?: Rect, alpha?: number) => void) {
    if (!shown.pic) return; const clip = this.pics.get('clip') ?? this.blank(), over = this.pics.get('joints') ?? this.blank(); this.pics.set('clip', clip); this.pics.set('joints', over); const b = inLoop(shown.frame), f = fill(w, h, b), im = shown.pic as HTMLCanvasElement | HTMLImageElement, tall = im instanceof HTMLImageElement ? CLIP.h : CLIP.h + CLIP.strip;
    // The joints are drawn in the clip's own pixels, K times over, so growing the card doesn't mean drawing them again
    const K = Math.min(3, Math.ceil(f.k * Math.min(devicePixelRatio || 1, 2) * 2) / 2), unit = Math.max(0.62, 0.8 / f.k), x = b.hp[0] - 135, y = b.hp[1] - 125, fresh = `${shown.frame},${K},${unit.toFixed(3)},${tall}`;
    if (fresh !== this.lastAt) {
      this.lastAt = fresh; if (this.last !== shown.frame || clip.h !== tall) this.put(clip, im, CLIP.w, tall); this.last = shown.frame; const g = this.pen, c = g.canvas, W = 300 * K, H = 190 * K; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(K, 0, 0, K, -x * K, -y * K); lines(g, b, unit); this.put(over, c, W, H, true);
    }
    lay(clip, [-f.x / f.k / CLIP.w, -f.y / f.k / tall, w / f.k / CLIP.w, h / f.k / tall]); lay(over, ALL, [(f.x + x * f.k) / w, (f.y + y * f.k) / h, (300 * f.k) / w, (190 * f.k) / h]);
  }
}
