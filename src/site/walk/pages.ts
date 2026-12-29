// A pile of printed pages, drawn in WebGL: Firefox slows down when several large pictures lie over each other in the page itself.
import * as THREE from 'three';
import { View } from '../view';
export class Pile {
  private view: View; private lens = new THREE.OrthographicCamera(0, 1, 0, -1, -100, 100); private cards: THREE.Group[] = []; private tex: THREE.Texture[] = []; private w = 1; private h = 1; private tall = 1; private faces: THREE.MeshBasicMaterial[] = []; private asked = false; private over = false;
  /** The first file lies at the bottom */
  constructor(readonly canvas: HTMLCanvasElement, private files: string[], shape: number) {
    this.view = new View(canvas, 40); this.view.renderer.outputColorSpace = THREE.LinearSRGBColorSpace; const face = new THREE.PlaneGeometry(shape, 1), rim = new THREE.PlaneGeometry(shape + 0.0035, 1.0035);
    files.forEach((_, i) => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false, transparent: true }), back = new THREE.Mesh(rim, new THREE.MeshBasicMaterial({ color: new THREE.Color(0x8f / 255, 0xa0 / 255, 0x96 / 255), depthTest: false, transparent: true })), page = new THREE.Mesh(face, m); back.renderOrder = i * 2; page.renderOrder = i * 2 + 1; g.add(back, page); this.cards.push(g); this.view.scene.add(g); this.faces.push(m); });
  }
  /** Fetches the pages, shortly before they're needed. One at a time, each unpacked off to the side, so nothing on screen waits for them. */
  async load() {
    if (this.asked) return; this.asked = true;
    for (let i = this.files.length - 1; i >= 0; i--) {
      const pic = await fetch(this.files[i]).then((r) => r.blob()).then((b) => createImageBitmap(b, { imageOrientation: 'flipY' })).catch(() => undefined); if (this.over) { pic?.close(); return; } if (!pic) continue;
      const t = new THREE.Texture(pic); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; t.needsUpdate = true; this.view.renderer.initTexture(t); this.tex.push(t); const m = this.faces[i]; m.map = t; m.needsUpdate = true; this.draw(); await new Promise((r) => setTimeout(r, 60));
    }
  }
  size(w: number, h: number, tall: number, dpr: number) { this.w = w; this.h = h; this.tall = tall; const r = this.view.renderer; r.setPixelRatio(dpr); r.setSize(w, h, false); const c = this.lens; c.left = -w / 2; c.right = w / 2; c.top = h / 2; c.bottom = -h / 2; c.updateProjectionMatrix(); this.draw(); }
  /** x and y in page heights from the middle of the canvas, y down */
  set(i: number, seen: boolean, x: number, y: number, k: number) { const c = this.cards[i]; c.visible = seen && Math.abs(y) * this.tall < this.h / 2 + this.tall / 2; c.position.set(x * this.tall, -y * this.tall, 0); c.scale.setScalar(this.tall * k); }
  draw() { this.view.renderer.render(this.view.scene, this.lens); }
  end() { this.over = true; this.tex.forEach((t) => t.dispose()); this.view.end(); }
}
