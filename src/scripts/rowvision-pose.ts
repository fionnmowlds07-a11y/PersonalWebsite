// RowVision on Fionn's own pair clip: the pose from the pose model, worked out with the same maths as the RowVision deck,
// and the skeleton and angles drawn over the video. Shared by the Cork trip and the live RowVision panel.
export type Pt = [number, number];
export interface Pose { N: number; fps: number; facing: number; at: (t: number) => Record<string, Pt>; back: number[]; knee: number[]; elbow: number[]; catches: number[]; rate: number }

const BASE = '/rowvision/media';
let posePromise: Promise<Pose> | undefined;
export const loadPose = () => posePromise ??= fetch(`${BASE}/pose-pair.json`).then((r) => r.json()).then((D: { w: number; h: number; fps: number; frames: number[][][] }) => {
  const F = D.frames, ar = D.w / D.h, N = F.length;
  const facing = Math.sign(F.reduce((s, f) => s + f[15][0] + f[16][0] - f[11][0] - f[12][0], 0)) || 1;
  const nr = facing > 0 ? [6, 8, 10, 12, 14, 16] : [5, 7, 9, 11, 13, 15];
  const mid = (f: number[][], a: number, b: number): Pt => [(f[a][0] + f[b][0]) / 2, (f[a][1] + f[b][1]) / 2];
  const one = (f: number[][], a: number): Pt => [f[a][0], f[a][1]];
  const KEYS = ['sh', 'el', 'wr', 'hp', 'kn', 'an', 'hd'];
  const raw = F.map((f): Record<string, Pt> => ({ sh: mid(f, 5, 6), el: one(f, nr[1]), wr: one(f, nr[2]), hp: mid(f, 11, 12), kn: one(f, nr[4]), an: one(f, nr[5]), hd: [(f[0][0] + f[3][0] + f[4][0]) / 3, (f[0][1] + f[3][1] + f[4][1]) / 3] }));
  const S = raw.map((_, i) => { const o: Record<string, Pt> = {}; KEYS.forEach((k) => { let x = 0, y = 0, n = 0; for (let d = -3; d <= 3; d++) { const q = raw[i + d]; if (q) { const w = 4 - Math.abs(d); x += q[k][0] * w; y += q[k][1] * w; n += w; } } o[k] = [x / n, y / n]; }); return o; });
  const deg = (a: Pt, b: Pt, c: Pt) => { const v1 = [(a[0] - b[0]) * ar, a[1] - b[1]], v2 = [(c[0] - b[0]) * ar, c[1] - b[1]]; return Math.acos(Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(v1[0], v1[1]) * Math.hypot(v2[0], v2[1]) || 1)))) * 180 / Math.PI; };
  const knee = S.map((b) => deg(b.hp, b.kn, b.an)), elbow = S.map((b) => deg(b.sh, b.el, b.wr));
  const back = S.map((b) => Math.atan2((b.sh[0] - b.hp[0]) * facing * ar, b.hp[1] - b.sh[1]) * 180 / Math.PI);
  const catches: number[] = [];
  for (let i = 4; i < N - 4; i++) if (knee[i] < 95 && back[i] > 10 && knee.slice(i - 4, i + 5).every((v) => v >= knee[i]) && (!catches.length || i - catches[catches.length - 1] > 30)) catches.push(i);
  const gaps = catches.slice(1).map((c, i) => c - catches[i]);
  const rate = gaps.length ? Math.round(60 * D.fps / (gaps.reduce((s, x) => s + x, 0) / gaps.length)) : 0;
  const lerp = (a: Pt, b: Pt, u: number): Pt => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  const at = (t: number) => { t = Math.max(0, Math.min(N - 1.001, t)); const i = Math.floor(t), u = t - i, o: Record<string, Pt> = {}; KEYS.forEach((k) => { o[k] = lerp(S[i][k], S[i + 1][k], u); }); return o; };
  return { N, fps: D.fps, facing, at, back, knee, elbow, catches, rate };
});

// The whole clip is fetched once and played from memory, so it loops cleanly on any host
let clipPromise: Promise<string> | undefined;
export const loadClip = () => clipPromise ??= fetch(`${BASE}/pair.mp4`).then((r) => (r.ok ? r.blob() : Promise.reject(r))).then((b) => URL.createObjectURL(b)).catch(() => `${BASE}/pair.mp4`);
export const setClip = (video: HTMLVideoElement, url: string) => { if (video.dataset.src !== url) { video.dataset.src = url; video.src = url; } };

