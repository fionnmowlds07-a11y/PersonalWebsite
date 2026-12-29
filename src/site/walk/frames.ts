// One real stroke, frame by frame: 81 pictures cut from the clip, round the rower. Scrolling glides through them.
import data from '../../data/stroke-frames.json';
export const { n: COUNT, w: FW, h: FH, cols } = data;
/** Where each picture was cut from the clip */
export const cut = (i: number): [number, number] => [data.at[i * 2], data.at[i * 2 + 1]];
/** Unpacked away from the page's own thread, so nothing stops while it happens */
const load = async (src: string) => createImageBitmap(await (await fetch(src)).blob());
/** Frames kept a row to a file. Firefox converts a whole picture the first time any of it is drawn, and one big sheet stopped the page for a sixth of a second, so the rows arrive, and are sent to the graphics card, a little at a time. */
export class Sheet {
  private cells: (HTMLCanvasElement | undefined)[] = []; private rows: (ImageBitmap | undefined)[] = [];
  constructor(private name: string) {}
  private async row(r: number) { this.rows[r] ??= await load(`/site/walk/rows/${this.name}-${r}.webp`); }
  /** A frame, if it has arrived */
  frame(i: number) {
    const had = this.cells[i], from = this.rows[Math.floor(i / cols)]; if (had || !from) return had; const c = document.createElement('canvas'); c.width = FW; c.height = FH; c.getContext('2d', { willReadFrequently: true })!.drawImage(from, (i % cols) * FW, 0, FW, FH, 0, 0, FW, FH); return (this.cells[i] = c);
  }
  /** Gets every frame ready by drawing it unseen, two for each refresh of the screen */
  async warm(g: CanvasRenderingContext2D, stop: AbortSignal) {
    const next = () => new Promise((r) => requestAnimationFrame(r));
    for (let r = 0; r * cols < COUNT && !stop.aborted; r++) { await this.row(r); await next(); for (let i = r * cols; i < Math.min(COUNT, (r + 1) * cols) && !stop.aborted; i++) { const a = g.globalAlpha; g.globalAlpha = 0; g.drawImage(this.frame(i)!, 0, 0, 2, 2); g.globalAlpha = a; if (i % 2) await next(); } this.rows[r]!.close(); }
  }
}
/** The whole picture the stroke starts from */
export const loadStill = () => load('/site/walk/rv-still.webp');
