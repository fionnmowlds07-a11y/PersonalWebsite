// StudyRight: one sheet for every question in a subject's eight biggest topics. They drift, then sort themselves into a stack per topic.
import * as THREE from 'three';
import { View, dice, ease, mix, LOOP } from './view';
import subjects from '../data/sheets.json';
export { subjects };
export const PAPER = '#d9c79d';
const BLACK = new THREE.Color().setRGB(7 / 255, 8 / 255, 8 / 255, THREE.LinearSRGBColorSpace);
const THICK = 0.026, LONG = 1.414;
const vertex = `
attribute vec3 aFrom, aTilt, aTo; attribute vec4 aInfo; // aInfo: picture, delay, turn once stacked, own number
uniform float uSort, uTime, uLift, uPick; uniform vec3 uHold, uHoldTilt; varying vec2 vUv; varying vec3 vN; varying float vTop, vOwn, vDeep, vCell;
mat3 rx(float a) { float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }
mat3 ry(float a) { float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
mat3 rz(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0., -s, c, 0., 0., 0., 1.); }
void main() {
  float k = clamp(uSort * 1.7 - aInfo.y * 0.7, 0., 1.); k = 1. - pow(1. - k, 3.); k = k * k * (3. - 2. * k);
  float w = 6.28318 / ${LOOP.toFixed(1)}, own = aInfo.w * 6.28318, loose = 1. - k;
  vec3 tilt = aTilt + vec3(sin(uTime * w + own) * .16, sin(uTime * w + own * 3.) * .22, sin(uTime * w + own * 5.) * .07);
  vec3 a = mix(tilt, vec3(-1.5708, 0., aInfo.z), k), p = position;
  vec3 at = mix(aFrom + vec3(sin(uTime * w + own * 2.) * .14, sin(uTime * w + own * 4.) * .2, 0.), aTo, k); at.y += sin(k * 3.14159) * (.5 + aInfo.w * .7);
  float up = float(gl_InstanceID) == uPick ? uLift : 0.;
  at = mix(at, uHold, up); at.y += sin(up * 3.14159) * .5; a = mix(a, uHoldTilt, up);
  float bend = (loose * (.1 + .09 * sin(uTime * w * 2. + own)) + sin(up * 3.14159) * .15); p.z += bend * (p.y * p.y - .25) * (aInfo.w > .5 ? 1. : -1.);
  mat3 m = ry(a.y) * rx(a.x) * rz(a.z); vec4 v = modelViewMatrix * vec4(at + m * p, 1.);
  vN = m * normal; vTop = step(.9, normal.z); vUv = uv; vOwn = aInfo.w; vDeep = -v.z; vCell = aInfo.x; gl_Position = projectionMatrix * v;
}`;
const fragment = `
uniform sampler2D uSheets; uniform vec3 uBack; uniform vec2 uFog; varying vec2 vUv; varying vec3 vN; varying float vTop, vOwn, vDeep, vCell;
void main() {
  vec3 paper = vec3(.992, .984, .965); vec2 cell = vec2(mod(vCell, 4.), floor(vCell / 4.));
  vec2 at = vec2((cell.x + clamp(vUv.x, .004, .996)) / 4., 1. - (cell.y + 1. - clamp(vUv.y, .004, .996)) / 4.);
  vec3 c = vTop > .5 ? texture2D(uSheets, at).rgb : paper * (.86 + .12 * fract(vOwn * 7.3)); vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  float d = dot(n, normalize(vec3(-.3, .62, .75))), light = .84 + .17 * max(0., d) - .07 * max(0., -d); c *= mix(vec3(1.0, .97, .9), vec3(1.), smoothstep(.8, 1., light)) * light;
  c = mix(c, uBack, smoothstep(uFog.x, uFog.y, vDeep) * .92); gl_FragColor = vec4(c, 1.);
}`;
const shade = `varying vec2 vUv; uniform float uDark; void main() { vec2 q = abs(vUv - .5) * 2.; vec2 d = max(q - vec2(.5, .6), 0.) / vec2(.5, .4); float a = 1. - smoothstep(0., 1., length(d)); gl_FragColor = vec4(.23, .17, .08, a * a * uDark); }`;

