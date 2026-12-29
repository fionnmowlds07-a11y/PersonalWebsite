// Mockups only. The crew rowing up the river, with the name lying flat on the water behind the boat.
// Two films play together: one stroke of the crew and their wake (2.8 s, 60 pictures a second), and the banks going past (8.4 s, 30 a second).
import w500 from './letters-500.json';
import w600 from './letters-600.json';
import w700 from './letters-700.json';
import w800 from '../data/stage/letters.json';

/* ── The name, from the outlines in the font file, at any width of the letters ── */
type Glyph = { adv: number[]; contours: number[][] };
const query = new URLSearchParams(location.search), num = (k: string, d: number) => Number(query.get(k) ?? d);
const glyphs = (({ 500: w500, 600: w600, 700: w700, 800: w800 }) as unknown as Record<string, { glyphs: Record<string, Glyph> }>)[query.get('wt') ?? '600'].glyphs;
const wordWidth = (text: string, wide: number, track = 0) => [...text].reduce((s, c) => s + glyphs[c].adv[0] + (glyphs[c].adv[1] - glyphs[c].adv[0]) * wide + track, 0) - track;
/** x and y are the left end of the baseline; cap is the height of a capital. */
const word = (g: CanvasRenderingContext2D, text: string, x: number, y: number, cap: number, wide: number, track = 0) => {
  g.beginPath(); for (const c of text) { const k = glyphs[c]; for (const p of k.contours) { for (let i = 0; i < p.length; i += 4) { const px = x + ((p[i] * (1 - wide) + p[i + 2] * wide) / 1000) * cap, py = y - ((p[i + 1] * (1 - wide) + p[i + 3] * wide) / 1000) * cap; if (i) g.lineTo(px, py); else g.moveTo(px, py); } g.closePath(); } x += (k.adv[0] + (k.adv[1] - k.adv[0]) * wide + track) * cap; }
  g.fill('evenodd');
};

/* ── The films: decoded frame by frame, so the last frame runs straight into the first ── */
type Shot = VideoFrame | HTMLVideoElement;
/** Times are counted in that film's own frames, and keep counting up as it goes round. */
interface Film { length: number; ready: () => boolean; last: () => number; to: (t: number) => boolean; now: () => Shot | null; next: () => Shot | null; at: () => number }
const decoded = async (url: string, height: number, codec: string): Promise<Film> => {
  const buf = await (await fetch(url)).arrayBuffer(), view = new DataView(buf), n = view.getUint32(0, true), bits: Uint8Array[] = [];
  for (let i = 0, at = 4 + n * 4; i < n; i++) { const size = view.getUint32(4 + i * 4, true); bits.push(new Uint8Array(buf, at, size)); at += size; }
  const queue: VideoFrame[] = []; let fed = 0, out = 0, now: VideoFrame | null = null;
  const decoder = new VideoDecoder({ output: (f) => { out++; queue.push(f); }, error: (e) => console.error('film', e) });
  const config = { codec, codedWidth: 1920, codedHeight: height, optimizeForLatency: true }; if (!(await VideoDecoder.isConfigSupported(config)).supported) throw new Error('no decoder'); decoder.configure(config);
  const feed = () => { while (fed - out + queue.length < 8) { const i = fed % n; decoder.decode(new EncodedVideoChunk({ type: i ? 'delta' : 'key', timestamp: fed, data: bits[i] })); fed++; } };
  feed();
  return {
    length: n, ready: () => now !== null || queue.length > 2, last: () => (queue.length ? queue[queue.length - 1].timestamp : (now?.timestamp ?? 0)), now: () => now, next: () => queue[0] ?? null, at: () => now?.timestamp ?? 0,
    to: (t) => { let fresh = false; while (queue.length && queue[0].timestamp <= t) { now?.close(); now = queue.shift()!; fresh = true; } feed(); return fresh; },
  };
};
const played = (url: string, length: number): Film => {
  const v = document.createElement('video'); Object.assign(v, { src: url, muted: true, loop: true, playsInline: true }); v.play().catch(() => {}); let fresh = false, seenAt = 0, t = 0; const seen = () => { fresh = true; v.requestVideoFrameCallback(seen); }; v.requestVideoFrameCallback(seen);
  return { length, ready: () => v.readyState > 2, last: () => Infinity, now: () => v, next: () => null, at: () => seenAt, to: (x) => { t = x; const f = fresh; fresh = false; if (f) seenAt = t; return f; } };
};

