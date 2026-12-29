// Shaders for the stage. Colours come in linear light and leave as plain sRGB with no tone mapping,
// so the backdrop is exactly the page's own background colour.
export const TW = 128, TH = 109, MAX = 13906, RIPPLES = 6;

const HEAD = /* glsl */ `
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;
`;

const MATHS = /* glsl */ `
uint mixBits(uint x) { x ^= x >> 16; x *= 0x7feb352dU; x ^= x >> 15; x *= 0x846ca68bU; x ^= x >> 16; return x; }
float rnd(int id, int k) { return float(mixBits(uint(id * 9 + k)) >> 8) / 16777216.0; }
vec4 qmul(vec4 a, vec4 b) { return vec4(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)); }
vec3 qrot(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec4 qaxis(vec3 a, float t) { return vec4(a * sin(t * 0.5), cos(t * 0.5)); }
vec4 qmix(vec4 a, vec4 b, float t) { return normalize(mix(a, dot(a, b) < 0.0 ? -b : b, t)); }
`;

// Where a block should be right now: somewhere on its way from arrangement A to arrangement B.
// Colours come from a small texture, because some phones misread uniform arrays indexed by a computed value.
const GOAL = /* glsl */ `
uniform sampler2D uA, uB, uPaints;
uniform float uMix, uCount;
uniform vec4 uFlight; // lift, jumble, spin, how far apart blocks set off
uniform float uOrder; // 0: blocks leave at random, 1: in order
vec3 paint(float code) { return texelFetch(uPaints, ivec2(int(code), 0), 0).rgb * (0.7 + 0.6 * fract(code)); }
float goal(int id, out vec3 p, out vec3 s, out vec4 q, out vec3 c) {
  ivec2 k = ivec2(id % ${TW}, id / ${TW}), r1 = ivec2(0, ${TH}), r2 = ivec2(0, ${2 * TH});
  vec4 a0 = texelFetch(uA, k, 0), a1 = texelFetch(uA, k + r1, 0), a2 = texelFetch(uA, k + r2, 0);
  vec4 b0 = texelFetch(uB, k, 0), b1 = texelFetch(uB, k + r1, 0), b2 = texelFetch(uB, k + r2, 0);
  float wait = mix(rnd(id, 1), float(id) / uCount, uOrder);
  float t = clamp(uMix * (1.0 + uFlight.w) - wait * uFlight.w, 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  float air = 4.0 * t * (1.0 - t) * min(1.0, length(b0.xyz - a0.xyz) * 0.6);
  p = mix(a0.xyz, b0.xyz, t);
  p.y += air * uFlight.x * (0.3 + 0.7 * rnd(id, 2));
  p += air * uFlight.y * (vec3(rnd(id, 3), rnd(id, 4), rnd(id, 5)) - 0.5);
  s = mix(a1.xyz, b1.xyz, t);
  q = qmix(a2, b2, t);
  if (uFlight.z > 0.0) q = qmul(qaxis(normalize(vec3(rnd(id, 6), rnd(id, 7), rnd(id, 8)) - 0.5), air * uFlight.z * 3.0), q);
  c = mix(paint(a0.w), paint(b0.w), t);
  return t < 0.5 ? a1.w : b1.w;
}
`;

export const quadVertex = /* glsl */ `${HEAD}
in vec3 position; out vec2 vUv;
void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 1.0, 1.0); }`;

