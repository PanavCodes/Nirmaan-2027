"use client";

import dynamic from "next/dynamic";

/**
 * Keeps the canvas out of the server render and the initial JS (ARCHITECTURE
 * §6): `ssr: false` must be called from a client component, hence this file.
 * Without JS the hero keeps its CSS blueprint grid.
 */
export const HeroCanvasLoader = dynamic(() => import("./hero-canvas").then((m) => m.HeroCanvas), {
  ssr: false,
});
