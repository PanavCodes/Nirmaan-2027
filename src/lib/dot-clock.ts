/**
 * Dot-matrix clock engine (DESIGN §5.2, D-030). Pure Canvas 2D, no React.
 *
 * Every character owns a small grid of dots; a dot's size comes from how much
 * of the glyph covers its spot. Dots are pushed away from the pointer and pulled
 * home by a spring. `step()` and `draw()` allocate nothing, and `step()` says
 * when everything is at rest so the caller can stop its loop. While digits only
 * change (no dot out of place), `draw()` repaints just those digits.
 */

export const DIGIT_COLS = 12; // dots across one digit
export const COLON_COLS = 6;
export const DOT_ROWS = 15;
/** Room around the digits for scattered dots, in dots. */
export const BLEED = 4;
/** Free rows between two lines (phones): the unit labels go there. */
export const LINE_GAP = 8;

const STIFFNESS = 170;
const DAMPING = 15; // under-critical: a slight overshoot on the way home
const REACH = 0.85; // push radius, in digit widths
const PUSH = 0.5; // how far a dot under the pointer goes, in push radii
const KICK = 9; // press impulse, in digit widths per second
const KICK_REACH = 1.5;
const MORPH_RATE = 14; // how fast a dot grows or shrinks when a digit changes
const HOT = 0.12; // heat from which a dot is drawn in the accent colour

/** Coverage (0..1) of one character, row by row. Colons are COLON_COLS wide. */
export type GlyphMask = Float32Array;

export const colsOf = (char: string) => (char === "\n" ? 0 : char === ":" ? COLON_COLS : DIGIT_COLS);
/** Width of the longest line, in dots. */
export const totalCols = (text: string) =>
  Math.max(...text.split("\n").map((line) => [...line].reduce((n, c) => n + colsOf(c), 0)));
export const totalRows = (text: string) => {
  const lines = text.split("\n").length;
  return lines * DOT_ROWS + (lines - 1) * LINE_GAP;
};
/** "DD:HH:MM:SS" as DD:HH over MM:SS. Same length, so both share one layout. Other text stays on one line. */
export const stack = (text: string) => {
  if (text.split(":").length !== 4) return text;
  const second = text.indexOf(":", text.indexOf(":") + 1);
  return `${text.slice(0, second)}\n${text.slice(second + 1)}`;
};

export class DotClock {
  readonly pitch: number;
  readonly width: number;
  readonly height: number;
  private readonly n: number;
  private hx: Float32Array; // home position
  private hy: Float32Array;
  private dx: Float32Array; // displacement from home
  private dy: Float32Array;
  private vx: Float32Array;
  private vy: Float32Array;
  private r: Float32Array; // current and target radius
  private tr: Float32Array;
  private heat: Float32Array; // 0..1: how disturbed (accent colour)
  private text = "";
  private pointerX = -1e5;
  private pointerY = -1e5;
  // What the next draw() has to repaint: everything, or only this box.
  private all = true;
  private x0 = Infinity;
  private x1 = -Infinity;
  private y0 = Infinity;
  private y1 = -Infinity;

  /** `width` is the digits' own width; the canvas adds BLEED dots on each side. */
  constructor(
    private readonly layout: string,
    width: number,
    private readonly masks: ReadonlyMap<string, GlyphMask>,
    private readonly moves: boolean,
  ) {
    const cols = totalCols(layout);
    this.pitch = width / cols;
    this.width = width + this.pitch * BLEED * 2;
    this.height = this.pitch * (totalRows(layout) + BLEED * 2);
    this.n = [...layout].reduce((n, c) => n + colsOf(c), 0) * DOT_ROWS;
    const make = () => new Float32Array(this.n);
    this.hx = make();
    this.hy = make();
    this.dx = make();
    this.dy = make();
    this.vx = make();
    this.vy = make();
    this.r = make();
    this.tr = make();
    this.heat = make();
    let i = 0;
    let x0 = BLEED;
    let y0 = BLEED;
    for (const char of layout) {
      if (char === "\n") {
        x0 = BLEED;
        y0 += DOT_ROWS + LINE_GAP;
        continue;
      }
      const c = colsOf(char);
      for (let row = 0; row < DOT_ROWS; row++)
        for (let col = 0; col < c; col++, i++) {
          this.hx[i] = (x0 + col + 0.5) * this.pitch;
          this.hy[i] = (y0 + row + 0.5) * this.pitch;
        }
      x0 += c;
    }
  }