/* One step of every block's spring, solved exactly so 60 Hz and 120 Hz screens move the same */
export const springFragment = /* glsl */ `${HEAD}
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1; layout(location = 2) out vec4 o2; layout(location = 3) out vec4 o3;
uniform sampler2D s0, s1, s2, s3;
uniform float uDt, uStiff, uReset;
${MATHS}${GOAL}
void main() {
  ivec2 k = ivec2(gl_FragCoord.xy); int id = min(k.y * ${TW} + k.x, ${MAX - 1});
  vec3 p, s, c; vec4 q; goal(id, p, s, q, c);
  if (uReset > 0.5) { o0 = vec4(p, c.r); o1 = vec4(0.0, 0.0, 0.0, c.g); o2 = q; o3 = vec4(s, c.b); return; }
  vec4 a = texelFetch(s0, k, 0), b = texelFetch(s1, k, 0), r = texelFetch(s2, k, 0), d = texelFetch(s3, k, 0);
  float w = uStiff * (0.8 + 0.4 * rnd(id, 11)), z = 0.84, wd = w * sqrt(1.0 - z * z);
  vec3 x = a.xyz - p, v = b.xyz, m = (v + z * w * x) / wd;
  float e = exp(-z * w * uDt), cs = cos(wd * uDt), sn = sin(wd * uDt);
  o0.xyz = p + e * (x * cs + m * sn);
  o1.xyz = e * (v * cs - (z * w * m + wd * x) * sn);
  float f = 1.0 - exp(-uDt * w * 0.8);
  o0.w = mix(a.w, c.r, f); o1.w = mix(b.w, c.g, f);
  o2 = qmix(r, q, f);
  o3 = vec4(mix(d.xyz, s, f), mix(d.w, c.b, f));
}`;

/* Blocks. Corners are rounded after scaling, so a sheet and a tower both keep neat edges. */
const PLACE = /* glsl */ `
in vec3 position; in vec3 normal;
uniform sampler2D s0, s1, s2, s3;
uniform float uLive, uRound, uTime, uHot, uHotLift, uLean, uWater, uFlow, uBars, uBarsOn, uBoatOn;
uniform vec3 uFocus; // frame, how much it stands out, how much the others disappear
uniform vec3 uGap;   // how far the wave opens, how gently, how much thicker the frame gets
uniform vec4 uRipple[${RIPPLES}];
uniform mat4 uBoat;
uniform vec4 uBoatTurn;
uniform vec2 uSpan;  // the stretch of river that is up at the moment, in rows
uniform vec3 uRow;   // how far the oars have swung, how high the blades are, where the seats are
uniform vec3 uFocusPaint;
${MATHS}${GOAL}
void place(out vec3 world, out vec3 nrm, out vec3 col) {
  int id = gl_InstanceID; vec3 p, s, c; vec4 q; vec3 v = vec3(0.0);
  float g = goal(id, p, s, q, c);
  if (uLive > 0.5) {
    ivec2 k = ivec2(id % ${TW}, id / ${TW});
    vec4 a = texelFetch(s0, k, 0), b = texelFetch(s1, k, 0), d = texelFetch(s3, k, 0);
    p = a.xyz; v = b.xyz; q = texelFetch(s2, k, 0); s = d.xyz; c = vec3(a.w, b.w, d.w);
  }
  if (g >= 0.0 && g < 900.0) {
    // Frames of the stroke: the wave opens around the current one, or only the current one is left
    float d = g - uFocus.x, me = step(abs(d), 0.5) * uFocus.y;
    p.x += sign(d) * uGap.x * exp(-abs(d) / uGap.y) * uFocus.y;
    s.z *= 1.0 + me * uGap.z; c = mix(c, uFocusPaint, me);
    s *= mix(1.0, step(abs(g - floor(uFocus.x + 0.5)), 0.5), uFocus.z);
  } else if (g >= 1000.0 && g < 1900.0) {
    if (g - 1000.0 <= uBars) c = mix(c, uFocusPaint, uBarsOn);
  } else if (g >= 6000.0 && g < 7000.0) {
    c *= 1.0 + 0.15 * sin((g - 6000.0) * 0.55 - uFlow + rnd(id, 12) * 1.7);
    p.y += 0.012 * sin((g - 6000.0) * 0.8 - uFlow * 0.8 + rnd(id, 13) * 5.0);
    float row = g - 6000.0, gone = (1.0 - smoothstep(uSpan.x - 7.0, uSpan.x, row)) + smoothstep(uSpan.y - 45.0, uSpan.y, row); p.y -= gone * (0.35 + 0.25 * rnd(id, 14));
  } else if (g > 6999.5 && g < 7000.5) {
    float h = 0.09 * sin(p.x * 0.9 + uTime * 0.8) + 0.07 * sin(p.z * 1.3 - uTime * 0.65 + p.x * 0.35) + 0.035 * sin(p.x * 2.3 + p.z * 1.9 + uTime * 1.4);
    for (int i = 0; i < ${RIPPLES}; i++) {
      vec4 r = uRipple[i]; float age = uTime - r.z;
      if (r.w > 0.0 && age > 0.0 && age < 4.5) { float d = length(p.xz - r.xy) - age * 2.4; h += r.w * exp(-age * 1.1) * exp(-d * d * 1.6) * cos(d * 3.6); }
    }
    p.y += h * uWater; c *= 1.0 + h * 1.3 * uWater;
  } else if (g < -4.5) {
    // The crew: oars turn about their gates, seats slide
    if (g < -29.5) p.x += uRow.z;
    else if (g < -9.5) { float k = floor(-g - 9.5), side = mod(k, 2.0) < 0.5 ? 1.0 : -1.0; vec3 gate = vec3((k - 3.5) * 0.36 + 0.02, 0.34, side * 0.2); vec4 t = qmul(qaxis(vec3(0.0, 1.0, 0.0), uRow.x * side), qaxis(vec3(1.0, 0.0, 0.0), -uRow.y * side)); p = gate + qrot(t, p - gate); q = qmul(t, q); }
    p = mix(p, (uBoat * vec4(p, 1.0)).xyz, uBoatOn); q = qmix(q, qmul(uBoatTurn, q), uBoatOn);
  }
  if (uHotLift > 0.0 && abs(g - uHot) < 0.25) { p.y += uHotLift * 0.14; c = mix(c, c * 1.9 + 0.02, uHotLift); }
  // Fast blocks lean into their movement, so they feel as if they have weight
  float speed = length(v);
  if (speed > 0.05) q = qmul(qaxis(normalize(cross(vec3(0.0, 1.0, 0.0), v) + vec3(1e-5)), min(speed * 0.045, 0.4)), q);
  if (abs(uLean) > 0.001) q = qmul(qaxis(vec3(1.0, 0.0, 0.0), uLean), q);
  vec3 h = s * 0.5; float r = min(uRound, min(h.x, min(h.y, h.z)) * 0.9);
  world = p + qrot(q, sign(position) * (h - r) + normal * r); nrm = qrot(q, normal); col = c;
}`;

