// The joints RowVision found on my own pair, and how they are drawn: green lines and white joints, as on rowvision.app.
// The numbers come from scripts/rowvision-clip.py, which cuts the clip and moves the joints with it.
import data from '../data/rowvision-pose.json';
export type P2 = [number, number];
const KEYS = ['an', 'kn', 'hp', 'sh', 'el', 'wr', 'hd'] as const; export type Joint = (typeof KEYS)[number];
export type Body = Record<Joint, P2> & { knee: number; back: number; elbow: number };
export const CLIP = { w: data.w, h: data.h, strip: data.strip, block: data.block, blocks: data.blocks, n: data.loop.n };
export const STROKE = { first: data.stroke.first, n: data.stroke.n };
/** The body at a frame, or part of the way to the next one */
const reader = (set: { n: number; joints: number[]; angles: number[][] }) => (f: number): Body => {
  const a = Math.max(0, Math.min(set.n - 1, Math.floor(f))), b = Math.min(set.n - 1, a + 1), u = Math.max(0, Math.min(1, f - a)), mix = (p: number, q: number) => p + (q - p) * u, v = (i: number, k: number) => set.joints[(i * 7 + (k >> 1)) * 2 + (k & 1)] / 10;
  const out = Object.fromEntries(KEYS.map((key, k) => [key, [mix(v(a, k * 2), v(b, k * 2)), mix(v(a, k * 2 + 1), v(b, k * 2 + 1))]])) as unknown as Body;
  [out.knee, out.back, out.elbow] = [0, 1, 2].map((k) => mix(set.angles[a][k], set.angles[b][k])); return out;
};
export const inLoop = reader(data.loop), inStroke = reader(data.stroke);
/** Moves a body from the clip's pixels to the page's */
export const place = (b: Body, x: number, y: number, k: number): Body => { const o = { ...b }; for (const key of KEYS) o[key] = [x + b[key][0] * k, y + b[key][1] * k]; return o; };

export const GREEN = '#35d07f', INK = '#04140b';
const BONES: [Joint, Joint][] = [['an', 'kn'], ['kn', 'hp'], ['hp', 'sh'], ['sh', 'el'], ['el', 'wr']], clamp = (v: number) => Math.min(1, Math.max(0, v)), soft = (v: number) => { v = clamp(v); return v * v * (3 - 2 * v); };
const trunk = (b: Body) => Math.hypot(b.sh[0] - b.hp[0], b.sh[1] - b.hp[1]);
/** The lines, drawn on from the ankle to the wrist as grow goes from 0 to 1 */
export const lines = (g: CanvasRenderingContext2D, b: Body, unit: number, grow = 1, seen = 1) => {
  if (grow <= 0 || seen <= 0) return; g.save(); g.globalAlpha = seen; g.lineCap = g.lineJoin = 'round'; const n = BONES.length, at = grow * n;
  for (const [colour, wide] of [['rgb(2 10 6 / 0.55)', 5.4], [GREEN, 3]] as const) { g.strokeStyle = colour; g.lineWidth = unit * wide; g.beginPath(); BONES.forEach(([p, q], i) => { const u = soft(at - i); if (!u) return; const a = b[p], c = b[q]; g.moveTo(a[0], a[1]); g.lineTo(a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u); }); g.stroke(); }
  g.fillStyle = '#fff'; (['an', 'kn', 'hp', 'sh', 'el', 'wr'] as const).forEach((j, i) => { const u = soft((at - i) * 4 + 1); if (!u) return; g.beginPath(); g.arc(b[j][0], b[j][1], unit * 3 * u, 0, 7); g.fill(); }); g.restore();
};
/** A box round the rower, with their name for it */
export const youBox = (g: CanvasRenderingContext2D, b: Body, seen: number, size: number) => {
  if (seen <= 0) return; const t = trunk(b), all = KEYS.map((k) => b[k]), x0 = Math.min(...all.map((p) => p[0])) - t * 0.42, x1 = Math.max(...all.map((p) => p[0])) + t * 0.38, y0 = Math.min(...all.map((p) => p[1])) - t * 0.36, y1 = Math.max(...all.map((p) => p[1])) + t * 0.18, grow = (1 - soft(seen)) * t * 0.35;
  g.save(); g.globalAlpha = clamp(seen); g.strokeStyle = GREEN; g.lineWidth = size * 0.13; g.beginPath(); g.roundRect(x0 - grow, y0 - grow, x1 - x0 + grow * 2, y1 - y0 + grow * 2, size * 0.5); g.stroke();
  g.font = `700 ${size}px "DM Sans Variable"`; const w = g.measureText('You').width + size * 1.1; g.fillStyle = GREEN; g.beginPath(); g.roundRect(x0 - grow, y0 - grow - size * 2, w, size * 1.65, size * 0.4); g.fill(); g.fillStyle = INK; g.textBaseline = 'middle'; g.fillText('You', x0 - grow + size * 0.55, y0 - grow - size * 1.13); g.restore();
};
/** One angle: the arc opens, then its number appears beside it */
export const arc = (g: CanvasRenderingContext2D, b: Body, kind: 'knee' | 'back' | 'elbow', seen: number, size: number) => {
  if (seen <= 0) return; const t = trunk(b), up: P2 = [b.hp[0], b.hp[1] - t * 1.2], [c, p, q, r] = kind === 'knee' ? [b.kn, b.hp, b.an, 0.4] as const : kind === 'elbow' ? [b.el, b.sh, b.wr, 0.3] as const : [b.hp, up, b.sh, 0.72] as const;
  const a = Math.atan2(p[1] - c[1], p[0] - c[0]); let d = Math.atan2(q[1] - c[1], q[0] - c[0]) - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const open = d * soft(seen * 1.4), R = t * r;
  g.save(); g.globalAlpha = clamp(seen * 3); g.lineWidth = size * 0.1; g.strokeStyle = '#fff';
  if (kind === 'back') { g.setLineDash([size * 0.28, size * 0.28]); g.beginPath(); g.moveTo(...b.hp); g.lineTo(...up); g.stroke(); g.setLineDash([]); }
  g.fillStyle = 'rgb(53 208 127 / 0.4)'; g.beginPath(); g.moveTo(...c); g.arc(c[0], c[1], R, a, a + open, d < 0); g.closePath(); g.fill(); g.beginPath(); g.arc(c[0], c[1], R, a, a + open, d < 0); g.stroke();
  const said = clamp(seen * 2.5 - 1.5); if (said) { const v = Math.round(Math.abs(b[kind])), label = kind === 'back' ? `${v}° ${b.back >= 0 ? 'forward' : 'back'}` : `${v}°`, m = kind === 'back' ? a - 0.5 : kind === 'knee' ? 0.95 : a + d / 2, far = R + size * (kind === 'back' ? 2.3 : kind === 'knee' ? 3 : 1.9); g.globalAlpha = said; g.font = `800 ${size * 1.15}px "Bricolage Grotesque Variable"`; const w = g.measureText(label).width + size * 0.9, x = c[0] + Math.cos(m) * far + (kind === 'back' ? -w * 0.3 : 0), y = c[1] + Math.sin(m) * far; g.fillStyle = INK; g.beginPath(); g.roundRect(x - w / 2, y - size * 0.85, w, size * 1.7, size * 0.35); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, x, y + size * 0.06); }
  g.restore();
};
