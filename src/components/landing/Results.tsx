import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { useReveal } from "./useReveal";

const CASES = [
  {
    stat: "80%",
    statLabel: "fewer calls reaching a human",
    sector: "Field operations, 100+ engineers",
    problem:
      "Engineers on site called the support desk for the same install problems every day. The desk was the bottleneck and the customer waited.",
    built:
      "A voice-first assistant the engineer talks to from the site, hands full, no supervisor in the loop.",
  },
  {
    stat: "30%",
    statLabel: "gain in operational efficiency",
    sector: "Logistics, multi-depot",
    problem:
      "The ops team had dashboards full of numbers and no answer to the only question that mattered: what needs me right now.",
    built:
      "We rebuilt the operational view around what to do next, not what already happened.",
  },
];

export function Results() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section ref={root} id="results" className="border-t py-24 sm:py-28" style={{ background: "var(--bg)", borderColor: "var(--line)" }}>
      <div className="mx-auto max-w-5xl px-5">
        <div data-reveal className="max-w-xl">
          <p className="eyebrow" style={{ color: "var(--text-muted)" }}>
            Earlier work
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl" style={{ color: "var(--text)" }}>
            Two we can talk about.
          </h2>
          <p className="mt-4 text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Real engagements from Quazr Elevate. Neither is an inbound
            sales line, and we would rather say so than stretch them.
          </p>
        </div>

        <div className="mt-14 space-y-px">
          {CASES.map((c) => (
            <article
              key={c.stat}
              data-reveal
              className="grid gap-6 border-t py-12 lg:grid-cols-12 lg:gap-10"
              style={{ borderColor: "var(--line)" }}
            >
              <div className="lg:col-span-4">
                <p
                  className="text-5xl sm:text-6xl"
                  style={{ color: "var(--text)" }}
                >
                  {c.stat}
                </p>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {c.statLabel}
                </p>
                <p className="mt-5 text-xs" style={{ color: "var(--text-faint)" }}>
                  {c.sector}
                </p>
              </div>

              <div className="space-y-5 lg:col-span-8">
                <p className="text-base leading-relaxed" style={{ color: "var(--text)" }}>
                  {c.problem}
                </p>
                <p className="text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {c.built}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div data-reveal className="mt-14">
          <a
            href="#booking"
            className="btn btn-primary text-sm"
          >
            Book your audit
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
