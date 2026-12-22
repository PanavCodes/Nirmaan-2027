import assert from "node:assert/strict";
import { test } from "node:test";
import { DIGIT_COLS, DOT_ROWS, DotClock, colsOf, totalCols } from "@/lib/dot-clock";

const LAYOUT = "00:00:00:00";
/** Every dot of every character fully covered; "1" is empty, to test morphing. */
const masks = new Map(
  [..."0123456789:"].map((c) => [c, new Float32Array(colsOf(c) * DOT_ROWS).fill(c === "1" ? 0 : 1)]),
);

type Dot = { x: number; y: number; r: number; color: string };
function dots(clock: DotClock): Dot[] {
  const out: Dot[] = [];
  const ctx = {
    fillStyle: "",
    clearRect() {},
    beginPath() {},
    moveTo() {},
    fill() {},
    arc(x: number, y: number, r: number) {
      out.push({ x, y, r, color: this.fillStyle });
    },
  };
  clock.draw(ctx as unknown as CanvasRenderingContext2D, "plain", "accent");
  return out;
}
const run = (clock: DotClock, seconds: number) => {
  let active = false;
  for (let i = 0; i < seconds * 60; i++) active = clock.step(1 / 60);
  return active;
};
const make = (moves = true) => {
  const clock = new DotClock(LAYOUT, totalCols(LAYOUT) * 5, masks, moves);
  clock.setText("22:22:22:22", false);
  return clock;
};

test("at rest it reports idle, so the loop can stop", () => {
  assert.equal(make().step(1 / 60), false);
});

test("the pointer clears a hole, and the dots come back exactly", () => {
  const clock = make();
  const home = dots(clock);
  const { x, y } = home[Math.floor(home.length / 2)];
  clock.setPointer(x + 1, y + 1);
  assert.equal(clock.step(1 / 60), true);
  run(clock, 1);
  const pushed = dots(clock);
  const nearest = (all: Dot[]) => Math.min(...all.map((d) => Math.hypot(d.x - x, d.y - y)));
  assert.ok(nearest(pushed) > 5, `a dot is still ${nearest(pushed).toFixed(1)}px from the pointer`);
  assert.ok(pushed.some((d) => d.color === "accent"));
  clock.clearPointer();
  assert.equal(run(clock, 3), false, "still moving 3s after the pointer left");
  assert.deepEqual(dots(clock), home);
});

test("a press throws the dots and they settle, without ever leaving the numbers' area for good", () => {
  const clock = make();
  const home = dots(clock);
  clock.press(home[0].x + 20, home[0].y + 20);
  run(clock, 0.1);
  assert.notDeepEqual(dots(clock), home);
  assert.equal(run(clock, 3), false);
  assert.deepEqual(dots(clock), home);
});

test("without movement (reduced), dots only change colour", () => {
  const clock = make(false);
  const home = dots(clock);
  const mid = home[Math.floor(home.length / 2)];
  clock.press(mid.x, mid.y);
  clock.setPointer(mid.x, mid.y);
  assert.equal(clock.step(1 / 60), false);
  const now = dots(clock);
  const key = (d: Dot) => `${d.x},${d.y},${d.r}`;
  assert.deepEqual(now.map(key).sort(), home.map(key).sort());
  assert.ok(now.some((d) => d.color === "accent"));
});

test("a changed digit morphs, the others don't", () => {
  const clock = make();
  clock.setText("22:22:22:21", true); // last digit: full → empty
  const all = dots(clock).length;
  assert.equal(clock.step(1 / 60), true);
  assert.equal(run(clock, 1), false);
  assert.equal(all - dots(clock).length, DIGIT_COLS * DOT_ROWS);
});
