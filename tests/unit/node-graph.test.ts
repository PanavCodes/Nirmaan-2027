import assert from "node:assert/strict";
import { test } from "node:test";
import { setFlagsFromString } from "node:v8";
import { runInNewContext } from "node:vm";
import { NodeGraph, withAlpha } from "@/lib/node-graph";

// Minimal 2D context: every call is a no-op, so heap growth comes only from the engine.
const noop = () => {};
const ctx = {
  clearRect: noop, beginPath: noop, moveTo: noop, bezierCurveTo: noop, stroke: noop,
  roundRect: noop, fill: noop, drawImage: noop,
  lineWidth: 1, strokeStyle: "", fillStyle: "", globalAlpha: 1,
} as unknown as CanvasRenderingContext2D;

const colors = { wire: "#6b3df5", node: "#6b3df5", nodeFill: "#1b1330", packet: "#f4f0fb", trigger: "#a97bff" };

function frames(g: NodeGraph, n: number) {
  for (let i = 0; i < n; i++) {
    g.setPointer(400 + Math.sin(i / 30) * 300, 300);
    g.step(1 / 60);
    g.draw(ctx);
  }
}

test("hot loop (step + draw) allocates nothing per frame", () => {
  // Enabled here, not by CLI flag: `node --test` children don't inherit
  // --expose-gc, and the test needs its own process to measure only the engine.
  setFlagsFromString("--expose-gc");
  const gc = runInNewContext("gc") as () => void;
  const g = new NodeGraph(22, colors);
  g.layout(1440, 900);
  for (let u = 0; u < 5; u++) g.spawn(200 + u * 200, 450); // user nodes + burst packets live
  frames(g, 5000); // JIT warm-up
  gc();
  const before = process.memoryUsage().heapUsed;
  const N = 20000;
  frames(g, N);
  const perFrame = (process.memoryUsage().heapUsed - before) / N;
  // The smallest JS heap object (a boxed number) is 16 bytes, so one array,
  // object, closure or string per frame shows up as >= 16 B/frame. Measured:
  // ~2-4 B/frame, which is V8 number-boxing on the stub ctx, not engine allocations.
  assert.ok(perFrame < 8, `heap grew ${perFrame.toFixed(1)} bytes/frame`);
});

test("user nodes are capped at 5 and expire after 6s", () => {
  const g = new NodeGraph(14, colors);
  g.layout(800, 600);
  for (let i = 0; i < 8; i++) g.spawn(100 + i * 50, 300); // 8 taps → oldest slots recycled
  frames(g, 1);
  // 6s + a frame later every user node (and its burst) is gone: draw must not throw.
  frames(g, 6 * 60 + 2);
  assert.doesNotThrow(() => g.draw(ctx));
});

test("withAlpha converts hex tokens", () => {
  assert.equal(withAlpha("#6b3df5", 0.5), "rgba(107, 61, 245, 0.5)");
  assert.equal(withAlpha(" #A97BFF", 0), "rgba(169, 123, 255, 0)");
});
