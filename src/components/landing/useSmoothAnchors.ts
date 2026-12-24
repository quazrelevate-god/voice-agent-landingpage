import { useEffect } from "react";
import { gsap } from "@/lib/gsap";

/**
 * Smooth scrolling for the page's own `#section` links.
 *
 * The landing page switches CSS `scroll-behavior: smooth` off (see the story
 * mode block in styles.css): the browser easing the scroll position underneath
 * ScrollTrigger is what makes a scrubbed animation stutter. The nav links still
 * need to glide, so they are animated here instead, which ScrollTrigger follows
 * happily because it is an ordinary scroll.
 */
export function useSmoothAnchors() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute("href")!.slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;

      e.preventDefault();
      gsap.to(window, {
        scrollTo: { y: target, autoKill: true },
        duration: 0.9,
        ease: "power2.inOut",
        overwrite: true,
        onComplete: () => {
          // Keep the address bar and the back button honest.
          history.replaceState(null, "", `#${id}`);
        },
      });
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
}