export const blockVertex = /* glsl */ `${HEAD}
uniform mat4 uView, uProj; out vec3 vW, vN; flat out vec3 vC;
${PLACE}
void main() { place(vW, vN, vC); gl_Position = uProj * uView * vec4(vW, 1.0); }`;

export const blockDepth = /* glsl */ `${HEAD}
uniform mat4 uLight; out float vY;
${PLACE}
void main() { vec3 w, n, c; place(w, n, c); vY = w.y; gl_Position = uLight * vec4(w, 1.0); }`;

/* The name: outlines at two widths of the font, stretched letter by letter */
const LETTER = /* glsl */ `
in vec4 aP, aN, aM; // outline, normal and inset direction, each at the narrow then the wide end
in vec4 aK;         // front or back, inset, faces front, which letter
uniform sampler2D uLetters; uniform mat4 uWord; uniform vec2 uDeep; // depth, bevel
void shape(out vec3 world, out vec3 nrm) {
  vec4 l = texelFetch(uLetters, ivec2(int(aK.w + 0.5), 0), 0); // x, stretch, y, tilt
  vec2 p = mix(aP.xy, aP.zw, l.y) - mix(aM.xy, aM.zw, l.y) * aK.y * uDeep.y;
  vec2 n = normalize(mix(aN.xy, aN.zw, l.y) + vec2(1e-6));
  float z = aK.x > 0.0 ? uDeep.x * 0.5 - (1.0 - aK.y) * uDeep.y : -uDeep.x * 0.5;
  mat2 turn = mat2(cos(l.w), sin(l.w), -sin(l.w), cos(l.w));
  vec3 m = vec3(turn * n * (1.0 - aK.z), aK.z);
  world = (uWord * vec4(turn * p + l.xz, z, 1.0)).xyz; nrm = normalize(mat3(uWord) * m);
}`;
export const letterVertex = /* glsl */ `${HEAD}
uniform mat4 uView, uProj; uniform vec3 uNamePaint; out vec3 vW, vN; flat out vec3 vC;
${LETTER}
void main() { shape(vW, vN); vC = uNamePaint; gl_Position = uProj * uView * vec4(vW, 1.0); }`;
export const letterDepth = /* glsl */ `${HEAD}
uniform mat4 uLight; out float vY;
${LETTER}
void main() { vec3 w, n; shape(w, n); vY = w.y; gl_Position = uLight * vec4(w, 1.0); }`;