  /** Same shape as `layout`. `morph` grows/shrinks the dots; otherwise they switch. */
  setText(text: string, morph: boolean) {
    if (text === this.text || text.length !== this.layout.length) return;
    let i = 0;
    for (let k = 0; k < text.length; k++) {
      const size = colsOf(this.layout[k]) * DOT_ROWS;
      if (text[k] !== this.text[k]) {
        const mask = this.masks.get(text[k]);
        for (let j = 0; j < size; j++) {
          const cover = mask?.[j] ?? 0;
          // Square root: a dot's area, not its radius, follows the coverage.
          const target = cover < 0.12 ? 0 : Math.sqrt(cover) * this.pitch * 0.44;
          this.tr[i + j] = target;
          if (!morph) this.r[i + j] = target;
        }
      }
      i += size;
    }
    this.text = text;
    if (!morph) this.all = true;
  }

  setPointer(x: number, y: number) {
    this.pointerX = x;
    this.pointerY = y;
  }

  clearPointer() {
    this.pointerX = -1e5;
    this.pointerY = -1e5;
  }

  /** Click/tap: throw the dots around this point outwards. */
  press(x: number, y: number) {
    if (!this.moves) return;
    const digit = this.pitch * DIGIT_COLS;
    const reach = digit * KICK_REACH;
    for (let i = 0; i < this.n; i++) {
      const ox = this.hx[i] + this.dx[i] - x;
      const oy = this.hy[i] + this.dy[i] - y;
      const d = Math.sqrt(ox * ox + oy * oy) || 1;
      if (d > reach) continue;
      const v = (1 - d / reach) * digit * KICK;
      this.vx[i] += (ox / d) * v;
      this.vy[i] += (oy / d) * v;
    }
  }

  /** Advance by dt seconds. Returns false once nothing is changing any more. */
  step(dt: number): boolean {
    const reach = this.pitch * DIGIT_COLS * REACH;
    const force = STIFFNESS * reach * PUSH;
    const grow = Math.min(1, dt * MORPH_RATE);
    const rest = this.pitch * 0.02;
    let active = false;
    for (let i = 0; i < this.n; i++) {
      const dr = this.tr[i] - this.r[i];
      if (dr !== 0) {
        if (this.hx[i] < this.x0) this.x0 = this.hx[i];
        if (this.hx[i] > this.x1) this.x1 = this.hx[i];
        if (this.hy[i] < this.y0) this.y0 = this.hy[i];
        if (this.hy[i] > this.y1) this.y1 = this.hy[i];
        if (Math.abs(dr) < rest) this.r[i] = this.tr[i];
        else {
          this.r[i] += dr * grow;
          active = true;
        }
      }
      if (this.r[i] === 0) {
        // Invisible dots don't need physics.
        if (this.dx[i] !== 0 || this.dy[i] !== 0) this.all = true;
        this.dx[i] = this.dy[i] = this.vx[i] = this.vy[i] = this.heat[i] = 0;
        continue;
      }
      const ox = this.hx[i] + this.dx[i] - this.pointerX;
      const oy = this.hy[i] + this.dy[i] - this.pointerY;
      const d2 = ox * ox + oy * oy;
      let near = 0;
      if (d2 < reach * reach) near = 1 - Math.sqrt(d2) / reach;
      if (!this.moves) {
        const hot = near > 0.35 ? 1 : 0; // colour only, no movement
        if (hot !== this.heat[i]) this.all = true;
        this.heat[i] = hot;
        continue;
      }
      if (near > 0 || this.dx[i] !== 0 || this.dy[i] !== 0 || this.vx[i] !== 0 || this.vy[i] !== 0) this.all = true;
      let ax = -STIFFNESS * this.dx[i] - DAMPING * this.vx[i];
      let ay = -STIFFNESS * this.dy[i] - DAMPING * this.vy[i];
      if (near > 0) {
        const d = Math.sqrt(d2) || 1;
        const f = near * force * 2;
        ax += (ox / d) * f;
        ay += (oy / d) * f;
      }
      this.vx[i] += ax * dt;
      this.vy[i] += ay * dt;
      this.dx[i] += this.vx[i] * dt;
      this.dy[i] += this.vy[i] * dt;
      const off = Math.abs(this.dx[i]) + Math.abs(this.dy[i]);
      const speed = Math.abs(this.vx[i]) + Math.abs(this.vy[i]);
      if (near === 0 && off < rest && speed < this.pitch * 0.2) {
        this.dx[i] = this.dy[i] = this.vx[i] = this.vy[i] = 0;
      } else if (speed > this.pitch * 0.05) active = true;
      this.heat[i] = Math.min(1, off / (this.pitch * 4));
    }
    return active;
  }

