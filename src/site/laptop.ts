// Hardware Inspector: a plain laptop that lifts apart in layers.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { View, ease, mix, LOOP } from './view';
export const BACK = '#1d2740';
/** How much of the report fits on the screen at once */
const PART = 771 / 1766;
/** Places on the laptop, by layer */
export const PARTS = { chip: ['board', -0.42, 0.13, -0.66], memory: ['board', 0.05, 0.13, -0.66], storage: ['board', 1.35, 0.1, -0.95], usb: ['board', 2.1, 0.12, -0.35], radio: ['board', 1.75, 0.1, -0.2] } as const;
export interface Pose { time: number; apart: number; turn: number; /** the keyboard, lid and case taken away, so only the board is left */ off: number; /** 0 the room it has on its card, 1 the black showroom */ room: number; /** 0 looking at all of it, 1 down at the processor */ chip: number; /** 0 looking at all of it, 1 straight at its screen */ screen: number; /** how far down the report, 0 to 1 */ read: number; shift: [number, number]; zoom: number }
export class Laptop {
  readonly view: View; private layers: Record<string, THREE.Group> = {}; private all = new THREE.Group(); private lid = new THREE.Group(); private page!: THREE.Texture; private lit = new THREE.Color(BACK); private dark = new THREE.Color('#070808');
  constructor(canvas: HTMLCanvasElement) {
    const v = (this.view = new View(canvas, 30, BACK)), s = v.scene; v.renderer.toneMapping = THREE.ACESFilmicToneMapping; v.renderer.toneMappingExposure = 1.05;
    const pm = new THREE.PMREMGenerator(v.renderer); s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.55; pm.dispose();
    const key = new THREE.DirectionalLight('#fff4e2', 2.4); key.position.set(-5, 9, 6); s.add(key); const rim = new THREE.DirectionalLight('#ffffff', 1.6); rim.position.set(6, 3, -7); s.add(rim);
    const metal = new THREE.MeshStandardMaterial({ color: '#9aa3ab', metalness: 0.85, roughness: 0.38 }), dark = new THREE.MeshStandardMaterial({ color: '#17191c', metalness: 0.2, roughness: 0.6 }), board = new THREE.MeshStandardMaterial({ color: '#12573f', metalness: 0.25, roughness: 0.55 }), chip = new THREE.MeshStandardMaterial({ color: '#0d0f11', metalness: 0.4, roughness: 0.32 }), gold = new THREE.MeshStandardMaterial({ color: '#d8ab53', metalness: 0.95, roughness: 0.3 }), silver = new THREE.MeshStandardMaterial({ color: '#c9cfd4', metalness: 0.9, roughness: 0.25 }), cell = new THREE.MeshStandardMaterial({ color: '#2b3036', metalness: 0.1, roughness: 0.7 }), mint = new THREE.MeshStandardMaterial({ color: '#7fe0b0', emissive: '#2f9c6c', emissiveIntensity: 0.5, roughness: 0.4 });
    const box = (g: THREE.Group, w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material, r = 0.03) => { const b = new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, h / 2.01)) : new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
    for (const n of ['base', 'board', 'deck']) { this.layers[n] = new THREE.Group(); this.all.add(this.layers[n]); } const { base, board: pcb, deck } = this.layers;
    // Bottom case with the battery in it
    box(base, 4.6, 0.12, 3.1, 0, 0, 0, metal, 0.06); box(base, 4.36, 0.02, 2.86, 0, 0.065, 0, dark, 0); for (const x of [-1.36, 0, 1.36]) box(base, 1.28, 0.08, 1.12, x, 0.1, 0.78, cell, 0.05);
    // Main board: processor and memory in one package, storage, wireless, ports and a fan
    const shape = new THREE.Shape(); shape.moveTo(-2.12, -0.35); shape.lineTo(-2.12, 1.32); shape.lineTo(2.12, 1.32); shape.lineTo(2.12, -0.35); shape.lineTo(1.2, -0.35); shape.lineTo(1.0, -0.1); shape.lineTo(-1.0, -0.1); shape.lineTo(-1.2, -0.35); shape.closePath();
    const plate = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.035, bevelEnabled: false }), board); plate.rotation.x = -Math.PI / 2; pcb.add(plate);
    box(pcb, 0.98, 0.05, 0.74, -0.25, 0.06, -0.66, silver, 0.02); box(pcb, 0.44, 0.04, 0.4, -0.42, 0.1, -0.66, chip, 0.01); for (const z of [-0.83, -0.5]) box(pcb, 0.24, 0.045, 0.27, 0.05, 0.1, z, chip, 0.01);
    box(pcb, 1.0, 0.04, 0.34, 1.35, 0.075, -0.95, chip, 0.01); box(pcb, 0.07, 0.03, 0.34, 0.87, 0.07, -0.95, gold, 0); box(pcb, 0.4, 0.04, 0.32, 1.75, 0.07, -0.2, silver, 0.01); for (const z of [-0.95, -0.55, -0.1]) { box(pcb, 0.24, 0.11, 0.24, -2.04, 0.08, z, silver, 0.02); } for (const z of [-0.6, -0.1]) box(pcb, 0.24, 0.11, 0.26, 2.05, 0.08, z, silver, 0.02);
    const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.09, 40), dark); fan.position.set(-1.38, 0.08, -0.72); pcb.add(fan); const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 24), silver); hub.position.set(-1.38, 0.09, -0.72); pcb.add(hub); const blades = new THREE.InstancedMesh(new THREE.BoxGeometry(0.25, 0.02, 0.035), silver, 18), m = new THREE.Matrix4(); for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; m.makeRotationY(-a).setPosition(-1.38 + Math.cos(a) * 0.25, 0.13, -0.72 + Math.sin(a) * 0.25); blades.setMatrixAt(i, m); } pcb.add(blades);
    const bits = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.03, 0.035), gold, 70); for (let i = 0; i < 70; i++) { m.makeRotationY(i % 3 ? 0 : Math.PI / 2).setPosition(-0.85 + ((i * 0.618) % 1) * 2.7, 0.05, i % 2 ? -1.2 + ((i * 0.37) % 1) * 0.12 : -0.2 + ((i * 0.53) % 1) * 0.12); bits.setMatrixAt(i, m); } pcb.add(bits);
    // Keyboard deck
    box(deck, 4.6, 0.07, 3.1, 0, 0, 0, metal, 0.034); const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(0.245, 0.045, 0.235, 2, 0.02), dark, 14 * 5); for (let i = 0; i < 70; i++) { m.makeTranslation(-1.87 + (i % 14) * 0.2877, 0.05, -1.12 + Math.floor(i / 14) * 0.275); keys.setMatrixAt(i, m); } deck.add(keys); box(deck, 1.5, 0.012, 0.86, 0, 0.037, 0.92, new THREE.MeshStandardMaterial({ color: '#868f97', metalness: 0.7, roughness: 0.3 }), 0.005); box(deck, 0.24, 0.05, 0.1, 1.87, 0.05, -1.36, mint, 0.02);
    // The lid shows the tool's own report
    this.lid.position.set(0, 0.03, -1.52); deck.add(this.lid); box(this.lid, 4.6, 3.0, 0.07, 0, 1.52, 0, metal, 0.034); box(this.lid, 4.44, 2.84, 0.01, 0, 1.52, 0.037, dark, 0);
    const t = (this.page = new THREE.TextureLoader().load('/site/walk/hw-report.webp')); t.repeat.y = PART; t.offset.y = 1 - PART; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const pic = new THREE.Mesh(new THREE.PlaneGeometry(4.28, 2.675), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); pic.position.set(0, 1.53, 0.044); this.lid.add(pic); s.add(this.all);
  }
  private eye = new THREE.Vector3(); private to = new THREE.Vector3(); private a = new THREE.Vector3(); private b = new THREE.Vector3();
  where(name: keyof typeof PARTS) { const [layer, x, y, z] = PARTS[name]; return this.view.spot(this.layers[layer].localToWorld(this.a.set(x, y, z))); }
  show(p: Pose, w: number, h: number, dpr: number) {
    const o = (Math.PI * 2 * p.time) / LOOP, a = ease(p.apart), { base, board, deck } = this.layers, { eye, to } = this, c = this.view.camera, calm = 1 - p.screen; base.position.y = -a * 1.15 + Math.sin(o) * 0.03 * calm - p.off * 6; base.visible = p.off < 0.98; board.position.y = 0.09 - a * 0.1 + Math.sin(o + 1.2) * 0.04 * a; deck.position.y = 0.24 + a * 1.25 + Math.sin(o + 2.4) * 0.03 * calm + p.off * 7; deck.visible = p.off < 0.98; this.lid.rotation.x = -0.3;
    this.all.rotation.y = p.turn + Math.sin(o) * 0.09 * calm * (1 - p.chip); this.all.position.y = mix(-0.8, -0.45, a); this.all.updateMatrixWorld(true); eye.set(0, mix(3.4, 6.4, a), mix(11.4, 13.6, a)); to.set(0, mix(0.4, 1.0, a), 0);
    if (p.chip > 0) { board.localToWorld(this.a.set(-0.2, 0.1, -0.66)); to.lerp(this.a, p.chip); this.b.copy(this.a).add(this.a.set(0.5, 3.1, 1.9)); eye.lerp(this.b, p.chip); }
    if (p.screen > 0) { this.lid.localToWorld(this.a.set(0, 1.5, 0)); to.lerp(this.a, p.screen); this.lid.localToWorld(this.b.set(0, 1.5, 7.4)); eye.lerp(this.b, p.screen); }
    this.page.offset.y = (1 - PART) * (1 - p.read); (this.view.scene.background as THREE.Color).copy(this.lit).lerp(this.dark, p.room); this.view.size(w, h, dpr, p.shift[0], p.shift[1], p.zoom); c.position.copy(eye); c.lookAt(to); this.view.draw();
  }
  /** apart 0 closed up, 1 fully lifted */
  draw(time: number, apart: number, turn = -0.55) {
    const w = (Math.PI * 2 * time) / LOOP, a = ease(apart), { base, board, deck } = this.layers; base.position.y = -a * 1.15 + Math.sin(w) * 0.03; board.position.y = 0.09 - a * 0.1 + Math.sin(w + 1.2) * 0.04 * a; deck.position.y = 0.24 + a * 1.25 + Math.sin(w + 2.4) * 0.03; this.lid.rotation.x = -0.3 - 0.0 * a;
    this.all.rotation.y = turn + Math.sin(w) * 0.09; this.all.position.y = mix(-0.8, -0.45, a); const c = this.view.camera; c.position.set(0, mix(3.4, 6.4, a), mix(11.4, 13.6, a)); c.lookAt(0, mix(0.4, 1.0, a), 0); this.view.draw();
  }
  end() { this.view.end(); }
}
