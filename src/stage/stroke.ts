// Fionn's own stroke, rebuilt as a clean figure. The angles come from RowVision's pose model on a real clip;
// the limb lengths are fixed (from RowVision's reference body), so nothing wobbles or changes size.
import data from '../data/stage/stroke.json' with { type: 'json' };
import type { Vec3 } from './arrange';

export const stroke = { fps: data.fps, frames: data.frames, rate: data.rate, catches: data.catches, finishes: data.finishes, knee: data.knee.map((v) => v / 10), back: data.back.map((v) => v / 10), elbow: data.elbow.map((v) => v / 10) };
export const PERIOD = (60 * data.fps) / data.rate;

const BODY = { thigh: 0.45, shin: 0.45, trunk: 0.55, upper: 0.3, fore: 0.3, shoulders: 0.4, hips: 0.3, head: 0.22 };
type P2 = [number, number];
/** The figure from the side, in metres. It faces +x, its feet are fixed at x = 0, and it sits just above y = 0. */
export interface Side { ankle: P2; knee: P2; hip: P2; shoulder: P2; elbow: P2; hand: P2; head: P2 }

const bend = (a: P2, b: P2, la: number, lb: number, sign: number): P2 => {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(la + lb - 1e-4, Math.hypot(dx, dy)), u = (la * la - lb * lb + d * d) / (2 * d), h = Math.sqrt(Math.max(0, la * la - u * u)), n = Math.hypot(dx, dy) || 1;
  return [a[0] + (dx / n) * u - (dy / n) * h * sign, a[1] + (dy / n) * u + (dx / n) * h * sign];
};
const build = (i: number): Side => {
  const rad = Math.PI / 180, knee = Math.max(52, Math.min(174, stroke.knee[i])) * rad, reach = Math.sqrt(2 * BODY.thigh ** 2 * (1 - Math.cos(knee)));
  const ankle: P2 = [0, 0.1], seat = 0.2, hip: P2 = [-Math.sqrt(Math.max(0.01, reach * reach - (seat - ankle[1]) ** 2)), seat];
  const lean = Math.max(-34, Math.min(34, stroke.back[i])) * rad, shoulder: P2 = [hip[0] + Math.sin(lean) * BODY.trunk, hip[1] + Math.cos(lean) * BODY.trunk];
  let hx = (data.hand[i * 2] / 1000) * BODY.trunk, hy = (data.hand[i * 2 + 1] / 1000) * BODY.trunk;
  const far = Math.hypot(hx, hy), max = BODY.upper + BODY.fore - 0.015, near = 0.16, k = far > max ? max / far : far < near ? near / far : 1;
  hx *= k; hy *= k;
  const hand: P2 = [shoulder[0] + hx, shoulder[1] + hy], hd = Math.atan2(data.head[i * 2] , data.head[i * 2 + 1]);
  return { ankle, knee: bend(hip, ankle, BODY.thigh, BODY.shin, 1), hip, shoulder, elbow: bend(shoulder, hand, BODY.upper, BODY.fore, -1), hand, head: [shoulder[0] + Math.sin(hd) * BODY.head, shoulder[1] + Math.cos(hd) * BODY.head] };
};
export const sides: Side[] = Array.from({ length: data.frames }, (_, i) => build(i));

export const JOINTS = 17, LIMBS = 12, PARTS = JOINTS + LIMBS;
/** Which joints each limb joins, in the pose model's order: 5 6 shoulders, 7 8 elbows, 9 10 wrists, 11 12 hips, 13 14 knees, 15 16 ankles */
export const limbs: [number, number][] = [[5, 7], [7, 9], [6, 8], [8, 10], [5, 11], [6, 12], [5, 6], [11, 12], [11, 13], [13, 15], [12, 14], [14, 16]];

/** All 17 joints in 3D: x forward, y up, z to the rower's right. `width` 1 is a real body, 0 is flat. */
export const joints = (i: number, width = 1): Vec3[] => {
  const s = sides[i], w = (p: P2, z: number): Vec3 => [p[0], p[1], z * width], sh = BODY.shoulders / 2, hp = BODY.hips / 2, e = 0.075;
  const f = s.head, nose: P2 = [f[0] + 0.1, f[1] - 0.01], eye: P2 = [f[0] + 0.07, f[1] + 0.03];
  return [w(nose, 0), w(eye, -0.03), w(eye, 0.03), w(f, -e), w(f, e), w(s.shoulder, -sh), w(s.shoulder, sh), w(s.elbow, -sh * 1.05), w(s.elbow, sh * 1.05), w(s.hand, -0.12), w(s.hand, 0.12), w(s.hip, -hp), w(s.hip, hp), w(s.knee, -hp * 0.95), w(s.knee, hp * 0.95), w(s.ankle, -hp * 0.75), w(s.ankle, hp * 0.75)];
};

/** 0 at the catch, 1 at the finish, at any moment. Loops cleanly by whole strokes outside the clip. */
const LOOP: [number, number] = [stroke.catches[0], stroke.catches[stroke.catches.length - 1]];
export const wrapFrame = (f: number) => { const [a, b] = LOOP, n = b - a; return f >= 0 && f <= data.frames - 1 ? f : a + ((((f - a) % n) + n) % n); };
const lo = Math.min(...stroke.knee), hi = Math.max(...stroke.knee);
export const drive = (f: number) => { const w = wrapFrame(f), i = Math.min(data.frames - 2, Math.floor(w)), u = w - i; return (stroke.knee[i] * (1 - u) + stroke.knee[i + 1] * u - lo) / (hi - lo); };

export const phase = (f: number) => {
  const i = Math.round(wrapFrame(f)), c = [...stroke.catches].reverse().find((x) => x <= i + 2) ?? -1, fin = stroke.finishes.find((x) => x >= Math.max(0, c)) ?? 0;
  if (stroke.catches.some((x) => Math.abs(x - i) <= 2)) return 'Catch';
  if (stroke.finishes.some((x) => Math.abs(x - i) <= 2)) return 'Finish';
  return c >= 0 && i < fin ? 'Drive' : 'Recovery';
};
