// The showroom: a black room with a pool of light on each project, and its name in outline, wrapped round the inside of a big cylinder.
// It is all drawn in one go on the graphics card.
import type { Project } from './projects';
const vertex = `#version 300 es
in vec2 p; uniform vec2 uWin; uniform vec4 uCurve; uniform vec4 uRow; uniform bool uFlat; uniform float uPush; out vec2 vUv; // uCurve: distance to the eye, radius, letter size, half the angle in view. uRow: height, tilt, how far round, degrees per name
void main() {
  if (uFlat) { vUv = p; gl_Position = vec4(p * 2. - 1., 0., 1.); return; }
  float a = (p.x * 2. - 1.) * uCurve.w, t = radians(a), P = uCurve.x, R = uCurve.y; vec3 at = vec3(sin(t) * R, (uRow.x + a / 66. * uRow.y - .5) * uWin.y + p.y * uCurve.z * 1.3, P * .36 - cos(t) * R);
  float w = (P - at.z) / P; vUv = vec2((a + uRow.z) / uRow.w, p.y); gl_Position = vec4(at.x / uWin.x * 2. * uPush, -at.y / uWin.y * 2. * uPush, 0., w);
}`;
const fragment = `#version 300 es
precision highp float; in vec2 vUv; uniform vec2 uWin; uniform float uDpr, uLight, uAt, uFloor; uniform vec3 uInk; uniform bool uFlat; uniform sampler2D uName; out vec4 o;
float grain(vec2 v) { return fract(52.9829189 * fract(dot(v, vec2(.06711056, .00583715)))) - .5; } // hides the steps in a dark fade
void main() {
  if (!uFlat) { float a = texture(uName, vUv).r * uLight * (1. - .85 * smoothstep(uFloor - .1, uFloor + .02, 1. - gl_FragCoord.y / uDpr / uWin.y)); o = vec4(uInk * a, a); return; }
  vec2 at = vec2(gl_FragCoord.x / uDpr - uAt, uWin.y - gl_FragCoord.y / uDpr); float side = max(uWin.x, uWin.y * 1.1);
  vec2 wall = (at - vec2(0., uWin.y * .46)) / vec2(side * .52, uWin.y * .62); float glow = exp(-dot(wall, wall) * 2.4) * .2;
  vec2 pool = (at - vec2(0., uWin.y * (uFloor + .1))) / vec2(side * .5, uWin.y * .13); glow = at.y / uWin.y > uFloor ? glow * .35 + exp(-dot(pool, pool) * 1.6) * .3 : glow; // the floor catches the light in front of the card
  o = vec4(uInk * glow * uLight + grain(gl_FragCoord.xy) / 255., 0.);
}`;
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
/** One project's share of the room: how lit it is, where its light falls, and how far round its name has turned */
export interface Drawn { name: number; light: number; at: number; spin: number }
export class Ribbon {
  readonly gl: WebGL2RenderingContext; private prog: WebGLProgram; private quad: WebGLBuffer; private strip: WebGLBuffer; private at: Record<string, WebGLUniformLocation | null>; private names: { tex: WebGLTexture; ems: number; slot: number }[] = []; private w = 1; private h = 1; private dpr = 1; private persp = 1; private size = 1; private rows: number[] = []; private reach = 66; private floor = 0.8;
  constructor(readonly canvas: HTMLCanvasElement, private list: Project[], private room: string) {
    const gl = (this.gl = canvas.getContext('webgl2', { antialias: false, alpha: false })!), prog = (this.prog = gl.createProgram()!); for (const [type, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(prog, s); }
    gl.bindAttribLocation(prog, 0, 'p'); gl.linkProgram(prog); gl.useProgram(prog); this.at = Object.fromEntries(['uWin', 'uCurve', 'uRow', 'uFlat', 'uDpr', 'uInk', 'uLight', 'uAt', 'uFloor', 'uPush'].map((n) => [n, gl.getUniformLocation(prog, n)]));
    const strip: number[] = []; for (let i = 0; i <= 96; i++) strip.push(i / 96, 0, i / 96, 1); const keep = (v: number[]) => { const b = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); return b; }; this.quad = keep([0, 0, 0, 1, 1, 0, 1, 1]); this.strip = keep(strip); gl.enableVertexAttribArray(0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  /** Write each name into a picture in its own lettering, with the gap that follows it. Call once the fonts are ready. */
  write() {
    const gl = this.gl, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true })!, em = 360, line = em * 0.017; this.names.forEach((n) => gl.deleteTexture(n.tex)); const far = gl.getExtension('EXT_texture_filter_anisotropic');
    this.names = this.list.map(({ slug, name, type }) => {
      const set = () => { g.font = `${type?.weight ?? 720} ${em}px "${type?.family ?? 'Anybody Variable'}"`; g.fontStretch = type ? (type.wide ? 'semi-expanded' : 'normal') : 'expanded'; g.letterSpacing = `${(type?.tight ?? 0) * em}px`; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; }; set();
      // The l in Chimley is a chimney, as in its own wordmark
      const parts = slug === 'chimley' ? ['Chim', 'ey'] : [name], stack = em * 0.36, wides = parts.map((p) => g.measureText(p).width), wide = Math.ceil(wides.reduce((a, b) => a + b, 0) + (parts.length - 1) * stack + em * 0.5); c.width = wide; c.height = Math.round(em * 1.3); set(); g.strokeStyle = g.fillStyle = '#fff'; const base = em * 0.92; let x = em * 0.25;
      // Only the outside of the line is kept, so letters that overlap in the font don't show their joins
      parts.forEach((p, i) => { g.lineWidth = line * 2; g.strokeText(p, x, base); g.globalCompositeOperation = 'destination-out'; g.fillText(p, x, base); g.globalCompositeOperation = 'source-over'; x += wides[i]; if (i < parts.length - 1) { const l = x + em * 0.055, w = em * 0.25, top = base - em * 0.7; g.lineWidth = line; g.strokeRect(l, top, w, em * 0.7); g.strokeRect(l - em * 0.04, top - em * 0.085, w + em * 0.08, em * 0.085); g.lineWidth = line * 0.6; g.beginPath(); for (let k = 1; k < 7; k++) { const y = top + k * em * 0.1; g.moveTo(l, y); g.lineTo(l + w, y); g.moveTo(l + w * (k % 2 ? 0.34 : 0.66), y); g.lineTo(l + w * (k % 2 ? 0.34 : 0.66), y + em * 0.1); } g.stroke(); x += stack; } });
      const tex = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (far) gl.texParameterf(gl.TEXTURE_2D, far.TEXTURE_MAX_ANISOTROPY_EXT, 8); return { tex, ems: wide / em, slot: 60 };
    }); this.fit();
  }
  measure(w: number, h: number, persp: number, size: number, rows: number[], reach: number, floor: number) {
    Object.assign(this, { w, h, persp, size, rows, reach, floor }); this.dpr = Math.min(devicePixelRatio || 1, 1.5); this.canvas.width = Math.round(w * this.dpr); this.canvas.height = Math.round(h * this.dpr); this.gl.viewport(0, 0, this.canvas.width, this.canvas.height); this.fit();
  }
  /** Whole names only, evenly spaced, so each row joins up behind you */
  private fit() { for (const n of this.names) n.slot = 360 / Math.max(2, Math.round((2 * Math.PI * this.persp) / (n.ems * this.size))); }
  /** push goes from 0 to 1 as you go into a project: the names come past you and fade */
  draw(list: Drawn[], push = 0) {
    const { gl, at } = this; gl.useProgram(this.prog); this.use(this.strip); gl.clearColor(...rgb(this.room), 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(at.uWin, this.w, this.h); gl.uniform1f(at.uDpr, this.dpr); gl.uniform1f(at.uFloor, this.floor); gl.uniform1f(at.uPush, 1 + push * 1.5); gl.uniform4f(at.uCurve, this.persp, this.persp, this.size, this.reach);
    for (const pass of [1, 0]) for (const { name, light, at: x, spin } of list) {
      if (light <= 0) continue; const n = this.names[name]; gl.uniform1i(at.uFlat, pass); gl.uniform3f(at.uInk, ...rgb(this.list[name].colour)); gl.uniform1f(at.uLight, pass ? light : light * (1 - Math.min(1, push * 1.25)) ** 1.5); if (pass) { gl.uniform1f(at.uAt, x); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 194); continue; } if (!n) continue;
      gl.bindTexture(gl.TEXTURE_2D, n.tex); this.rows.forEach((y, r) => { gl.uniform4f(at.uRow, y, r % 2 ? 0.05 : -0.05, (r % 2 ? -spin : spin) + n.slot * (0.5 + r * 0.5), n.slot); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 194); });
    }
  }
  private use(b: WebGLBuffer) { const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }
  /** From here on, flat rectangles: the cards */
  flat() { this.use(this.quad); }
  end() { this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}
