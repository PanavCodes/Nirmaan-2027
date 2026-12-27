/**
 * The 3D infinity behind the hero's node graph (DESIGN §5.2, D-036). A wireframe
 * tube bent along a figure eight, turned and projected by hand on Canvas 2D (no
 * 3D library, D-004).
 *
 * Same hot-loop rule as node-graph.ts: `step()` and `draw()` allocate nothing.
 */

const TILT = 0.3; // radians: seen slightly from above, so the turn reads as depth
const START = -0.5; // opening angle, and the still frame on the reduced tier
const TURN_SECONDS = 22; // one full turn
const EASE = 0.42; // slower face-on, quicker edge-on, where the shape is hard to read
const CAMERA = 4.4; // distance in half-widths: smaller = stronger perspective
const LIFT = 0.17; // how far the two strands pass in front of each other in the middle
const SHADES = 4; // depth steps: one stroke each
const FAR_ALPHA = 0.3;
const NEAR_ALPHA = 0.95;
const BODY_ALPHA = 0.2; // violet skin on the side facing the viewer, so it reads as solid
const HIDDEN = -1; // on the far side of the tube: not drawn

export class Infinity3D {
  private readonly rings: number;
  private readonly sides: number;
  // Tube points and their outward normals, in half-widths. One ring after another.
  private readonly px: Float32Array;
  private readonly py: Float32Array;
  private readonly pz: Float32Array;
  private readonly nx: Float32Array;
  private readonly ny: Float32Array;
  private readonly nz: Float32Array;
  // The same points on screen, and how strongly each is lit (0..1).
  private readonly sx: Float32Array;
  private readonly sy: Float32Array;
  private readonly lit: Float32Array;
  private time = 0;
  private cx = 0;
  private cy = 0;
  private size = 0;

  constructor(
    detail: "high" | "low",
    private readonly wire: string,
    private readonly highlight: string,
  ) {
    this.rings = detail === "high" ? 84 : 60;
    this.sides = detail === "high" ? 10 : 8;
    const n = this.rings * this.sides;
    this.px = new Float32Array(n);
    this.py = new Float32Array(n);
    this.pz = new Float32Array(n);
    this.nx = new Float32Array(n);
    this.ny = new Float32Array(n);
    this.nz = new Float32Array(n);
    this.sx = new Float32Array(n);
    this.sy = new Float32Array(n);
    this.lit = new Float32Array(n);
    this.build();
  }

  layout(width: number, height: number) {
    this.cx = width / 2;
    this.cy = height / 2;
    // Phones: a little wider than the screen, or it would be a thin ribbon.
    this.size = Math.min(width * (width < 640 ? 0.5 : 0.39), height * 0.72);
  }

  step(dt: number) {
    this.time += dt;
    const turn = (this.time / TURN_SECONDS) * Math.PI * 2;
    const yaw = START + turn - EASE * Math.sin(2 * turn);
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosT = Math.cos(TILT);
    const sinT = Math.sin(TILT);
    for (let i = 0; i < this.px.length; i++) {
      const x = this.px[i] * cosY + this.pz[i] * sinY;
      const z0 = this.pz[i] * cosY - this.px[i] * sinY;
      const y = this.py[i] * cosT - z0 * sinT;
      const z = this.py[i] * sinT + z0 * cosT;
      const scale = (this.size * CAMERA) / (CAMERA - z);
      this.sx[i] = this.cx + x * scale;
      this.sy[i] = this.cy - y * scale;
      // Lines on the side facing the viewer are bright, those behind faint; near beats far.
      const nz0 = this.nz[i] * cosY - this.nx[i] * sinY;
      const facing = this.ny[i] * sinT + nz0 * cosT;
      this.lit[i] = facing < -0.1 ? HIDDEN : Math.min(1, Math.max(0, 0.3 + facing * 0.4 + z * 0.3));
    }
  }