/* ── Drawing ── */
const vertex = `#version 300 es
in vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;
const fragment = `#version 300 es
precision highp float; out vec4 o;
uniform vec2 uSize, uEye; uniform float uDpr, uTime, uOn, uRise, uName, uBend, uLight; uniform vec4 uPic, uRip[8]; uniform vec3 uGap; uniform sampler2D uStill, uMap, uFilm, uInk, uCalm, uBankA, uBankB;
const vec2 PIC = vec2(1920.0, 1080.0);
float lum(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
float hash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float drift(vec2 p) { return noise(p) * 0.5 + noise(p * 2.1 + 7.3) * 0.3 + noise(p * 4.3 + 1.7) * 0.2; }
// Some graphics drivers pad the last rows of a film with green, so both films stop a few rows short
vec3 film(vec2 q, float l) { return textureLod(uFilm, clamp(vec2(q.x, q.y - 264.0) / vec2(1920.0, 816.0), 0.001, 0.994), l).rgb; }
// The banks. Both run straight past the boat, so it's known where every bit of them will be a moment later or was a moment before:
// each film frame is carried to this instant, which keeps them gliding on every refresh.
const vec3 AHEAD = vec3(973.154, 185.871, 0.978), RIGHT = vec3(6.036021e-4, 5.137e-7, -0.6005919), LEFT = vec3(-6.025936e-4, 9.70283e-6, 0.5139626);
vec2 carry(vec2 q, float n) { vec3 v = vec3(q, 1.0); v -= AHEAD * n * 0.0717458 * (max(dot(RIGHT, v), 0.0) / 16.981 + max(dot(LEFT, v), 0.0) / 43.0); return v.xy / v.z; }
vec3 bank(sampler2D t, vec2 q) { return textureLod(t, clamp(vec2(q.x, q.y - 56.0) / vec2(1920.0, 848.0), vec2(0.0008, 0.002), vec2(0.9992, 0.994)), 0.0).rgb; }
vec3 banks(vec2 q) { return mix(bank(uBankA, carry(q, -uGap.x)), bank(uBankB, carry(q, uGap.y)), uGap.z); }
// The boat, crew, oars and blades, cut out of the water
float cut(vec2 q, float l) { vec2 k = q - vec2(640.0, 500.0); vec2 e = smoothstep(vec2(0.0), vec2(6.0), k) * (1.0 - smoothstep(vec2(634.0, 294.0), vec2(640.0, 300.0), k)); return clamp((textureLod(uFilm, (k + vec2(1264.0, 6.0)) / vec2(1920.0, 816.0), l).g - 0.075) / 0.82, 0.0, 1.0) * e.x * e.y; }
// How the surface leans, from the light on it. A ring of soft samples, so the letters bend smoothly.
float swell(vec2 q, float l) { return textureLod(uCalm, clamp(vec2(q.x, q.y - 264.0) / vec2(1920.0, 816.0), 0.001, 0.994), l).r; }
vec2 lean(vec2 q) { vec2 b = vec2(0.0); for (int i = 0; i < 12; i++) { float a = float(i) * 0.5235988; vec2 d = vec2(cos(a), sin(a)); b += d * (swell(q + d * 9.0, 1.7) * 0.55 + swell(q + d * 16.0, 2.3) * 0.45); } b /= 6.0; return b * smoothstep(0.003, 0.03, length(b)); }
vec2 rings(vec2 p) {
  vec2 b = vec2(0.0);
  for (int i = 0; i < 8; i++) { float age = uTime - uRip[i].z; if (uRip[i].w <= 0.0 || age < 0.0 || age > 3.2) continue; vec2 d = p - uRip[i].xy; d.y *= 1.9; float l = length(d) + 0.001, x = l - age * 105.0; b += d / l * uRip[i].w * exp(-age * 1.5) * exp(-x * x / 900.0) * sin(x * 0.16) * 7.0; }
  return b;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x / uDpr, uSize.y - gl_FragCoord.y / uDpr), q = (p - uPic.xy) / uPic.zw * PIC; float px = PIC.x / uPic.z;
  vec3 map = texture(uMap, q / PIC).rgb; q -= uEye * map.r; map = texture(uMap, q / PIC).rgb; float depth = map.r, water = smoothstep(0.35, 0.65, map.g), live = map.b * uOn;
  float boat = max(cut(q, 3.0), cut(q, 0.0)); vec2 r = rings(p) * water; vec2 s = q + r * px * (1.0 - boat);
  vec3 c = mix(texture(uStill, clamp(s / PIC, 0.0005, 0.9995)).rgb, banks(s), uOn * smoothstep(54.0, 80.0, s.y)); c = mix(c, film(s, 0.0), live);
  // mist lying along the far bank
  float band = exp(-pow((q.y - 252.0 - 34.0 * smoothstep(500.0, 0.0, q.x)) / 34.0, 2.0)) * (1.0 - smoothstep(1040.0, 1150.0, q.x)), fog = drift(vec2(q.x * 0.0052 - uTime * 0.021, q.y * 0.026 + uTime * 0.008));
  c = mix(c, mix(vec3(0.93, 0.76, 0.62), vec3(0.83, 0.80, 0.81), smoothstep(150.0, 900.0, q.x)), band * smoothstep(0.38, 0.86, fog) * 0.5);
  c = mix(vec3(lum(c)), c, 1.1);
  // plain dark water below the picture and under the words
  float low = smoothstep(930.0, 1050.0, q.y) * step(uPic.y + uPic.w, uSize.y + 1.0); c = mix(c, vec3(0.094, 0.098, 0.133) * (0.94 + 0.12 * drift(vec2(q.x * 0.006, q.y * 0.03 - uTime * 0.12))), low);
  // the name: ripples in the water bend it, light on the water lights it, and the boat and oars pass in front
  float slack = (1.0 - cut(q, 4.0)) * smoothstep(0.02, 0.5, map.b); vec2 slope = lean(s) * slack;
  float side = abs(q.x - 962.0) / 960.0, rise = clamp(uRise * 1.7 - side * 0.7, 0.0, 1.0), sink = (1.0 - rise) * (1.0 - rise);
  vec2 at = p + uEye * 0.72 / px * -1.0 + slope * uBend / px + r * 1.3 + vec2(sin(p.y * 0.043 + uTime * 1.25 + p.x * 0.011) * 1.1, sin(p.x * 0.019 - uTime * 0.85) * 0.9) * uOn + vec2(sin(p.y * 0.11 + uTime * 5.0), sin(p.x * 0.05 + uTime * 4.0) * 0.6 + 0.8) * 16.0 * sink;
  float ink = texture(uInk, at / uSize).a * smoothstep(0.0, 0.75, rise), near = swell(s, 0.7), wide = swell(s, 4.2);
  vec3 bone = vec3(0.955, 0.935, 0.885) * mix(1.0, clamp((near + 0.03) / (wide + 0.03), 0.55, 1.3), uLight * uOn * slack); bone = mix(bone, vec3(0.70, 0.70, 0.76), 0.16 * smoothstep(690.0, 930.0, q.y));
  c = mix(c, bone, ink * uName * (1.0 - cut(q, 0.0)));
  c *= mix(1.0, 0.72, smoothstep(0.80, 1.0, p.y / uSize.y));
  o = vec4(c + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 160.0, 1.0);
}`;

// Darkest of a few neighbours, so bright specks disappear and ripples stay
const calming = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uFilm;
float l(vec2 d) { return dot(textureLod(uFilm, (gl_FragCoord.xy * 2.0 + d) / vec2(1920.0, 816.0), 1.0).rgb, vec3(0.299, 0.587, 0.114)); }
void main() { float a = l(vec2(0.0)); float e = min(min(l(vec2(5.0, 0.0)), l(vec2(-5.0, 0.0))), min(l(vec2(0.0, 4.0)), l(vec2(0.0, -4.0)))); o = vec4(vec3(min(a, e + 0.035)), 1.0); }`;

