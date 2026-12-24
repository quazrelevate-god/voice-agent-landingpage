import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { gsap, useGSAP, EASE, prefersReducedMotion } from "@/lib/gsap";
import { HeroCall } from "./HeroCall";
import { HeroVisual } from "./HeroVisual";
import quazrLogo from "@/assets/quazr-logo.png";

const NAV = [
  { href: "#stories", label: "Stories" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#results", label: "Earlier work" },
  { href: "#faq", label: "FAQ" },
];

/**
 * Renders each word in its own clipped wrapper so the headline can rise into
 * place a word at a time.
 *
 * Deliberately done in JSX rather than with SplitText: the plugin rewrites the
 * DOM underneath React, which makes React lose track of the nodes it thinks it
 * owns and tear the tree down on the next render.
 */
function Words({ text, className }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <span className={className}>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          className="inline-block overflow-hidden align-bottom pb-[0.12em] mb-[-0.12em]"
        >
          <span className="hero-word inline-block">
            {word}
            {i < words.length - 1 ? " " : ""}
          </span>
        </span>
      ))}
    </span>
  );
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const ghostLayer = useRef<HTMLDivElement>(null);
  const subject = useRef<HTMLDivElement>(null);
  const subjectInner = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!prefersReducedMotion()) {
        gsap
          .timeline({ defaults: { ease: EASE } })
          .from(".hero-word", { yPercent: 115, duration: 0.85, stagger: 0.045 }, 0.1)
          .from(".hero-human", { opacity: 0, y: 20, duration: 0.7 }, 0.72)
          .from(".hero-sub", { opacity: 0, y: 14, duration: 0.6 }, 0.86)
          .from(".hero-cta", { opacity: 0, y: 14, duration: 0.6 }, 0.96)
          .from(ghostLayer.current, { opacity: 0, duration: 1.2 }, 0)
          .from(subjectInner.current, { opacity: 0, y: 24, duration: 1 }, 0.15)
          .from(".hero-grid span", { opacity: 0, duration: 0.9, stagger: 0.06 }, 0.15);
      }

      const mm = gsap.matchMedia();

      // ── Scroll parallax. Off below 768px and under reduced motion.
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const track = () => ({
          trigger: root.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        });

        // The subject is the reference at 0.25x, capped at the 40px ceiling.
        // The wordmark keeps the 0.1x/0.25x ratio against that cap, which is
        // what reads as depth: the thing furthest back moves least.
        gsap.to(subject.current, { y: 40, opacity: 0.85, ease: "none", scrollTrigger: track() });
        gsap.to(ghostLayer.current, { y: 16, ease: "none", scrollTrigger: track() });
      });
    },
    { scope: root },
  );


  return (
    <section
      ref={root}
      className="relative flex min-h-[100dvh] flex-col overflow-hidden"
      style={{ background: "var(--bg)" }}
    >
      {/* (a) Hairlines dividing the hero into three columns. */}
      <div className="hero-grid" aria-hidden="true">
        <span className="v" style={{ left: "33.333%" }} />
        <span className="v" style={{ left: "66.666%" }} />
      </div>

      {/* Ember bloom behind the call. */}
      <div className="hero-glow" aria-hidden="true" />

      {/* (b) Ghost wordmark, behind the call. */}
      <div ref={ghostLayer} className="hero-ghost-layer" aria-hidden="true">
        <div className="hero-ghost-inner">
          <p className="hero-ghost">Quazr</p>
        </div>
      </div>

      {/* Floating pill nav. Fixed, so it follows the page down. The wrapper lets
          clicks through; only the pill itself takes them. */}
      <nav className="pointer-events-none fixed inset-x-0 top-4 z-40 flex justify-center px-4">
        <div
          className="pointer-events-auto flex w-full max-w-4xl items-center justify-between gap-6 rounded-full border py-2 pl-5 pr-2 backdrop-blur-xl"
          style={{ background: "rgb(var(--nav-rgb) / 0.72)", borderColor: "rgb(var(--text-rgb) / 0.14)" }}
        >
          <a href="#top" className="flex items-center" aria-label="Quazr Elevate, home">
            <img src={quazrLogo} alt="Quazr Elevate" className="h-6 w-auto" />
          </a>

          <div className="hidden items-center gap-7 text-sm sm:flex" style={{ color: "var(--text-muted)" }}>
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                className="py-2 transition-colors hover:text-[var(--text)]"
              >
                {n.label}
              </a>
            ))}
          </div>

          <a
            href="#booking"
            className="btn text-sm"
            style={{ background: "var(--text)", color: "var(--bg)", padding: "10px 18px" }}
          >
            Book your audit
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </nav>

      {/* (c) The subject: a live call, drawn rather than photographed. It sits
          in the clear upper half, above the copy in the lower band. */}
      <div ref={subject} className="hero-subject" aria-hidden="true">
        <div ref={subjectInner} className="hero-subject-inner">
          <HeroVisual />
        </div>
      </div>

      <div className="hero-scrim" aria-hidden="true" />

      {/* (d) Copy, pinned to the lower band: headline left, support right. */}
      <div className="relative z-10 flex flex-1 items-end">
        <div className="mx-auto w-full max-w-7xl px-5 pb-14">
          <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-end">
            <h1
              className="text-[clamp(2.25rem,4vw,3.6rem)]"
              style={{ color: "var(--text)" }}
            >
              <Words text="Let your AI voice agent close high tickets." className="block" />
              <span className="hero-human block" style={{ color: "var(--accent-300)" }}>
                Like a human.
              </span>
            </h1>

            <div className="lg:pb-1.5">
              <p
                className="hero-sub max-w-md text-[1.0625rem]"
                style={{ color: "var(--text-muted)", textWrap: "pretty" }}
              >
                Your callers get a conversation, not a phone menu. It qualifies, handles the
                objection, and books the meeting.
              </p>

              <div className="hero-cta mt-7">
                <div className="flex flex-wrap items-center gap-3">
                  <a href="#booking" className="btn btn-primary text-sm">
                    Book your audit
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  {/* Hearing one call settles it faster than any paragraph can. */}
                  <HeroCall />
                </div>

                <p className="hero-proof mt-5">
                  <span>
                    <i aria-hidden="true" />
                    <b>Answers on your existing number</b>
                  </span>
                  <span>
                    <i aria-hidden="true" />
                    <b>Live in four weeks</b>
                  </span>
                  <span>
                    <i aria-hidden="true" />
                    <b>Free audit, no obligation</b>
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
