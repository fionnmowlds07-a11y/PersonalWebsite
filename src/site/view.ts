// What the 3D scenes share. Pictures are composed for a 16:10 card and then fill any window the way object-fit: cover does,
// so a card growing to fill the screen lands on exactly the same view.
import * as THREE from 'three';
export const LOOP = 8; // seconds: every scene drifts in a loop this long, so its card recording joins up
export class View {
  readonly renderer: THREE.WebGLRenderer; readonly scene = new THREE.Scene(); readonly camera = new THREE.PerspectiveCamera(); w = 1; h = 1;
  constructor(readonly canvas: HTMLCanvasElement, readonly angle: number, back?: string) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: !back, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: canvas.dataset.record === '' });
    if (back) { this.renderer.setClearColor(back); this.scene.background = new THREE.Color(back); } else this.renderer.setClearColor(0, 0);
  }
  /** shift moves the picture right and down by a share of the window, to leave room for words */
  size(w: number, h: number, dpr: number, shiftX = 0, shiftY = 0, zoom = 1) {
    if (w !== this.w || h !== this.h || dpr !== this.renderer.getPixelRatio()) { this.w = w; this.h = h; this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false); }
    const a = w / h, c = this.camera; c.fov = 2 * Math.atan(Math.tan((this.angle * Math.PI) / 360) * Math.min(1, 1.6 / a) / zoom) * (180 / Math.PI); c.aspect = a; c.setViewOffset(w, h, -shiftX * w, -shiftY * h, w, h); c.updateProjectionMatrix();
  }
  draw() { this.renderer.render(this.scene, this.camera); }
  /** Where a point in the scene is on the page */
  spot(v: THREE.Vector3): [number, number] { const p = v.clone().project(this.camera); return [((p.x + 1) / 2) * this.w, ((1 - p.y) / 2) * this.h]; }
  end() { this.scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); for (const x of m.material ? [m.material].flat() : []) x.dispose(); }); this.renderer.dispose(); this.renderer.forceContextLoss(); }
}
/** The same random numbers every time, so the page matches the recording */
export const dice = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const ease = (k: number) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
/** How far x is from a to b, as 0 to 1 */
export const span = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
