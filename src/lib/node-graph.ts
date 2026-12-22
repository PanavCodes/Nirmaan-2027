/**
 * Hero node-graph engine (DESIGN §5.2, D-004). Pure Canvas 2D, no React.
 *
 * Hot-loop rule (T-12 done-when): `step()` and `draw()` allocate nothing —
 * every per-node/edge/packet value lives in preallocated typed arrays, colours
 * are precomputed strings, wire brightness uses `globalAlpha` (no rgba() string
 * building), and glows are pre-rendered sprites drawn with `drawImage`
 * (no `shadowBlur`). Allocation happens only in `layout()` (init/resize).
 */

export type GraphColors = { wire: string; node: string; nodeFill: string; packet: string; trigger: string };

const MAX_USER = 5; // user-spawned trigger nodes (DESIGN §5.2)
export const USER_LIFE = 6; // seconds before a user node is gone
const USER_FADE = 1.2; // seconds of fade-out at the end of its life
const USER_EDGES = 3; // each user node wires to its 3 nearest nodes
const ATTRACT_RADIUS = 160; // px
const ATTRACT_PULL = 18; // max px a node leans toward the pointer
const NODE_W = 22;
const NODE_H = 14;
const SPRITE = 32; // glow sprite size (CSS px)
const WIRE_ALPHA = 0.22;
const USER_WIRE_ALPHA = 0.75; // a visitor's own wires must stand out from the background ones

export class NodeGraph {
  readonly baseCount: number;
  private readonly total: number;
  // Node state (base nodes first, then MAX_USER user slots).
  private bx: Float32Array; // drift centre
  private by: Float32Array;
  private x: Float32Array; // rendered position
  private y: Float32Array;
  private ox: Float32Array; // eased pointer offset
  private oy: Float32Array;
  private phase: Float32Array;
  private amp: Float32Array;
  private userBorn: Float32Array; // seconds; < 0 = slot free
  // Edges: from/to node indices. Base edges, then USER_EDGES per user slot.
  private ea: Int16Array;
  private eb: Int16Array;
  private eGlow: Float32Array; // 0..1 brightness from pointer proximity
  private baseEdges = 0;
  // Packets: edge index, progress, speed. Base packets + 3 burst per user slot.
  private pe: Int16Array;
  private pt: Float32Array;
  private ps: Float32Array;
  private basePackets = 0;
  private outStart: Int16Array; // CSR adjacency of base edges by "from" node
  private outList: Int16Array;

  private width = 0;
  private height = 0;
  private time = 0;
  private pointerX = -1e5;
  private pointerY = -1e5;
  private nextUser = 0;
  private sprite: HTMLCanvasElement | null = null;
  private triggerSprite: HTMLCanvasElement | null = null;

  constructor(
    count: number,
    private colors: GraphColors,
  ) {
    this.baseCount = count;
    this.total = count + MAX_USER;
    const n = this.total;
    this.bx = new Float32Array(n);
    this.by = new Float32Array(n);
    this.x = new Float32Array(n);
    this.y = new Float32Array(n);
    this.ox = new Float32Array(n);
    this.oy = new Float32Array(n);
    this.phase = new Float32Array(n);
    this.amp = new Float32Array(n);
    this.userBorn = new Float32Array(MAX_USER).fill(-1);
    const maxEdges = count * 2 + MAX_USER * USER_EDGES;
    this.ea = new Int16Array(maxEdges);
    this.eb = new Int16Array(maxEdges);
    this.eGlow = new Float32Array(maxEdges);
    const maxPackets = count + MAX_USER * USER_EDGES;
    this.pe = new Int16Array(maxPackets).fill(-1);
    this.pt = new Float32Array(maxPackets);
    this.ps = new Float32Array(maxPackets);
    this.outStart = new Int16Array(count + 1);
    this.outList = new Int16Array(count * 2);
  }

