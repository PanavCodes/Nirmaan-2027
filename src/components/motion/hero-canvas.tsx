"use client";

import { useEffect, useRef } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { NodeGraph, USER_LIFE, withAlpha, type GraphColors } from "@/lib/node-graph";

const MAX_DT = 1 / 20; // clamp after jank/tab switches so nothing teleports

/** Tier-aware node count (DESIGN §5.2): 14–22 by width, lite 8. */
function nodeCount(tier: "full" | "lite" | "reduced", width: number) {
  if (tier === "lite") return 8;
  return Math.round(14 + 8 * Math.min(1, Math.max(0, (width - 360) / (1440 - 360))));
}

/** Palette from the design tokens (no hex in components). */
function readColors(): GraphColors {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string) => css.getPropertyValue(name).trim();
  const blueprint = v("--color-blueprint");
  return {
    wire: blueprint,
    node: withAlpha(blueprint, 0.75),
    nodeFill: v("--color-ink-2"),
    packet: v("--color-paper"),
    trigger: v("--color-signal"),
  };
}

/** Text counts as background: on phones it fills most of the hero.
 *  The countdown has its own reaction to a tap. */
function isEmptySpace(target: EventTarget | null) {
  return !(target instanceof Element && target.closest("a, button, [data-dot-clock]"));
}

/**
 * Hero node-graph canvas (DESIGN §5.2). Decorative (aria-hidden). Full tier:
 * animated with pointer attraction and tap-to-spawn; pauses off-screen (IO)
 * and in hidden tabs. Lite: a static frame that runs only while a tapped node is
 * alive. Reduced: a tapped node appears and goes without movement. DPR capped at
 * 2 (lite 1).
 * Loaded with next/dynamic `ssr: false` (ARCHITECTURE §6) via HeroCanvasLoader.
 */
export function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const tier = useDeviceTier();

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.closest("section");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx || !tier) return;

    const animate = tier === "full";
    const dprCap = tier === "lite" ? 1 : 2;
    let graph: NodeGraph | null = null;
    let raf = 0;
    let last = 0;
    let visible = true;
    let runUntil = animate ? Infinity : 0; // lite: set by a tap
    let clearTimer = 0;

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      graph = new NodeGraph(nodeCount(tier, width), readColors());
      graph.layout(width, height);
      graph.prepareSprites(dpr);
      graph.step(0);
      graph.draw(ctx);
    };

    const frame = (now: number) => {
      raf = 0;
      if (!graph || !visible || document.hidden) return;
      const dt = last ? Math.min((now - last) / 1000, MAX_DT) : 0;
      last = now;
      graph.step(dt);
      graph.draw(ctx);
      if (now < runUntil) raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (performance.now() >= runUntil || raf || !visible || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };

    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    });
    ro.observe(canvas);
    resize();

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    io.observe(canvas);
    const onVisibility = () => start();
    document.addEventListener("visibilitychange", onVisibility);

    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top] as const;
    };
    const onMove = (e: PointerEvent) => {
      if (!animate || e.pointerType !== "mouse") return; // touch: no hover attraction
      const [x, y] = local(e);
      graph?.setPointer(x, y);
    };
    const onLeave = () => graph?.clearPointer();
    const onDown = (e: PointerEvent) => {
      if (!isEmptySpace(e.target)) return;
      const [x, y] = local(e);
      graph?.spawn(x, y);
      if (tier === "full") return;
      if (tier === "lite") {
        runUntil = performance.now() + USER_LIFE * 1000;
        start();
      } else {
        graph?.step(0);
        graph?.draw(ctx);
      }
      // Also covers a lite loop that was cut short by scrolling away.
      window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(() => {
        graph?.clearUsers();
        graph?.draw(ctx);
      }, USER_LIFE * 1000 + 50);
    };
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerdown", onDown);
    start();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.clearTimeout(resizeTimer);
      window.clearTimeout(clearTimer);
      document.removeEventListener("visibilitychange", onVisibility);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown);
    };
  }, [tier]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      data-hero-canvas
      data-animated={tier === "full" ? "" : undefined}
      // Static mask: dim the graph behind the centred copy so text stays crisp.
      className="pointer-events-none absolute inset-0 size-full [mask-image:radial-gradient(ellipse_42%_40%_at_50%_50%,rgb(0_0_0/0.3),black)]"
    />
  );
}