  draw(ctx: CanvasRenderingContext2D, color: string, accent: string) {
    // Dots are at most 0.44 pitch in radius, so half a pitch around their centres is
    // all they can touch, and no neighbour reaches into it.
    const half = this.pitch / 2;
    const { all, x0, x1, y0, y1 } = this;
    this.all = false;
    this.x0 = this.y0 = Infinity;
    this.x1 = this.y1 = -Infinity;
    if (all) ctx.clearRect(0, 0, this.width, this.height);
    else if (x0 <= x1) ctx.clearRect(x0 - half, y0 - half, x1 - x0 + this.pitch, y1 - y0 + this.pitch);
    else return;
    // Two paths, two fills: colour switches are what costs, not the dots.
    for (let pass = 0; pass < 2; pass++) {
      ctx.fillStyle = pass === 0 ? color : accent;
      ctx.beginPath();
      for (let i = 0; i < this.n; i++) {
        const r = this.r[i];
        if (r === 0 || this.heat[i] > HOT !== (pass === 1)) continue;
        if (!all && (this.hx[i] < x0 || this.hx[i] > x1 || this.hy[i] < y0 || this.hy[i] > y1)) continue;
        const x = this.hx[i] + this.dx[i];
        const y = this.hy[i] + this.dy[i];
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  }
}

/** Reads each character's coverage off a small scratch canvas. Runs once per mount. */
export function makeMasks(chars: string, fontFamily: string): Map<string, GlyphMask> {
  const S = 12; // scratch pixels per dot
  const masks = new Map<string, GlyphMask>();
  const canvas = document.createElement("canvas");
  canvas.width = DIGIT_COLS * S;
  canvas.height = DOT_ROWS * S;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return masks;
  for (const char of chars) {
    const w = colsOf(char) * S;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // JetBrains Mono digits are 0.73em tall: this fills the grid's height.
    const size = (DOT_ROWS * S) / 0.76;
    ctx.font = `500 ${size}px ${fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.lineWidth = S * 0.5; // slightly bolder, so strokes are two dots wide
    const y = DOT_ROWS * S * 0.98;
    ctx.fillText(char, w / 2, y);
    ctx.strokeText(char, w / 2, y);
    const { data } = ctx.getImageData(0, 0, w, canvas.height);
    const mask = new Float32Array(colsOf(char) * DOT_ROWS);
    for (let py = 0; py < canvas.height; py++)
      for (let px = 0; px < w; px++)
        mask[Math.floor(py / S) * colsOf(char) + Math.floor(px / S)] += data[(py * w + px) * 4 + 3] / 255 / (S * S);
    masks.set(char, mask);
  }
  return masks;
}