export class Sheets {
  readonly view: View; subject = -1; sort = 0; private mesh?: THREE.InstancedMesh; private pads: THREE.Mesh[] = []; private pics: (Promise<THREE.Texture> | undefined)[] = []; private tops: number[] = [];
  private u = { uSheets: { value: null as THREE.Texture | null }, uSort: { value: 0 }, uTime: { value: 0 }, uLift: { value: 0 }, uPick: { value: -1 }, uHold: { value: new THREE.Vector3() }, uHoldTilt: { value: new THREE.Vector3() }, uBack: { value: new THREE.Color(PAPER) }, uFog: { value: new THREE.Vector2(9, 21) } };
  constructor(canvas: HTMLCanvasElement) { this.view = new View(canvas, 42, PAPER); THREE.ColorManagement.enabled = false; this.view.renderer.outputColorSpace = THREE.LinearSRGBColorSpace; this.view.scene.background = null; this.view.renderer.setClearColor(new THREE.Color(PAPER)); this.u.uBack.value = new THREE.Color(PAPER); }
  private pic(i: number) { return (this.pics[i] ??= new THREE.TextureLoader().loadAsync(subjects[i].file).then((t) => { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; this.view.renderer.initTexture(t); return t; })); }
  /** Where a stack stands: four across and two deep */
  place(topic: number) { return new THREE.Vector3(((topic % 4) - 1.5) * 1.62, 0, (Math.floor(topic / 4) - 0.5) * 3.3); }
  async show(i: number) {
    const pic = await this.pic(i); this.subject = i; this.u.uSheets.value = pic; this.u.uPick.value = -1; this.u.uLift.value = 0; const { topics } = subjects[i], n = topics.reduce((s, t) => s + t.count, 0), roll = dice(11 + i * 97);
    this.mesh?.geometry.dispose(); (this.mesh?.material as THREE.Material)?.dispose(); if (this.mesh) this.view.scene.remove(this.mesh);
    const box = new THREE.BoxGeometry(1, LONG, THICK * 0.9, 1, 8, 1), from = new Float32Array(n * 3), tilt = new Float32Array(n * 3), to = new Float32Array(n * 3), info = new Float32Array(n * 4); this.tops = [];
    const tallest = Math.max(...topics.map((t) => t.count)), thick = Math.min(THICK, 1.75 / tallest); let k = 0;
    topics.forEach((t, a) => { const spot = this.place(a); for (let j = 0; j < t.count; j++, k++) {
      to.set([spot.x + (roll() - 0.5) * 0.045, (j + 0.5) * thick, spot.z + (roll() - 0.5) * 0.045], k * 3); info.set([a * 2 + (j % 2), 0.25 * roll() + 0.75 * (j / t.count), (roll() - 0.5) * 0.07, roll()], k * 4);
      const far = 0.25 + 0.75 * roll() ** 0.7, z = 3.2 - far * 17, wide = (8.6 - z) * 0.72; from.set([(roll() - 0.5) * 2 * wide, 1.2 + (roll() - 0.5) * wide * 1.3, z], k * 3); tilt.set([(roll() - 0.5) * 1.1, (roll() - 0.5) * 1.5, (roll() - 0.5) * 1.1], k * 3);
    } this.tops.push(k - 1); });
    // The top sheet of each stack starts near the front, where its question can be read
    const near = [[-3.0, 2.5, 2.2], [2.75, 2.35, 2.5], [-0.25, 0.15, 3.1], [-3.5, -0.5, 1.4], [3.3, -0.35, 1.7], [0.55, 3.2, 0.6], [-1.75, 1.35, 0.2], [1.75, 0.95, 0.4]];
    this.tops.forEach((id, a) => { from.set(near[a], id * 3); tilt.set([(roll() - 0.5) * 0.5, (roll() - 0.5) * 0.7, (roll() - 0.5) * 0.6], id * 3); });
    for (const [name, data, size] of [['aFrom', from, 3], ['aTilt', tilt, 3], ['aTo', to, 3], ['aInfo', info, 4]] as const) box.setAttribute(name, new THREE.InstancedBufferAttribute(data, size));
    this.mesh = new THREE.InstancedMesh(box, new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms: this.u }), n); this.mesh.frustumCulled = false; this.view.scene.add(this.mesh); this.heights = topics.map((t) => t.count * thick);
    this.pads.forEach((p) => { this.view.scene.remove(p); p.geometry.dispose(); }); this.pads = topics.map((_, a) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.5), this.dark); m.rotation.x = -Math.PI / 2; m.position.copy(this.place(a)).add(new THREE.Vector3(0.12, -0.002, 0.1)); m.renderOrder = -1; this.view.scene.add(m); return m; });
  }
  /** 0 the straw room of its card, 1 the black showroom */
  room(k: number) { const c = this.u.uBack.value.set(PAPER).lerp(BLACK, k); this.view.renderer.setClearColor(c); this.pads.forEach((p) => { p.visible = k < 0.98; }); }
  heights: number[] = []; private dark = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uDark: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: shade });
  pick(topic: number) { this.u.uPick.value = topic < 0 ? -1 : this.tops[topic]; }
  /** time in seconds; sort 0 drifting, 1 stacked; look 0 straight on, 1 from above; lift brings the picked sheet up to read */
  draw(time: number, sort: number, look: number, lift = 0) {
    const c = this.view.camera, e = ease(look); c.position.set(0, mix(1.2, 6.9, e), mix(8.6, 7.6, e)); c.lookAt(0, mix(1.2, 0.45, e), mix(0, 0.15, e)); c.updateMatrixWorld();
    this.u.uTime.value = time % LOOP; this.u.uSort.value = sort; this.dark.uniforms.uDark.value = 0.5 * ease((sort - 0.35) / 0.6); this.u.uLift.value = ease(lift);
    if (lift > 0) { const f = new THREE.Vector3(); c.getWorldDirection(f); this.u.uHold.value.copy(c.position).addScaledVector(f, 2.7 / Math.max(0.6, Math.min(1, this.view.w / this.view.h))); this.u.uHoldTilt.value.set(Math.asin(f.y), 0, 0); }
    this.view.draw();
  }
  end() { this.pics.forEach((p) => p?.then((t) => t.dispose())); this.view.end(); }
}
