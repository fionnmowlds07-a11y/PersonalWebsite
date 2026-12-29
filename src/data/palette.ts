// Every colour on the site, for the page and the 3D stage alike. Change one here and both follow.
// Backdrops share one brightness, so moving between scenes never flashes. Text on them is 8:1 or better.
export type Mode = 'up' | 'down' | 'upContrast' | 'downContrast';
type Pair = readonly [up: string, down: string];

export const rooms = {
  green: ['#d5eadb', '#1a2b20'],
  blue: ['#d3e7f4', '#192932'],
  straw: ['#eae5c7', '#2b270e'],
  peach: ['#f4e0d3', '#312319'],
  lilac: ['#e7e0f6', '#292333'],
  grey: ['#e0e4e9', '#24272a'],
  clinic: ['#dbe6ed', '#1f282d'],
  stone: ['#e7e3db', '#292620'],
} satisfies Record<string, Pair>;
export type Room = keyof typeof rooms;

// The order matters: 3D blocks store a colour as its place in this list
export const paints = {
  green: ['#095c34', '#60bb83'],
  yellow: ['#f7c323', '#ecbd3a'],
  orange: ['#d05418', '#e97c48'],
  blue: ['#145786', '#68a6d1'],
  purple: ['#5e31a9', '#a88ddf'],
  graphite: ['#3a3d42', '#a7abb1'],
  bone: ['#f6f3ea', '#d8d4c6'],
  sky: ['#4e91bd', '#7fb4d6'],
  // The name: with lights down it is a mid green, so the yellow stroke still stands out against it
  name: ['#095c34', '#2f8a58'],
  // Quiet furniture: base plates, phone bodies
  shade: ['#b9c4bd', '#4a5550'],
} satisfies Record<string, Pair>;
export type Paint = keyof typeof paints;
export const paintNames = Object.keys(paints) as Paint[];
export const paintIndex = Object.fromEntries(paintNames.map((n, i) => [n, i])) as Record<Paint, number>;

// Blue and orange keep apart for the common kinds of colour blindness; green and orange don't always
export const safePaints: Partial<Record<Paint, Pair>> = {
  green: ['#00507f', '#6db3e2'],
  name: ['#00507f', '#2b78a8'],
  orange: ['#b84a00', '#f09a4a'],
  purple: ['#7a2a5e', '#d79bc0'],
};

export const ink = { text: ['#13252a', '#edebe2'], soft: ['#2e444b', '#cecbbc'] } satisfies Record<string, Pair>;

// The contrast switch: one plain backdrop, the strongest text
export const contrast = { room: ['#fbfaf5', '#070908'], text: ['#000000', '#ffffff'], soft: ['#14181a', '#f1efe6'] } satisfies Record<string, Pair>;

export const cssVars = (side: 0 | 1) => [
  ...Object.entries(rooms).map(([k, v]) => `--room-${k}:${v[side]}`),
  ...Object.entries(paints).map(([k, v]) => `--${k}:${v[side]}`),
  `--text:${ink.text[side]}`, `--soft:${ink.soft[side]}`,
].join(';');
export const cssContrast = (side: 0 | 1) => [
  ...Object.keys(rooms).map((k) => `--room-${k}:${contrast.room[side]}`),
  `--text:${contrast.text[side]}`, `--soft:${contrast.soft[side]}`,
].join(';');
export const cssSafe = (side: 0 | 1) => Object.entries(safePaints).map(([k, v]) => `--${k}:${v[side]}`).join(';');

export const linear = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255].map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }) as [number, number, number];
};