/* A plain box: the video screen */
export const plainVertex = /* glsl */ `${HEAD}
in vec3 position; in vec3 normal; in vec2 uv; uniform mat4 uPlace, uView, uProj; out vec3 vW, vN; out vec2 vUv;
void main() { vUv = uv; vW = (uPlace * vec4(position, 1.0)).xyz; vN = normal; gl_Position = uProj * uView * vec4(vW, 1.0); }`;
export const plainDepth = /* glsl */ `${HEAD}
in vec3 position; uniform mat4 uPlace, uLight; out float vY;
void main() { vec4 w = uPlace * vec4(position, 1.0); vY = w.y; gl_Position = uLight * w; }`;
export const depthFragment = /* glsl */ `${HEAD}
in float vY; out vec4 o; void main() { if (vY < 0.0) discard; o = vec4(1.0); }`;

/* Light: one soft key from the upper left, an even sky, and the room's own colour bouncing back up */
const LIGHT = /* glsl */ `
uniform vec3 uEye, uSun, uRoom; uniform float uKey, uSky, uFine;
uniform sampler2DShadow uShadow; uniform mat4 uShadowM; uniform vec2 uShadowPx; // one texel on the map, and in the world
uniform sampler2D uTop; uniform mat4 uTopM; uniform vec3 uTopRange; // highest point, depth range, reach
float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
vec2 disk(int i, int n, float turn) { float r = sqrt((float(i) + 0.5) / float(n)), a = float(i) * 2.39996323 + turn; return r * vec2(cos(a), sin(a)); }
float sunlight(vec3 w, vec3 n, float wide) {
  vec3 s = (uShadowM * vec4(w + n * uShadowPx.y * 1.6, 1.0)).xyz * 0.5 + 0.5;
  if (s.x < 0.0 || s.x > 1.0 || s.y < 0.0 || s.y > 1.0 || s.z > 1.0) return 1.0;
  float turn = grain(gl_FragCoord.xy) * 6.2831853, lit = 0.0; int count = uFine > 0.5 ? 12 : 5;
  for (int i = 0; i < count; i++) lit += texture(uShadow, vec3(s.xy + disk(i, count, turn) * uShadowPx.x * wide, s.z - 0.0008));
  vec2 edge = smoothstep(0.0, 0.06, min(s.xy, 1.0 - s.xy));
  return mix(1.0, lit / float(count), edge.x * edge.y);
}
// How much open sky a point sees, read from a height map of the scene taken from straight above
float openSky(vec3 w, vec3 n, float reach) {
  if (uFine < 0.5) return mix(0.72, 1.0, clamp(n.y * 0.5 + 0.5, 0.0, 1.0));
  float turn = grain(gl_FragCoord.yx + 17.0) * 6.2831853, shut = 0.0; const int COUNT = 12;
  vec3 at = w + n * 0.03;
  for (int i = 0; i < COUNT; i++) {
    vec2 o = disk(i, COUNT, turn) * reach + n.xz * reach * 0.45;
    vec2 s = (uTopM * vec4(at.x + o.x, 0.0, at.z + o.y, 1.0)).xy * 0.5 + 0.5;
    float tall = uTopRange.x - texture(uTop, s).r * uTopRange.y - at.y;
    if (tall > 0.02) shut += tall / sqrt(tall * tall + dot(o, o)) * step(0.0, s.x) * step(s.x, 1.0) * step(0.0, s.y) * step(s.y, 1.0);
  }
  return 1.0 - 0.82 * shut / float(COUNT);
}
vec3 shade(vec3 albedo, vec3 w, vec3 n) {
  vec3 v = normalize(uEye - w), h = normalize(v + uSun);
  float ndl = max(dot(n, uSun), 0.0), sun = ndl > 0.0 ? sunlight(w, n, 2.2) : 0.0, sky = openSky(w, n, uTopRange.z);
  vec3 fill = mix(uRoom * 0.62, vec3(1.0), n.y * 0.5 + 0.5) * uSky * sky;
  float gloss = pow(max(dot(n, h), 0.0), 46.0) * 0.16 * sun, rim = pow(1.0 - max(dot(n, v), 0.0), 4.0) * 0.16;
  return albedo * (fill + uKey * ndl * sun) + (gloss * uKey + rim * uRoom * sky);
}
vec3 encode(vec3 c) { c = clamp(c, 0.0, 1.0); return mix(12.92 * c, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
`;
export const solidFragment = /* glsl */ `${HEAD}
in vec3 vW, vN; flat in vec3 vC; out vec4 o;
${LIGHT}
void main() { if (vW.y < 0.0) discard; o = vec4(encode(shade(vC, vW, normalize(vN))) + (grain(gl_FragCoord.xy) - 0.5) / 255.0, 1.0); }`;