  /** Place nodes on a jittered grid and wire them left → right like a flow. */
  layout(width: number, height: number) {
    this.width = width;
    this.height = height;
    const n = this.baseCount;
    const cols = Math.max(3, Math.round(Math.sqrt((n * width) / Math.max(height, 1))));
    const rows = Math.ceil(n / cols);
    const cw = width / cols;
    const rh = height / rows;
    for (let i = 0; i < n; i++) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      this.bx[i] = (c + 0.2 + Math.random() * 0.6) * cw;
      this.by[i] = (r + 0.2 + Math.random() * 0.6) * rh;
      this.x[i] = this.bx[i];
      this.y[i] = this.by[i];
      this.phase[i] = Math.random() * Math.PI * 2;
      this.amp[i] = 6 + Math.random() * 10;
    }

    // Each node wires to its 1–2 nearest neighbours that sit to its right.
    const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => this.bx[a] - this.bx[b]);
    let e = 0;
    const out: number[][] = Array.from({ length: n }, () => []);
    for (let k = 0; k < n; k++) {
      const a = order[k];
      const candidates = order
        .slice(k + 1)
        .map((b) => ({ b, d: Math.hypot(this.bx[b] - this.bx[a], this.by[b] - this.by[a]) }))
        .sort((p, q) => p.d - q.d)
        .slice(0, k % 3 === 0 ? 2 : 1);
      for (const { b } of candidates) {
        this.ea[e] = a;
        this.eb[e] = b;
        out[a].push(e);
        e++;
      }
    }
    this.baseEdges = e;
    let cursor = 0;
    for (let i = 0; i < n; i++) {
      this.outStart[i] = cursor;
      for (const edge of out[i]) this.outList[cursor++] = edge;
    }
    this.outStart[n] = cursor;

    this.basePackets = Math.max(3, Math.round(e * 0.6));
    for (let p = 0; p < this.pe.length; p++) this.pe[p] = -1;
    for (let p = 0; p < this.basePackets; p++) {
      this.pe[p] = Math.floor(Math.random() * e);
      this.pt[p] = Math.random();
      this.ps[p] = 0.18 + Math.random() * 0.22;
    }
    for (let u = 0; u < MAX_USER; u++) this.userBorn[u] = -1;
  }

  /** Pre-render glow dots once per DPR (D-004: sprites, not shadowBlur). */
  prepareSprites(dpr: number) {
    this.sprite = makeGlow(this.colors.packet, dpr);
    this.triggerSprite = makeGlow(this.colors.trigger, dpr);
  }

  setPointer(px: number, py: number) {
    this.pointerX = px;
    this.pointerY = py;
  }

  clearPointer() {
    this.pointerX = -1e5;
    this.pointerY = -1e5;
  }

  /** Tap/click on empty canvas: a trigger node that fires 3 packets. */
  spawn(px: number, py: number) {
    const slot = this.nextUser;
    this.nextUser = (this.nextUser + 1) % MAX_USER; // oldest slot is recycled
    const node = this.baseCount + slot;
    this.bx[node] = px;
    this.by[node] = py;
    this.x[node] = px;
    this.y[node] = py;
    this.ox[node] = 0;
    this.oy[node] = 0;
    this.amp[node] = 0;
    this.userBorn[slot] = this.time;

    // Wire to the 3 nearest base nodes (selection without allocating).
    const edge0 = this.baseEdges + slot * USER_EDGES;
    for (let k = 0; k < USER_EDGES; k++) {
      let best = -1;
      let bestD = Infinity;
      for (let i = 0; i < this.baseCount; i++) {
        let used = false;
        for (let j = 0; j < k; j++) if (this.eb[edge0 + j] === i) used = true;
        if (used) continue;
        const d = (this.bx[i] - px) ** 2 + (this.by[i] - py) ** 2;
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      this.ea[edge0 + k] = node;
      this.eb[edge0 + k] = best;
      const p = this.basePackets + slot * USER_EDGES + k;
      this.pe[p] = edge0 + k;
      this.pt[p] = -k * 0.12; // slight stagger: a burst, not a single blob
      this.ps[p] = 0.9;
    }
  }

  /** Remove visitor-made nodes at once, for the version that doesn't move. */
  clearUsers() {
    this.userBorn.fill(-1);
    this.pe.fill(-1, this.basePackets);
  }

  /** Advance the simulation by dt seconds. Allocation-free. */
  step(dt: number) {
    this.time += dt;
    const t = this.time;
    const px = this.pointerX;
    const py = this.pointerY;
    const r2 = ATTRACT_RADIUS * ATTRACT_RADIUS;
    const ease = Math.min(1, dt * 4);

    for (let i = 0; i < this.total; i++) {
      if (i >= this.baseCount && this.userBorn[i - this.baseCount] < 0) continue;
      const dx = px - this.bx[i];
      const dy = py - this.by[i];
      const d2 = dx * dx + dy * dy;
      let tx = 0;
      let ty = 0;
      if (d2 < r2) {
        const d = Math.sqrt(d2) || 1;
        const f = (1 - d / ATTRACT_RADIUS) * ATTRACT_PULL;
        tx = (dx / d) * f;
        ty = (dy / d) * f;
      }
      this.ox[i] += (tx - this.ox[i]) * ease;
      this.oy[i] += (ty - this.oy[i]) * ease;
      const a = this.amp[i];
      this.x[i] = this.bx[i] + Math.sin(t * 0.35 + this.phase[i]) * a + this.ox[i];
      this.y[i] = this.by[i] + Math.cos(t * 0.28 + this.phase[i] * 1.3) * a * 0.6 + this.oy[i];
    }

    // Expire user nodes.
    for (let u = 0; u < MAX_USER; u++) {
      if (this.userBorn[u] >= 0 && t - this.userBorn[u] > USER_LIFE) {
        this.userBorn[u] = -1;
        for (let k = 0; k < USER_EDGES; k++) this.pe[this.basePackets + u * USER_EDGES + k] = -1;
      }
    }

    // Wire glow from pointer proximity to the wire's midpoint.
    const edgeCount = this.baseEdges + MAX_USER * USER_EDGES;
    for (let e = 0; e < edgeCount; e++) {
      if (!this.edgeAlive(e)) continue;
      const mx = (this.x[this.ea[e]] + this.x[this.eb[e]]) * 0.5 - px;
      const my = (this.y[this.ea[e]] + this.y[this.eb[e]]) * 0.5 - py;
      const target = mx * mx + my * my < r2 ? 1 : 0;
      this.eGlow[e] += (target - this.eGlow[e]) * ease;
    }

    // Packets ride their wire; base packets hop to an outgoing wire at the end.
    for (let p = 0; p < this.pe.length; p++) {
      const e = this.pe[p];
      if (e < 0) continue;
      this.pt[p] += this.ps[p] * dt;
      if (this.pt[p] < 1) continue;
      if (p >= this.basePackets) {
        this.pe[p] = -1; // burst packets deliver once
        continue;
      }
      const end = this.eb[e];
      const from = this.outStart[end];
      const to = this.outStart[end + 1];
      this.pe[p] = to > from ? this.outList[from + Math.floor(Math.random() * (to - from))] : Math.floor(Math.random() * this.baseEdges);
      this.pt[p] = 0;
    }
  }

  /** Render one frame. Allocation-free. */
  draw(ctx: CanvasRenderingContext2D) {
    ctx.clearRect(0, 0, this.width, this.height);
    const edgeCount = this.baseEdges + MAX_USER * USER_EDGES;

    ctx.lineWidth = 1;
    ctx.strokeStyle = this.colors.wire;
    // Idle base wires share one path + one stroke (most of them, most frames);
    // only glowing or fading wires pay for their own stroke.
    ctx.globalAlpha = WIRE_ALPHA;
    ctx.beginPath();
    for (let e = 0; e < this.baseEdges; e++) if (this.eGlow[e] < 0.01) this.wirePath(ctx, e);
    ctx.stroke();
    for (let e = 0; e < edgeCount; e++) {
      if (!this.edgeAlive(e) || (e < this.baseEdges && this.eGlow[e] < 0.01)) continue;
      const user = e >= this.baseEdges;
      ctx.strokeStyle = user ? this.colors.trigger : this.colors.wire;
      ctx.lineWidth = user ? 1.5 : 1;
      ctx.globalAlpha = user ? USER_WIRE_ALPHA * this.edgeFade(e) : WIRE_ALPHA + this.eGlow[e] * 0.5;
      ctx.beginPath();
      this.wirePath(ctx, e);
      ctx.stroke();
    }

    // Nodes: small rounded "cards" like a workflow editor.
    // Base nodes: one path, one fill, one stroke. User nodes fade individually.
    ctx.lineWidth = 1;
    ctx.fillStyle = this.colors.nodeFill;
    ctx.strokeStyle = this.colors.node;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    for (let i = 0; i < this.baseCount; i++) {
      ctx.roundRect(this.x[i] - NODE_W / 2, this.y[i] - NODE_H / 2, NODE_W, NODE_H, 4);
    }
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = this.colors.trigger;
    ctx.lineWidth = 2;
    for (let u = 0; u < MAX_USER; u++) {
      if (this.userBorn[u] < 0) continue;
      const i = this.baseCount + u;
      ctx.globalAlpha = this.userFade(u);
      ctx.beginPath();
      ctx.roundRect(this.x[i] - NODE_W / 2, this.y[i] - NODE_H / 2, NODE_W, NODE_H, 4);
      ctx.fill();
      ctx.stroke();
    }

    // Packets: glow sprite at the bezier point.
    const half = SPRITE / 2;
    for (let p = 0; p < this.pe.length; p++) {
      const e = this.pe[p];
      const t = this.pt[p];
      if (e < 0 || t < 0) continue;
      const ax = this.x[this.ea[e]] + NODE_W / 2;
      const ay = this.y[this.ea[e]];
      const bx = this.x[this.eb[e]] - NODE_W / 2;
      const by = this.y[this.eb[e]];
      const c = Math.max(24, Math.abs(bx - ax) * 0.5);
      const u = 1 - t;
      const w0 = u * u * u;
      const w1 = 3 * u * u * t;
      const w2 = 3 * u * t * t;
      const w3 = t * t * t;
      const qx = w0 * ax + w1 * (ax + c) + w2 * (bx - c) + w3 * bx;
      const qy = w0 * ay + w1 * ay + w2 * by + w3 * by;
      const burst = p >= this.basePackets;
      const img = burst ? this.triggerSprite : this.sprite;
      if (!img) continue;
      ctx.globalAlpha = burst ? 1 : 0.85;
      ctx.drawImage(img, qx - half, qy - half, SPRITE, SPRITE);
    }
    ctx.globalAlpha = 1;
  }

  /** Adds wire e (a horizontal-tangent bezier, like a flow editor) to the current path. */
  private wirePath(ctx: CanvasRenderingContext2D, e: number) {
    const ax = this.x[this.ea[e]] + NODE_W / 2;
    const ay = this.y[this.ea[e]];
    const bx = this.x[this.eb[e]] - NODE_W / 2;
    const by = this.y[this.eb[e]];
    const c = Math.max(24, Math.abs(bx - ax) * 0.5);
    ctx.moveTo(ax, ay);
    ctx.bezierCurveTo(ax + c, ay, bx - c, by, bx, by);
  }

  private edgeAlive(e: number) {
    if (e < this.baseEdges) return true;
    return this.userBorn[Math.floor((e - this.baseEdges) / USER_EDGES)] >= 0;
  }

  private edgeFade(e: number) {
    return e < this.baseEdges ? 1 : this.userFade(Math.floor((e - this.baseEdges) / USER_EDGES));
  }

  private userFade(slot: number) {
    const left = USER_LIFE - (this.time - this.userBorn[slot]);
    return left < USER_FADE ? Math.max(0, left / USER_FADE) : 1;
  }
}

function makeGlow(color: string, dpr: number) {
  const size = Math.round(SPRITE * dpr);
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  if (!g) return c;
  const r = size / 2;
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  grad.addColorStop(0, color);
  grad.addColorStop(0.14, color);
  grad.addColorStop(0.2, withAlpha(color, 0.45));
  grad.addColorStop(1, withAlpha(color, 0));
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

/** "#rrggbb" → "rgba(r,g,b,a)". Canvas colour stops don't reliably parse color-mix(). */
export function withAlpha(hex: string, alpha: number) {
  const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})/i.exec(hex.trim());
  if (!m) return hex;
  return `rgba(${parseInt(m[1], 16)}, ${parseInt(m[2], 16)}, ${parseInt(m[3], 16)}, ${alpha})`;
}
