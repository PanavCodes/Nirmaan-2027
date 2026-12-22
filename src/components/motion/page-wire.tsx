"use client";

import { useRef } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { PACKET_LINE } from "@/lib/motion";

const DESKTOP = "(min-width: 1024px)";
const SAMPLE_STEP = 6; // px along the path between lookup samples
const SPUR = 28; // px of trunk the spur into a node spans (in at y-SPUR, out at y+SPUR)
const LEAD = 240; // px of trunk before the first node and after the last

type Lookup = { lens: Float32Array; ys: Float32Array; total: number };

/**
 * How far a pinned section has slid down inside its pin spacer. Without taking
 * this off, the wire's shape would depend on where the visitor had scrolled to.
 */
function pinShift(el: Element): number {
  const spacer = el.closest(".pin-spacer");
  const pinned = spacer?.firstElementChild;
  return spacer && pinned ? pinned.getBoundingClientRect().top - spacer.getBoundingClientRect().top : 0;
}

/**
 * Build the wire (in main's coordinates): a trunk down the left gutter with a
 * short spur into every node-label dot and back — like a tap into each node's
 * input port — so it never crosses text. y never decreases along the path
 * (spurs go in at y-SPUR and out at y+SPUR), so "packet at page y" maps to
 * exactly one length.
 */
function buildPath(main: HTMLElement): string | null {
  const origin = main.getBoundingClientRect();
  const dots = [...main.querySelectorAll<HTMLElement>("[data-node-label] > span:first-child")];
  if (dots.length < 2) return null;
  const pts = dots.map((dot) => {
    const r = dot.getBoundingClientRect();
    return { x: r.left + r.width / 2 - origin.left, y: r.top + r.height / 2 - origin.top - pinShift(dot) };
  });
  // Gutter: halfway between the viewport edge and the content column.
  const gx = Math.max(10, Math.min(...pts.map((p) => p.x)) / 2);
  let d = `M ${gx} ${pts[0].y - LEAD}`;
  for (const p of pts) {
    const k = (p.x - gx) * 0.6;
    d += ` L ${gx} ${p.y - SPUR}`;
    d += ` C ${gx} ${p.y}, ${p.x - k} ${p.y}, ${p.x} ${p.y}`;
    d += ` C ${p.x - k} ${p.y}, ${gx} ${p.y}, ${gx} ${p.y + SPUR}`;
  }
  d += ` L ${gx} ${pts[pts.length - 1].y + LEAD}`;
  return d;
}

/** y → length table so the packet can sit at a fixed viewport line. */
function sample(path: SVGPathElement): Lookup {
  const total = path.getTotalLength();
  const n = Math.max(2, Math.ceil(total / SAMPLE_STEP) + 1);
  const lens = new Float32Array(n);
  const ys = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const len = (total * i) / (n - 1);
    lens[i] = len;
    ys[i] = path.getPointAtLength(len).y;
  }
  return { lens, ys, total };
}

function lengthAtY(t: Lookup, y: number): number {
  let lo = 0;
  let hi = t.ys.length - 1;
  if (y <= t.ys[0]) return 0;
  if (y >= t.ys[hi]) return t.total;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (t.ys[mid] < y) lo = mid;
    else hi = mid;
  }
  const f = (y - t.ys[lo]) / (t.ys[hi] - t.ys[lo] || 1);
  return t.lens[lo] + f * (t.lens[hi] - t.lens[lo]);
}

/**
 * The signature wire + packet (DESIGN §4.2), desktop only (mobile uses the nav
 * progress wire). Full tier: the wire draws (DrawSVG) and the packet rides it
 * (MotionPath) — both driven by one paused timeline whose progress is the
 * path length at the packet line (55% of the viewport), eased with quickTo.
 * Lite/reduced: the wire is drawn complete and still, no packet.
 * Rebuilt on resize and on layout shifts (fonts, FAQ answers opening).
 */
export function PageWire() {
  const ref = useRef<SVGSVGElement>(null);
  const tier = useDeviceTier();

  useGSAP(
    () => {
      const svg = ref.current;
      const main = svg?.parentElement;
      if (!svg || !main || !tier) return;
      const path = svg.querySelector<SVGPathElement>("[data-page-wire-path]");
      const ghost = svg.querySelector<SVGPathElement>("[data-page-wire-ghost]");
      const packet = svg.querySelector<SVGGElement>("[data-page-wire-packet]");
      if (!path || !ghost || !packet) return;
      const animate = tier === "full";

      const mm = gsap.matchMedia();
      mm.add(DESKTOP, () => {
        let lookup: Lookup | null = null;
        let tl: gsap.core.Timeline | null = null;
        let setProgress: ((v: number) => void) | null = null;
        let built = "";

        const build = () => {
          const d = buildPath(main);
          if (!d) return;
          // Sampling a path this long is slow (a visible hitch), and most layout
          // shifts, like an FAQ answer opening, don't move any node (B-016).
          if (d === built) return update();
          built = d;
          path.setAttribute("d", d);
          ghost.setAttribute("d", d);
          lookup = sample(path);
          tl?.kill();
          if (!animate) {
            gsap.set(path, { drawSVG: "100%" });
            gsap.set(packet, { autoAlpha: 0 });
            return;
          }
          tl = gsap
            .timeline({ paused: true })
            .fromTo(path, { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", duration: 1 }, 0)
            .fromTo(
              packet,
              { autoAlpha: 1 },
              { motionPath: { path, align: path, alignOrigin: [0.5, 0.5] }, ease: "none", duration: 1 },
              0,
            );
          setProgress = gsap.quickTo(tl, "progress", { duration: 0.35, ease: "power3.out" });
          update(true);
        };

        const update = (immediate = false) => {
          if (!lookup || !tl || !setProgress) return;
          const mainTop = main.getBoundingClientRect().top;
          const y = window.innerHeight * PACKET_LINE - mainTop;
          const p = lengthAtY(lookup, y) / lookup.total;
          if (immediate) tl.progress(p);
          else setProgress(p);
        };

        const st = ScrollTrigger.create({
          trigger: main,
          start: "top bottom",
          end: "bottom top",
          onUpdate: () => update(),
          onRefresh: build,
        });

        let timer = 0;
        const rebuild = () => {
          window.clearTimeout(timer);
          timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
        };
        const ro = new ResizeObserver(rebuild);
        ro.observe(main);
        build();

        return () => {
          st.kill();
          tl?.kill();
          ro.disconnect();
          window.clearTimeout(timer);
        };
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [tier], revertOnUpdate: true },
  );

  return (
    <svg
      ref={ref}
      aria-hidden="true"
      data-page-wire
      className="pointer-events-none absolute inset-0 z-20 hidden size-full overflow-visible lg:block"
    >
      <defs>
        {/* Pre-rendered glow (DESIGN §4.2: radial gradient, not CSS blur). */}
        <radialGradient id="wire-packet-glow">
          <stop offset="0%" stopColor="var(--color-signal)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--color-signal)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path data-page-wire-ghost fill="none" stroke="var(--color-blueprint)" strokeOpacity="0.14" strokeWidth="1" />
      <path data-page-wire-path fill="none" stroke="var(--color-blueprint)" strokeOpacity="0.8" strokeWidth="1.5" />
      <g data-page-wire-packet className="invisible">
        <circle r="12" fill="url(#wire-packet-glow)" />
        <circle r="4" fill="var(--color-signal)" />
      </g>
    </svg>
  );
}