export const screenFragment = /* glsl */ `${HEAD}
in vec3 vW, vN; in vec2 vUv; out vec4 o;
uniform sampler2D uVideo; uniform float uReveal; uniform vec4 uCrop; uniform vec3 uPanel;
${LIGHT}
void main() {
  if (vW.y < 0.0) discard;
  vec3 c = encode(shade(uPanel, vW, normalize(vN)));
  if (vN.z > 0.5) c = mix(c, texture(uVideo, uCrop.xy + vUv * uCrop.zw).rgb, uReveal);
  o = vec4(c, 1.0);
}`;

/* The studio: a floor that curves up into the wall, all one colour. A new colour unrolls from the bottom like paper. */
export const backdropFragment = /* glsl */ `${HEAD}
in vec2 vUv; out vec4 o;
uniform mat4 uBack; uniform vec3 uOld, uNew; uniform float uEdge, uFade; // edge in css px from the bottom
uniform vec2 uSize;
${LIGHT}
void main() {
  vec4 f = uBack * vec4(vUv * 2.0 - 1.0, 1.0, 1.0); vec3 ray = normalize(f.xyz / f.w - uEye);
  float y = vUv.y * uSize.y - uEdge, r = 13.0;
  vec3 c = y < 0.0 ? uNew : uOld;
  if (uEdge > 0.0 && uEdge < uSize.y + 60.0) {
    if (y >= 0.0 && y < 2.0 * r) { float k = y / r - 1.0; c = uNew * (0.80 + 0.26 * sqrt(max(0.0, 1.0 - k * k)) + 0.10 * k); }
    else if (y >= 2.0 * r) c *= 1.0 - 0.24 * exp(-(y - 2.0 * r) / 22.0);
    else c *= 1.0 - 0.10 * exp(y / 12.0);
  }
  if (ray.y < -0.004) {
    float t = -uEye.y / ray.y; vec3 w = uEye + ray * t;
    float near = exp(-max(0.0, t - uFade) * 0.06);
    if (near > 0.02) {
      vec3 up = vec3(0.0, 1.0, 0.0);
      float sun = 0.55 * sunlight(w, up, 3.0) + 0.45 * sunlight(w, up, 14.0);
      float sky = openSky(w, up, uTopRange.z * 1.6);
      c *= mix(vec3(1.0), mix(vec3(0.60, 0.62, 0.66), vec3(1.0), sun) * mix(vec3(0.60, 0.61, 0.64), vec3(1.0), sky), near);
    }
  }
  o = vec4(encode(c) + (grain(gl_FragCoord.xy) - 0.5) / 255.0, 1.0);
}`;
