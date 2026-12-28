"use client";

import { useEffect, useRef } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { Infinity3D } from "@/lib/infinity";
import { NodeGraph, USER_LIFE, withAlpha, type GraphColors } from "@/lib/node-graph";

const INFINITY_INTERVAL = 1 / 31; // redraw time of the infinity: just under two 60 Hz frames
const INFINITY_DPR = 1.25; // enough for smooth lines; sharper costs far more on high-resolution screens
const SKIN_DPR = 0.5;
// A device that can't keep up gets a lighter infinity, and if that isn't enough, a still one.
const SLOW_FRAME = 1 / 36;
const CHECK_FRAMES = 60;
const CHECK_AFTER = 2.5; // seconds: loading always drops frames
const MAX_DT = 1 / 20; // clamp after jank/tab switches so nothing teleports

/** Tier-aware node count (DESIGN §5.2): 14–22 by width, lite 8. */
function nodeCount(tier: "full" | "lite" | "reduced", width: number) {
  if (tier === "lite") return 8;
  return Math.round(14 + 8 * Math.min(1, Math.max(0, (width - 360) / (1440 - 360))));
}

const cssColor = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Palette from the design tokens (no hex in components). */
function readColors(): GraphColors {
  const v = cssColor;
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
 * and in hidden tabs. Lite: the same with 8 nodes and no pointer attraction; every
 * iPhone lands here, because Safari reports few cores (B-015). Reduced: a static
 * frame; a tapped node appears and goes without movement. DPR capped at 2 (lite 1).
 * Loaded with next/dynamic `ssr: false` (ARCHITECTURE §6) via HeroCanvasLoader.
 */
export function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const infinityRef = useRef<HTMLCanvasElement>(null);
  const tier = useDeviceTier();

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.closest("section");
    const ctx = canvas?.getContext("2d");
    const layer = infinityRef.current;
    const layerCtx = layer?.getContext("2d");
    if (!canvas || !host || !ctx || !layer || !layerCtx || !tier) return;

    const animate = tier !== "reduced";
    const dprCap = tier === "lite" ? 1 : 2;
    let graph: NodeGraph | null = null;
    let infinity: Infinity3D | null = null;
    let raf = 0;
    let last = 0;
    let visible = true;
    let clearTimer = 0;

    // The infinity has its own canvas behind the graph: it turns slowly, so it needs
    // fewer redraws and pixels than the graph, and the graph never has to copy it.
    const skin = document.createElement("canvas"); // the soft surface, at lower resolution
    const skinCtx = skin.getContext("2d");
    let level = 0; // 0 = normal, 1 = lighter, 2 = still
    let sinceTurn = 0;
    const turn = (dt: number) => {
      sinceTurn += dt;
      if (!infinity || (dt > 0 && (level === 2 || sinceTurn < INFINITY_INTERVAL * (level + 1)))) return;
      infinity.step(sinceTurn);
      sinceTurn = 0;
      const { clientWidth: width, clientHeight: height } = canvas;
      layerCtx.clearRect(0, 0, width, height);
      if (skinCtx) {
        skinCtx.clearRect(0, 0, width, height);
        infinity.drawSkin(skinCtx);
        layerCtx.drawImage(skin, 0, 0, width, height);
      }
      infinity.drawLines(layerCtx);
    };
    const sizeLayer = () => {
      const { clientWidth: width, clientHeight: height } = canvas;
      const scale = level ? 0.75 : Math.min(window.devicePixelRatio || 1, tier === "lite" ? 1 : INFINITY_DPR);
      layer.width = Math.round(width * scale);
      layer.height = Math.round(height * scale);
      layerCtx.setTransform(scale, 0, 0, scale, 0, 0);
      skin.width = Math.round(width * SKIN_DPR);
      skin.height = Math.round(height * SKIN_DPR);
      skinCtx?.setTransform(SKIN_DPR, 0, 0, SKIN_DPR, 0, 0);
    };
    let running = 0;
    let checkTime = 0;
    let checkCount = 0;
    const checkSpeed = (seconds: number) => {
      running += seconds;
      if (level === 2 || running < CHECK_AFTER || !seconds) return;
      checkTime += seconds;
      if (++checkCount < CHECK_FRAMES) return;
      if (checkTime / checkCount > SLOW_FRAME) {
        level++;
        layer.dataset.level = String(level);
        sizeLayer();
        turn(0);
      }
      checkTime = checkCount = 0;
    };

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      const w = Math.round(width * dpr);
      const h = Math.round(height * dpr);
      // The observer also fires once at the start: a new graph then would drop a box just added.
      if (graph && canvas.width === w && canvas.height === h) return;
      canvas.width = w;
      canvas.height = h;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const colors = readColors();
      infinity ??= new Infinity3D(tier === "lite" ? "low" : "high", colors.wire, cssColor("--color-blueprint-on-ink"));
      infinity.layout(width, height);
      sizeLayer();
      graph = new NodeGraph(nodeCount(tier, width), colors);
      graph.layout(width, height);
      graph.prepareSprites(dpr);
      graph.step(0);
      turn(0);
      graph.draw(ctx);
    };

    const frame = (now: number) => {
      raf = 0;
      if (!graph || !visible || document.hidden) return;
      const passed = last ? (now - last) / 1000 : 0;
      const dt = Math.min(passed, MAX_DT);
      last = now;
      checkSpeed(passed);
      graph.step(dt);
      turn(dt);
      graph.draw(ctx);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!animate || raf || !visible || document.hidden) return;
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
      if (tier !== "full" || e.pointerType !== "mouse") return; // touch: no hover attraction
      const [x, y] = local(e);
      graph?.setPointer(x, y);
    };
    const onLeave = () => graph?.clearPointer();
    const onDown = (e: PointerEvent) => {
      if (!isEmptySpace(e.target)) return;
      const [x, y] = local(e);
      graph?.spawn(x, y);
      if (animate) return;
      graph?.step(0);
      graph?.draw(ctx);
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

  // Both backgrounds are dimmed behind the centred copy so text stays crisp. The
  // infinity gets a veil instead of a mask: a mask is redone at every redraw.
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <canvas ref={infinityRef} data-hero-infinity className="absolute inset-0 size-full" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_42%_40%_at_50%_50%,color-mix(in_srgb,var(--color-ink)_70%,transparent),transparent)]" />
      <canvas
        ref={ref}
        aria-hidden="true"
        data-hero-canvas
        data-animated={tier === "full" || tier === "lite" ? "" : undefined}
        className="absolute inset-0 size-full [mask-image:radial-gradient(ellipse_42%_40%_at_50%_50%,rgb(0_0_0/0.3),black)]"
      />
    </div>
  );
}
