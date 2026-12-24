import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

/**
 * Both percentages come from the two engagements described in Results further
 * down the page. Nothing here is invented, so nothing here needs a disclaimer.
 */
const STATS = [
  { value: 80, suffix: "%", label: "fewer calls reaching a human" },
  { value: 30, suffix: "%", label: "gain in operational efficiency" },
  { value: null, display: "Every hour", label: "answered, including after close" },
] as const;

export function TrustBar() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      // Counting up earns its place here: the number arriving is the point of
      // the section, and a static number would be read past.
      gsap.utils.toArray<HTMLElement>("[data-count]", root.current!).forEach((el) => {
        const to = Number(el.dataset.count);
        const obj = { n: 0 };
        el.textContent = "0";
        gsap.to(obj, {
          n: to,
          duration: 1.4,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
          onUpdate: () => {
            el.textContent = String(Math.round(obj.n));
          },
        });
      });

      ScrollTrigger.batch(gsap.utils.toArray<HTMLElement>("[data-stat]", root.current!), {
        start: "top 88%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, overwrite: true }),
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="border-t"
      style={{ background: "var(--bg)", borderColor: "var(--line)" }}
    >
      <div className="mx-auto grid max-w-6xl gap-px px-5 sm:grid-cols-3">
        {STATS.map((s) => (
          <div
            key={s.label}
            data-stat
            data-reveal
            className="py-10 sm:px-8 sm:first:pl-0 sm:last:pr-0"
          >
            <p className="text-3xl sm:text-4xl" style={{ color: "var(--text)" }}>
              {s.value === null ? (
                s.display
              ) : (
                <>
                  <span data-count={s.value}>{s.value}</span>
                  {s.suffix}
                </>
              )}
            </p>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-faint)" }}>
              {s.label}
            </p>
          </div>
        ))}
      </div>
      <p
        className="mx-auto max-w-6xl px-5 pb-8 text-xs"
        style={{ color: "var(--text-faint)" }}
      >
        The first two figures come from earlier Quazr Elevate engagements, described under
        Earlier work.
      </p>
    </section>
  );
}
