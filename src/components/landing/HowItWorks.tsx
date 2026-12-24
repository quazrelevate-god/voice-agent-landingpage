import { useRef } from "react";
import { Ear, GraduationCap, PhoneCall, TrendingUp } from "lucide-react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useReveal } from "./useReveal";

const STEPS = [
  {
    icon: Ear,
    title: "Listen",
    body: "We start with your calls, not our product. Recordings, your script, the five objections your team hears every week. That is the training material.",
  },
  {
    icon: GraduationCap,
    title: "Train",
    body: "The agent learns your pricing logic, your qualifying questions, and the exact point where it should stop and hand the call to a person.",
  },
  {
    icon: PhoneCall,
    title: "Deploy",
    body: "It answers on your existing number. Overflow when the team is busy, everything after closing time, and the calls nobody was going to reach.",
  },
  {
    icon: TrendingUp,
    title: "Improve",
    body: "Every call is transcribed and reviewed with you. What it fumbled on Monday is handled on Friday.",
  },
];

export function HowItWorks() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      // The line draws itself as you scroll because the section is describing a
      // sequence. The animation is the sequence.
      gsap.fromTo(
        ".hiw-line",
        { drawSVG: "0% 0%" },
        {
          drawSVG: "0% 100%",
          ease: "none",
          scrollTrigger: {
            trigger: ".hiw-track",
            start: "top 72%",
            end: "bottom 78%",
            scrub: 0.6,
          },
        },
      );

      gsap.utils.toArray<HTMLElement>(".hiw-node", root.current!).forEach((node) => {
        gsap.from(node, {
          scale: 0.4,
          opacity: 0,
          duration: 0.5,
          ease: "back.out(2)",
          scrollTrigger: { trigger: node, start: "top 80%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="how-it-works"
      className="theme-light rounded-t-[2rem] border-t py-24 sm:py-28"
      style={{ background: "var(--bg)", borderColor: "var(--line)" }}
    >
      <div className="mx-auto max-w-4xl px-5">
        <h2
          data-reveal
          className="max-w-xl text-3xl sm:text-4xl"
          style={{ color: "var(--text)" }}
        >
          It does not sound human by accident.
        </h2>
        <p data-reveal className="mt-4 max-w-lg text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
          Four weeks, start to live. You are in all four.
        </p>

        <div className="hiw-track relative mt-14">
          <svg
            className="pointer-events-none absolute left-[27px] top-6 bottom-10 w-[2px]"
            viewBox="0 0 2 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <line
              className="hiw-line"
              x1="1"
              y1="0"
              x2="1"
              y2="100"
              stroke="var(--accent-300)"
              strokeWidth="2"
              strokeOpacity="0.5"
            />
          </svg>

          <ol className="relative space-y-10">
            {STEPS.map((s) => (
              <li key={s.title} className="flex gap-6">
                <div
                  className="hiw-node relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-[var(--r-panel)]"
                  style={{ background: "var(--surface-2)", color: "var(--text)", border: "1px solid var(--line)" }}
                >
                  <s.icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <div data-reveal className="pt-2.5">
                  <h3 className="text-lg font-semibold" style={{ color: "var(--text)" }}>
                    {s.title}
                  </h3>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    {s.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <p data-reveal className="mt-14 text-sm" style={{ color: "var(--text-faint)" }}>
          If your call volume does not justify it, we will tell you that in the audit.
        </p>
      </div>
    </section>
  );
}