export const stroke = async (canvas: HTMLCanvasElement, words: HTMLElement) => {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })!;
  const make = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  const link = (src: string) => { const p = gl.createProgram()!; gl.attachShader(p, make(gl.VERTEX_SHADER, vertex)); gl.attachShader(p, make(gl.FRAGMENT_SHADER, src)); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return p; };
  const prog = link(fragment), calm = link(calming); gl.useProgram(calm); gl.uniform1i(gl.getUniformLocation(calm, 'uFilm'), 2); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(['uSize', 'uEye', 'uDpr', 'uTime', 'uOn', 'uRise', 'uName', 'uBend', 'uLight', 'uPic', 'uRip', 'uStill', 'uMap', 'uFilm', 'uInk', 'uCalm', 'uGap'].map((n) => [n, gl.getUniformLocation(prog, n)]));
  ['uStill', 'uMap', 'uFilm', 'uInk', 'uCalm', 'uBankA', 'uBankB'].forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, n === 'uFilm' || n === 'uCalm' ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.uniform1i(gl.getUniformLocation(prog, n), i); });
  const bankA = gl.getUniformLocation(prog, 'uBankA'), bankB = gl.getUniformLocation(prog, 'uBankB');
  gl.activeTexture(gl.TEXTURE4); gl.texStorage2D(gl.TEXTURE_2D, 8, gl.RGBA8, 960, 408); const pool = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, pool); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, gl.getParameter(gl.TEXTURE_BINDING_2D), 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const put = (unit: number, src: TexImageSource) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); };
  const picture = async (url: string) => { const i = new Image(); i.src = url; await i.decode(); return i; };
  const ink = document.createElement('canvas'), g = ink.getContext('2d')!, still = new URLSearchParams(location.search).get('still') !== null; let w = 0, h = 0, turns = query.get('turns') === '1';

  /* Where everything goes. The boat is always on the centre line; the name starts level with its stern and stops above the words. */
  const size = () => {
    w = canvas.clientWidth; h = canvas.clientHeight; const dpr = Math.min(devicePixelRatio || 1, num('sharp', turns ? 1.25 : 2)); canvas.width = ink.width = Math.round(w * dpr); canvas.height = ink.height = Math.round(h * dpr); gl.viewport(0, 0, canvas.width, canvas.height);
    const tall = h > w * 1.05, edge = Math.min(56, Math.max(20, w * 0.028)), s = tall ? h * num('tall', 0.00066) : Math.max(w / 1920, h / 1080) * num('zoom', 1.1), x = w / 2 - 962 * s, floor = words.getBoundingClientRect().top - canvas.getBoundingClientRect().top;
    const y = tall ? -40 * s : Math.max(h - 1056 * s, -90 * s), low = (tall ? 806 : num('top', 600)) * s + y; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.fillStyle = '#fff';
    const fit = (t: string, left: number, base: number, width: number, cap: number) => { const a = wordWidth(t, 0), b = wordWidth(t, 1); word(g, t, left, base, cap, (width / cap - a) / (b - a)); };
    if (tall) { const top = low, width = w - 2 * edge, gap = width * 0.035, cap = Math.min(width / 3.5, (floor - 22 - top - gap) / 2); fit('FIONN', edge, top + cap, width, cap); fit('MOWLDS', edge, top + cap * 2 + gap, width, cap); }
    else { const half = 58 * s, width = w / 2 - edge - half, room = Math.min(30, h * 0.05), top = Math.min(low, floor - room - width / 5.1), cap = Math.min(num('cap', 176) * s, width / 3.5, floor - room - top); fit('FIONN', edge, top + cap, width, cap); fit('MOWLDS', w / 2 + half, top + cap, width, cap); }
    put(3, ink); gl.uniform2f(at.uSize, w, h); gl.uniform1f(at.uDpr, dpr); gl.uniform4f(at.uPic, x, y, 1920 * s, 1080 * s);
  };
  const [pic, map] = await Promise.all([picture('/mockups/crew.webp'), picture('/mockups/crew-map.png')]); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); put(0, pic); put(1, map); for (const unit of [2, 5, 6]) { gl.activeTexture(gl.TEXTURE0 + unit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); }
  size(); addEventListener('resize', size); document.fonts.ready.then(size);

  const rip = new Float32Array(32); let next = 0, lastRip = 0; const aim = { x: 0, y: 0 }, eye = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => { const now = performance.now() / 1000; if (e.pointerType === 'mouse') { aim.x = e.clientX / w - 0.5; aim.y = e.clientY / h - 0.5; } if (now - lastRip < 0.12) return; lastRip = now; rip.set([e.clientX, e.clientY, now, 1], next * 4); next = (next + 1) % 8; });
  let crew: Film | null = null, sides: Film | null = null, on = 0, rise = 0, head = 0, then = performance.now(); const start = then, quiet = matchMedia('(prefers-reduced-motion: reduce)').matches, held = [-1, -1], stats = { drawn: 0, fresh: 0, at: -1, side: -1, gaps: [] as number[] }; (window as unknown as { film: object }).film = stats;
  const open = (name: string, height: number, codec: string, length: number) => (('VideoDecoder' in window) ? decoded(`/mockups/${name}.bin`, height, codec).catch(() => played(`/mockups/${name}.mp4`, length)) : Promise.resolve(played(`/mockups/${name}.mp4`, length)));
  Promise.all([open('crew', 816, 'avc1.64002A', 168), open('banks', 848, 'avc1.640028', 252)]).then(([a, b]) => { crew = a; sides = b; });
  const stop = quiet ? 96.5 : query.has('at') ? num('at', 0) + 0.5 : Infinity;
  // Nothing is decoded or drawn once the opening has scrolled away
  let seen = true, waiting = false; new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && waiting) { waiting = false; then = performance.now(); requestAnimationFrame(draw); } }).observe(canvas);
  // Firefox needs 12 ms to hand over one film frame, so if the screen can't keep up the two films take turns, one frame each refresh. The banks are carried in between, so they still glide.
  let late = 0, turn = 0, skip = false; const watching = !query.has('turns');
  const draw = (now: number) => {
    if (!seen) { waiting = true; return; } requestAnimationFrame(draw); const moving = now - Number(canvas.dataset.moved ?? -1e9) < 150; if (moving) { skip = !skip; if (skip) return; } /* while it swings away, every other refresh is enough */ const dt = Math.max(0, now - then) / 1000; then = now; const t = quiet ? 40 : now / 1000;
    if (crew?.ready() && sides?.ready()) {
      // On a 60 Hz screen every refresh shows the next frame exactly; otherwise go by the clock. If decoding falls behind, wait rather than skip.
      const move = query.has('at') ? 6 : Math.abs(dt - 1 / 60) < 0.004 ? 1 : Math.min(dt, 0.1) * 60; head = Math.min(head + (on ? move : 0), stop, crew.last() + 0.99, sides.last() * 2 + 1.48);
      if (watching && !turns && on >= 1 && dt < 0.1 && !moving) { late += ((dt > 0.021 ? 1 : 0) - late) * 0.03; if (late > 0.3) { turns = true; size(); } } turn = turns && !moving ? 3 - (turn || 1) : 0; /* 1: the crew's turn, 2: the banks', 0: both */
      if (turn !== 2 && crew.to(head)) { stats.at = Math.floor(crew.at() % 168); put(2, crew.now()!); gl.generateMipmap(gl.TEXTURE_2D); gl.bindFramebuffer(gl.FRAMEBUFFER, pool); gl.useProgram(calm); gl.viewport(0, 0, 960, 408); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(prog); gl.viewport(0, 0, canvas.width, canvas.height); gl.activeTexture(gl.TEXTURE4); gl.generateMipmap(gl.TEXTURE_2D); on = 1; stats.fresh++; }
      // Banks: the frame just gone and the one to come, a texture each, taking turns
      const clock = (head + 0.5) / 2, fresh = turn !== 1 && sides.to(clock), a = Math.round(sides.at()) % 2, next = sides.next();
      if (fresh) { stats.side = Math.floor(sides.at() % 252); if (held[a] !== sides.at()) { put(5 + a, sides.now()!); held[a] = sides.at(); } }
      if (turn !== 1 && next && held[1 - a] !== sides.at() + 1) { put(6 - a, next); held[1 - a] = sides.at() + 1; }
      const gone = Math.min((clock - sides.at()) * 2, 4), both = held[1 - a] === sides.at() + 1; gl.uniform1i(bankA, 5 + a); gl.uniform1i(bankB, 6 - a); gl.uniform3f(at.uGap, gone, 2 - gone, both ? Math.min(gone / 2, 1) : 0);
    } stats.drawn++; stats.gaps.push(dt * 1000); if (stats.gaps.length > 600) stats.gaps.shift();
    if (on || now - start > 900) rise = Math.min(num('rise', 1), rise + dt / 1.1);
    const k = 1 - Math.exp(-dt * 3.2), sway = still || quiet ? 0 : 1; if (quiet) { aim.x = aim.y = 0; rise = 1; } eye.x += (aim.x * -46 - eye.x) * k; eye.y += (aim.y * -16 - eye.y) * k;
    gl.uniform2f(at.uEye, eye.x + sway * (Math.sin(t * 0.21) * 15 + Math.sin(t * 0.087) * 9), eye.y + sway * Math.sin(t * 0.16) * 6); gl.uniform1f(at.uTime, t); gl.uniform1f(at.uOn, on); gl.uniform1f(at.uRise, rise * (2 - rise)); gl.uniform1f(at.uName, 1); gl.uniform1f(at.uBend, num('bend', 40)); gl.uniform1f(at.uLight, num('light', 0.42)); gl.uniform4fv(at.uRip, rip); gl.drawArrays(gl.TRIANGLES, 0, 3); canvas.classList.add('on');
  };
  requestAnimationFrame(draw);
};
