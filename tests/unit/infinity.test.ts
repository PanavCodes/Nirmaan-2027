import assert from "node:assert/strict";
import { test } from "node:test";
import { setFlagsFromString } from "node:v8";
import { runInNewContext } from "node:vm";
import { Infinity3D } from "@/lib/infinity";

/** Records the corners it is asked to draw, without allocating. */
const box = { minX: 0, maxX: 0, minY: 0, maxY: 0 };
const point = (x: number, y: number) => {
  if (x < box.minX) box.minX = x;
  if (x > box.maxX) box.maxX = x;
  if (y < box.minY) box.minY = y;
  if (y > box.maxY) box.maxY = y;
};
const noop = () => {};
const ctx = {
  beginPath: noop, stroke: noop, fill: noop, moveTo: point, lineTo: point,
  lineWidth: 1, strokeStyle: "", fillStyle: "", globalAlpha: 1,
} as unknown as CanvasRenderingContext2D;

const widthNow = (shape: Infinity3D) => {
  box.minX = box.minY = 1e9;
  box.maxX = box.maxY = -1e9;
  shape.drawSkin(ctx);
  shape.drawLines(ctx);
  return box.maxX - box.minX;
};

test("turns: wide seen from the front, narrow from the side, and back after one turn", () => {
  const shape = new Infinity3D("high", "#6b3df5", "#a58bff");
  shape.layout(1440, 900);
  shape.step(0);
  const first = widthNow(shape);
  let min = first;
  let max = first;
  for (let i = 0; i < 220; i++) {
    shape.step(0.1);
    const w = widthNow(shape);
    min = Math.min(min, w);
    max = Math.max(max, w);
    assert.ok(Number.isFinite(w) && box.maxY - box.minY > 100);
  }
  assert.ok(max > 1000 && max < 1500, `widest ${max}`);
  assert.ok(min < max * 0.5, `narrowest ${min}`);
  assert.ok(Math.abs(widthNow(shape) - first) < 2, "same picture after a full turn");
});

test("hot loop allocates nothing per frame", () => {
  setFlagsFromString("--expose-gc");
  const gc = runInNewContext("gc") as () => void;
  const shape = new Infinity3D("high", "#6b3df5", "#a58bff");
  shape.layout(1440, 900);
  const run = (n: number) => {
    for (let i = 0; i < n; i++) {
      shape.step(1 / 60);
      shape.drawSkin(ctx);
      shape.drawLines(ctx);
    }
  };
  run(1500);
  gc();
  const before = process.memoryUsage().heapUsed;
  run(3000);
  const perFrame = (process.memoryUsage().heapUsed - before) / 3000;
  // Boxed numbers on the stub context only; an array or object per point would be tens of kilobytes.
  assert.ok(perFrame < 200, `heap grew ${perFrame.toFixed(1)} bytes/frame`);
});
