/**
 * Single registration point for GSAP.
 *
 * Everything here is client-only. TanStack Start renders these components on
 * the server first, so plugins are registered behind a `window` guard and no
 * GSAP call happens until a component effect runs.
 */
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin, ScrollToPlugin);

  // Unhides anything marked [data-reveal]. Done from JS so that a failed or
  // blocked bundle leaves the page readable instead of blank.
  document.documentElement.classList.add("anim-ready");
}

/** Matches the CSS `prefers-reduced-motion` guard in styles.css. */
export function prefersReducedMotion() {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** The page's house ease. Slow out, no overshoot. */
export const EASE = "power3.out";

export { gsap, useGSAP, ScrollTrigger, DrawSVGPlugin, ScrollToPlugin };
