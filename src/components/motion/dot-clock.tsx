"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { BLEED, DotClock as Engine, makeMasks, stack, totalCols, totalRows } from "@/lib/dot-clock";

const MAX_DT = 1 / 40; // keeps the springs stable after jank
const PHONE = "(width < 40rem)"; // same as max-sm: below

/**
 * The hero countdown's digits as dots that scatter from the pointer or finger
 * and spring back; a press throws them (D-030). The loop only runs while
 * something moves. Full: digits morph. Lite: digits switch, dots still react.
 * Reduced: nothing moves, dots near the pointer only change colour.
 * Phones get two lines (DD:HH over MM:SS), so the digits can be bigger.
 * Also draws the number on the problem statement pages ("PS01").
 * Decorative: the sentence next to it carries the information.
 */
export function DotClock({ text }: { text: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const engine = useRef<{ set: (text: string) => void } | null>(null);
  const latest = useRef(text);
  const tier = useDeviceTier();
  // Only the shape matters for the layout ("00:00:00:00"), not the time.
  const shape = text.replace(/[^:]/g, "0");

  useEffect(() => {
    latest.current = text;
    engine.current?.set(text);
  }, [text]);

  useEffect(() => {
    const canvas = ref.current;
    const box = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !box || !ctx || !tier) return;

    const css = getComputedStyle(canvas);
    const color = css.color;
    const accent = css.getPropertyValue("--color-signal").trim();
    let clock: Engine | null = null;
    let masks: ReturnType<typeof makeMasks> | null = null;
    let raf = 0;
    let last = 0;
    let visible = true;
    let gone = false;
    let builtFor = 0; // box width the clock was last built for
    const phone = window.matchMedia(PHONE);
    let lines = (t: string) => t;

    const frame = (now: number) => {
      raf = 0;
      if (!clock || !visible) return;
      const dt = last ? Math.min((now - last) / 1000, MAX_DT) : 1 / 60;
      last = now;
      const active = clock.step(dt);
      clock.draw(ctx, color, accent);
      if (active) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const wake = () => {
      if (!raf && visible) raf = requestAnimationFrame(frame);
    };

    const build = () => {
      const width = box.clientWidth;
      if (!width || !masks) return;
      builtFor = width;
      lines = phone.matches ? stack : (t) => t;
      clock = new Engine(lines(shape), width, masks, tier !== "reduced");
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(clock.width * dpr);
      canvas.height = Math.round(clock.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      clock.setText(lines(latest.current), false);
      clock.draw(ctx, color, accent);
    };

    // The dots are sampled from the mono font, so it has to be there first.
    void document.fonts
      .load(`500 48px ${css.fontFamily}`, "0")
      .catch(() => undefined)
      .then(() => {
        if (gone) return;
        masks = makeMasks("0123456789:–PS", css.fontFamily);
        build();
      });

    engine.current = {
      set: (next) => {
        clock?.setText(lines(next), tier === "full" && visible && !document.hidden);
        wake();
      },
    };

    let timer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer);
      // Also fires once on observe: a needless rebuild would drop the pointer and
      // any dots in flight just after load.
      if (box.clientWidth !== builtFor) timer = window.setTimeout(build, 150);
    });
    ro.observe(box);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    io.observe(canvas);

    const at = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top] as const;
    };
    const onMove = (e: PointerEvent) => {
      clock?.setPointer(...at(e));
      wake();
    };
    const onDown = (e: PointerEvent) => {
      clock?.setPointer(...at(e));
      clock?.press(...at(e));
      wake();
    };
    const onLeave = () => {
      clock?.clearPointer();
      wake();
    };
    canvas.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("pointerdown", onDown, { passive: true });
    // A lifted finger fires pointerleave; a drag that turns into a scroll, pointercancel.
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointercancel", onLeave);

    return () => {
      gone = true;
      engine.current = null;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointercancel", onLeave);
    };
  }, [tier, shape]);

  // The box has the digits' size from the server render on (no layout shift);
  // the canvas overhangs it so scattered dots aren't cut off.
  const two = stack(shape);
  const size = {
    "--c1": totalCols(shape),
    "--r1": totalRows(shape),
    "--c2": totalCols(two),
    "--r2": totalRows(two),
    aspectRatio: "var(--cols) / var(--rows)",
  } as CSSProperties;
  return (
    <div
      data-dot-clock
      data-value={text}
      className="relative w-full [--cols:var(--c1)] [--rows:var(--r1)] max-sm:[--cols:var(--c2)] max-sm:[--rows:var(--r2)]"
      style={size}
    >
      <canvas
        ref={ref}
        className="absolute max-w-none touch-pan-y font-mono text-text"
        style={{
          left: `calc(${-BLEED} / var(--cols) * 100%)`,
          top: `calc(${-BLEED} / var(--rows) * 100%)`,
          width: `calc((var(--cols) + ${BLEED * 2}) / var(--cols) * 100%)`,
          height: `calc((var(--rows) + ${BLEED * 2}) / var(--rows) * 100%)`,
        }}
      />
    </div>
  );
}