  /** The violet surface. Soft, so it can be drawn small and scaled up under the lines. */
  drawSkin(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = this.wire;
    ctx.globalAlpha = BODY_ALPHA;
    // Ring by ring: cheaper than one huge path, and where the strands cross both show.
    for (let r = 0; r < this.rings; r++) {
      ctx.beginPath();
      this.addSkin(ctx, r);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawLines(ctx: CanvasRenderingContext2D) {
    ctx.lineWidth = 1;
    for (let shade = 0; shade < SHADES; shade++) {
      const f = shade / (SHADES - 1);
      ctx.strokeStyle = shade === SHADES - 1 ? this.highlight : this.wire;
      ctx.globalAlpha = FAR_ALPHA + (NEAR_ALPHA - FAR_ALPHA) * f;
      ctx.beginPath();
      for (let s = 0; s < this.sides; s++) this.addRun(ctx, shade, s, this.sides, this.rings);
      for (let r = 0; r < this.rings; r++) this.addRun(ctx, shade, r * this.sides, 1, this.sides);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  /** One closed line of `count` points; only its stretches in this shade, each as one piece. */
  private addRun(ctx: CanvasRenderingContext2D, shade: number, start: number, stride: number, count: number) {
    const { sx, sy, lit } = this;
    let open = false;
    for (let k = 0; k < count; k++) {
      const a = start + k * stride;
      const b = start + ((k + 1) % count) * stride;
      const mine = lit[a] !== HIDDEN && lit[b] !== HIDDEN && shadeOf(lit[a] + lit[b]) === shade;
      if (mine) {
        if (!open) ctx.moveTo(sx[a], sy[a]);
        ctx.lineTo(sx[b], sy[b]);
      }
      open = mine;
    }
  }

  private addSkin(ctx: CanvasRenderingContext2D, r: number) {
    const { rings, sides, sx, sy } = this;
    const next = ((r + 1) % rings) * sides;
    for (let s = 0; s < sides; s++) {
      const s1 = (s + 1) % sides;
      const a = r * sides + s;
      const b = r * sides + s1;
      const c = next + s1;
      const d = next + s;
      // Winding on screen tells which way the patch faces; the far side is skipped.
      if ((sx[c] - sx[a]) * (sy[d] - sy[b]) - (sy[c] - sy[a]) * (sx[d] - sx[b]) <= 0) continue;
      ctx.moveTo(sx[a], sy[a]);
      ctx.lineTo(sx[b], sy[b]);
      ctx.lineTo(sx[c], sy[c]);
      ctx.lineTo(sx[d], sy[d]);
    }
  }

  private build() {
    const { rings, sides } = this;
    const at = (t: number): Vec => {
      const k = 1 + Math.sin(t) ** 2;
      return [Math.cos(t) / k, (1.25 * Math.sin(t) * Math.cos(t)) / k, LIFT * Math.sin(t)];
    };
    for (let r = 0; r < rings; r++) {
      const t = (r / rings) * Math.PI * 2;
      const c = at(t);
      const ahead = at(t + 1e-3);
      const tangent = unit([ahead[0] - c[0], ahead[1] - c[1], ahead[2] - c[2]]);
      // The curve is nearly flat, so "towards the viewer" never lines up with the tangent.
      const side = unit(cross(tangent, [0, 0, 1]));
      const up = cross(side, tangent);
      const radius = 0.085 + 0.045 * Math.cos(t) ** 2; // fuller at the outer bends
      for (let s = 0; s < sides; s++) {
        const a = (s / sides) * Math.PI * 2;
        const i = r * sides + s;
        this.nx[i] = side[0] * Math.cos(a) + up[0] * Math.sin(a);
        this.ny[i] = side[1] * Math.cos(a) + up[1] * Math.sin(a);
        this.nz[i] = side[2] * Math.cos(a) + up[2] * Math.sin(a);
        this.px[i] = c[0] + this.nx[i] * radius;
        this.py[i] = c[1] + this.ny[i] * radius;
        this.pz[i] = c[2] + this.nz[i] * radius;
      }
    }
  }
}

type Vec = [number, number, number];
const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (v: Vec): Vec => {
  const l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l];
};
const shadeOf = (twoLit: number) => Math.min(SHADES - 1, Math.floor(twoLit * 0.5 * SHADES));
