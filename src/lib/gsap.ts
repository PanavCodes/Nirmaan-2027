"use client";

/*
 * The ONLY place GSAP plugins are registered (CONSTRAINTS §3, B-000a).
 * Islands import gsap and plugins from here, never from "gsap/*" directly.
 */
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Flip } from "gsap/Flip";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { Observer } from "gsap/Observer";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(
    useGSAP,
    CustomEase,
    DrawSVGPlugin,
    Flip,
    MotionPathPlugin,
    Observer,
    ScrambleTextPlugin,
    ScrollTrigger,
    SplitText,
  );
  // DESIGN §3 easing family, matching --ease-out / --ease-in-out in tokens.css.
  CustomEase.create("nirmaan.out", "0.16,1,0.3,1");
  CustomEase.create("nirmaan.inOut", "0.65,0,0.35,1");
}

export {
  CustomEase,
  DrawSVGPlugin,
  Flip,
  gsap,
  MotionPathPlugin,
  Observer,
  ScrambleTextPlugin,
  ScrollTrigger,
  SplitText,
  useGSAP,
};
