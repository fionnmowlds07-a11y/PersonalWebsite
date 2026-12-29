// An arrangement is a place, size, turn and colour for every block. Scenes build one from real data.
import { MAX, TH, TW } from './glsl';
import { paintIndex, type Paint } from '../data/palette';

export type Vec3 = [number, number, number];
export type Quat = [number, number, number, number];
export const FLAT: Quat = [0, 0, 0, 1];

export class Arrangement {
  readonly data = new Float32Array(TW * TH * 3 * 4);
  used = 0;
  constructor(readonly count: number) {}

  /** Place the next block: middle, size, colour, shade (0 dark to 0.99 light, 0.5 is the colour itself), group, turn. */
  put(x: number, y: number, z: number, sx: number, sy: number, sz: number, paint: Paint, shade = 0.5, group = -1, q: Quat = FLAT) {
    if (this.used >= this.count) return -1;
    return this.set(this.used++, x, y, z, sx, sy, sz, paint, shade, group, q);
  }
  set(i: number, x: number, y: number, z: number, sx: number, sy: number, sz: number, paint: Paint, shade = 0.5, group = -1, q: Quat = FLAT) {
    const d = this.data, a = i * 4, b = (TW * TH + i) * 4, c = (2 * TW * TH + i) * 4;
    d[a] = x; d[a + 1] = y; d[a + 2] = z; d[a + 3] = paintIndex[paint] + Math.min(0.99, Math.max(0, shade));
    d[b] = sx; d[b + 1] = sy; d[b + 2] = sz; d[b + 3] = group;
    d[c] = q[0]; d[c + 1] = q[1]; d[c + 2] = q[2]; d[c + 3] = q[3];
    return i;
  }
  /** Blocks left over wait out of sight under the floor, beneath where they are most likely to be needed. */
  rest(at: (i: number) => Vec3 = () => [0, 0, 0], size = 0.05, paint: Paint = 'shade') {
    for (let i = this.used; i < MAX; i++) { const [x, , z] = at(i); this.set(i, x, -0.4, z, size, size, size, paint); }
    return this;
  }
}

/** A box between two points, for limbs. Its long side is x. `side` is the direction its z side should face. */
export const between = (a: Vec3, b: Vec3, side: Vec3): { mid: Vec3; length: number; q: Quat } => {
  const d: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], length = Math.hypot(...d) || 1e-6;
  const x: Vec3 = [d[0] / length, d[1] / length, d[2] / length];
  let dot = x[0] * side[0] + x[1] * side[1] + x[2] * side[2];
  let z: Vec3 = [side[0] - x[0] * dot, side[1] - x[1] * dot, side[2] - x[2] * dot];
  const n = Math.hypot(...z) || 1; z = [z[0] / n, z[1] / n, z[2] / n];
  const y: Vec3 = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
  return { mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], length, q: basis(x, y, z) };
};
export const basis = (x: Vec3, y: Vec3, z: Vec3): Quat => {
  const t = x[0] + y[1] + z[2];
  if (t > 0) { const s = 0.5 / Math.sqrt(t + 1); return [(y[2] - z[1]) * s, (z[0] - x[2]) * s, (x[1] - y[0]) * s, 0.25 / s]; }
  if (x[0] > y[1] && x[0] > z[2]) { const s = 2 * Math.sqrt(1 + x[0] - y[1] - z[2]); return [0.25 * s, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; }
  if (y[1] > z[2]) { const s = 2 * Math.sqrt(1 + y[1] - x[0] - z[2]); return [(y[0] + x[1]) / s, 0.25 * s, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; }
  const s = 2 * Math.sqrt(1 + z[2] - x[0] - y[1]); return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, 0.25 * s, (x[1] - y[0]) / s];
};
export const yaw = (a: number): Quat => [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
/** The same small random number every time for the same block, so a scene never shimmers between visits. */
export const noise = (i: number, k = 0) => { let x = Math.imul(i * 9 + k + 1, 0x7feb352d); x ^= x >>> 15; x = Math.imul(x, 0x846ca68b); x ^= x >>> 16; return (x >>> 8) / 16777216; };
