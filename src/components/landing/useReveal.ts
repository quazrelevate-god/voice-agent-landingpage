import type { RefObject } from "react";
import { gsap, useGSAP, ScrollTrigger, EASE, prefersReducedMotion } from "@/lib/gsap";

/**
 * Brings `[data-reveal]` elements inside `scope` up as they enter the viewport.
 *
 * Batched so that items landing in the same frame stagger together instead of
 * each firing its own trigger, which is what makes a grid read as one movement
 * rather than four unrelated ones.
 *
 * Elements are hidden by CSS (`.anim-ready [data-reveal]`), so if this never
 * runs the content is still visible.
 */
export function useReveal(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      if (prefersReducedMotion() || !scope.current) return;

      const items = gsap.utils.toArray<HTMLElement>("[data-reveal]", scope.current);
      if (!items.length) return;

      gsap.set(items, { y: 22 });
      ScrollTrigger.batch(items, {
        start: "top 88%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: EASE,
            overwrite: true,
          }),
      });
    },
    { scope },
  );
}
