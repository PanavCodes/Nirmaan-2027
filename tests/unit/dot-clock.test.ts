import assert from "node:assert/strict";
import { test } from "node:test";
import { DIGIT_COLS, DOT_ROWS, DotClock, LINE_GAP, colsOf, stack, totalCols, totalRows } from "@/lib/dot-clock";

const LAYOUT = "00:00:00:00";
/** Every dot of every character fully covered; "1" is empty, to test morphing. */
const masks = new Map(
  [..."0123456789:"].map((c) => [c, new Float32Array(colsOf(c) * DOT_ROWS).fill(c === "1" ? 0 : 1)]),
);

type Dot = { x: number; y: number; r: number; color: string };
/** What each clock's canvas shows: like a real one, it keeps what isn't cleared. */
const canvases = new WeakMap<DotClock, Dot[]>();
let painted = 0; // dots drawn by the last draw()
function dots(clock: DotClock): Dot[] {
  let shown = canvases.get(clock) ?? [];
  painted = 0;
  const ctx = {
    fillStyle: "",
    clearRect(x: number, y: number, w: number, h: number) {
      shown = shown.filter((d) => d.x < x || d.x > x + w || d.y < y || d.y > y + h);
    },
    beginPath() {},
    moveTo() {},
    fill() {},
    arc(x: number, y: number, r: number) {
      painted++;
      shown.push({ x, y, r, color: this.fillStyle });
    },
  };
  clock.draw(ctx as unknown as CanvasRenderingContext2D, "plain", "accent");
  canvases.set(clock, shown);
  return [...shown].sort((a, b) => a.y - b.y || a.x - b.x);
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

test("a tick repaints only the digit that changed, and ends up the same as a full repaint", () => {
  const clock = make();
  const total = dots(clock).length;
  clock.setText("22:22:22:21", true);
  for (let i = 0; i < 60; i++) {
    clock.step(1 / 60);
    dots(clock);
    assert.ok(painted <= DIGIT_COLS * DOT_ROWS, `painted ${painted} of ${total} dots`);
  }
  const fresh = new DotClock(LAYOUT, totalCols(LAYOUT) * 5, masks, true);
  fresh.setText("22:22:22:21", false);
  assert.deepEqual(dots(clock), dots(fresh));
});

test("two lines: the seconds sit below, and nothing is lost but the middle colon", () => {
  const two = stack(LAYOUT);
  assert.equal(two, "00:00\n00:00");
  assert.equal(totalCols(two), DIGIT_COLS * 4 + 6);
  assert.equal(totalRows(two), DOT_ROWS * 2 + LINE_GAP);
  const clock = new DotClock(two, totalCols(two) * 5, masks, true);
  clock.setText(stack("22:22:22:22"), false);
  const all = dots(clock);
  assert.equal(all.length, (DIGIT_COLS * 8 + 12) * DOT_ROWS);
  const ys = all.map((d) => d.y / 5 - 4);
  assert.ok(ys.every((y) => y < DOT_ROWS || y > DOT_ROWS + LINE_GAP), "a dot is in the label gap");
  assert.ok(Math.max(...all.map((d) => d.x)) < clock.width);
  assert.ok(Math.max(...all.map((d) => d.y)) < clock.height);
});

test("a changed digit morphs, the others don't", () => {
  const clock = make();
  clock.setText("22:22:22:21", true); // last digit: full → empty
  const all = dots(clock).length;
  assert.equal(clock.step(1 / 60), true);
  assert.equal(run(clock, 1), false);
  assert.equal(all - dots(clock).length, DIGIT_COLS * DOT_ROWS);
});