export const frameOf = (pose: Pose, video: HTMLVideoElement) => Math.min(pose.N - 1, video.currentTime * pose.fps);
export const fmtBody = (a: number) => `${Math.abs(Math.round(a))}° ${a >= 0 ? 'forward' : 'back'}`;

// A camera that follows the rower: zooms the wrapper in and keeps them centred. Returns the zoom and offset in use.
export const follower = (zMax = 2.6) => {
  const Z = { z: 1, x: 0.5, y: 0.5 };
  return (wrap: HTMLElement, box: HTMLElement, p: Record<string, Pt>, snap = false) => {
    const bw = box.clientWidth, bh = box.clientHeight, tx = (p.sh[0] + p.hp[0] + p.kn[0]) / 3, ty = (p.sh[1] + p.hp[1] + p.kn[1]) / 3;
    const e = snap ? 1 : 0.06, f = snap ? 1 : 0.12;
    Z.z += (zMax - Z.z) * e; Z.x += (tx - Z.x) * f; Z.y += (ty - Z.y) * f;
    const zx = Math.min(0, Math.max(bw - bw * Z.z, bw / 2 - Z.x * bw * Z.z)), zy = Math.min(0, Math.max(bh - bh * Z.z, bh / 2 - Z.y * bh * Z.z));
    wrap.style.transform = `translate(${zx}px, ${zy}px) scale(${Z.z})`;
    return { z: Z.z, zx, zy, bw, bh };
  };
};

export const tag = (g: CanvasRenderingContext2D, label: string, x: number, y: number, fs: number, bg = 'rgba(4,20,11,.88)') => {
  g.font = `800 ${fs}px "Bricolage Grotesque", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(label).width + fs * 0.9; g.fillStyle = bg; g.beginPath(); g.roundRect(x - w / 2, y - fs * 0.8, w, fs * 1.6, fs * 0.4); g.fill(); g.fillStyle = '#fff'; g.fillText(label, x, y + fs * 0.05);
};

// RowVision's overlay for one frame: the near-side limbs, the upright, the knee arc and the body angle.
// s is canvas pixels per screen pixel, so sizes read the same at any zoom.
export const drawMeasured = (g: CanvasRenderingContext2D, P: Pose, f: number, W: number, H: number, s: number) => {
  const p = P.at(f), X = (k: string): Pt => [p[k][0] * W, p[k][1] * H], fs = 14 * s, back = P.back[Math.floor(f)] ?? 0;
  const hp = X('hp'), sh = X('sh'), len = Math.hypot(sh[0] - hp[0], sh[1] - hp[1]) * 1.25;
  g.lineCap = g.lineJoin = 'round';
  const chain = ['wr', 'el', 'sh', 'hp', 'kn', 'an'].map(X);
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 7 * s; g.beginPath(); chain.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke();
  g.strokeStyle = '#4be38a'; g.lineWidth = 4 * s; g.beginPath(); chain.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke();
  g.fillStyle = '#fff'; chain.forEach((q) => { g.beginPath(); g.arc(q[0], q[1], 3.5 * s, 0, 7); g.fill(); });
  const hd = X('hd'); g.beginPath(); g.arc(hd[0], hd[1], 5 * s, 0, 7); g.fill();
  g.setLineDash([5 * s, 5 * s]); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.5 * s; g.beginPath(); g.moveTo(hp[0], hp[1]); g.lineTo(hp[0], hp[1] - len); g.stroke(); g.setLineDash([]);
  const kn = X('kn'), an = X('an'), a1 = Math.atan2(hp[1] - kn[1], hp[0] - kn[0]), a2 = Math.atan2(an[1] - kn[1], an[0] - kn[0]); let dA = a2 - a1; while (dA > Math.PI) dA -= 2 * Math.PI; while (dA < -Math.PI) dA += 2 * Math.PI;
  g.fillStyle = 'rgba(53,208,127,.3)'; g.strokeStyle = '#fff'; g.lineWidth = 2 * s; g.beginPath(); g.moveTo(kn[0], kn[1]); g.arc(kn[0], kn[1], 16 * s, a1, a1 + dA, dA < 0); g.closePath(); g.fill(); g.stroke();
  tag(g, `${Math.round(P.knee[Math.floor(f)] ?? 0)}°`, kn[0], kn[1] - 28 * s, fs);
  tag(g, fmtBody(back), hp[0] - 56 * s * P.facing, hp[1] + 26 * s, fs);
};
