import { useRef } from "react";
import { MoonStar, Hourglass, Repeat2, MessageSquareOff } from "lucide-react";
import { useReveal } from "./useReveal";
import shadowBg from "@/assets/shadow-bg.jpg";

export function TheLeak() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section ref={root} className="border-t py-24 sm:py-28" style={{ background: "var(--bg)", borderColor: "var(--line)" }}>
      <div className="mx-auto max-w-6xl px-5">
        <h2
          data-reveal
          className="max-w-xl text-3xl sm:text-4xl"
          style={{ color: "var(--text)" }}
        >
          You are not short of leads. You are short of answered calls.
        </h2>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {/* Wide cell, carries the photograph so the grid is not six text boxes. */}
          <article
            data-reveal
            className="relative overflow-hidden rounded-[var(--r-panel)] border p-7 md:col-span-2 md:p-9"
            style={{ borderColor: "var(--line)" }}
          >
            <img
              src={shadowBg}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25 grayscale"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{ background: "linear-gradient(90deg, var(--bg) 10%, rgb(var(--bg-rgb) / 0.55) 100%)" }}
            />
            <div className="relative">
              <MoonStar className="h-5 w-5" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
              <p className="mt-4 text-xl font-semibold leading-snug sm:text-2xl" style={{ color: "var(--text)" }}>
                The enquiry came at 9:40 at night.
              </p>
              <p className="mt-3 max-w-md text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                By the time someone calls back at eleven the next morning, they have already
                spoken to two of your competitors.
              </p>
            </div>
          </article>

          <article
            data-reveal
            className="rounded-[var(--r-panel)] border p-7"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
          >
            <Hourglass className="h-5 w-5" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
            <p className="mt-4 text-base font-semibold" style={{ color: "var(--text)" }}>
              Hold music is a decision.
            </p>
            <p className="mt-2.5 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Every second a serious buyer waits is a second they spend reconsidering.
            </p>
          </article>

          <article
            data-reveal
            className="rounded-[var(--r-panel)] border p-7"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
          >
            <Repeat2 className="h-5 w-5" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
            <p className="mt-4 text-base font-semibold" style={{ color: "var(--text)" }}>
              Your closer answers the same five questions all day.
            </p>
            <p className="mt-2.5 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Price, timeline, warranty, who else uses it, can we meet. Then the real work starts.
            </p>
          </article>

          {/* Wide cell, tinted rather than photographed, to break the repetition. */}
          <article
            data-reveal
            className="rounded-[var(--r-panel)] border p-7 md:col-span-2 md:p-9"
            style={{
              borderColor: "var(--line)",
              background: "var(--surface-2)",
            }}
          >
            <MessageSquareOff className="h-5 w-5" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
            <p className="mt-4 text-xl font-semibold leading-snug sm:text-2xl" style={{ color: "var(--text)" }}>
              And the follow-up that everyone agreed to never happens.
            </p>
            <p className="mt-3 max-w-lg text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Not because your team is careless. Because Tuesday happened.
            </p>
          </article>
        </div>

        <p data-reveal className="mt-12 text-xl font-semibold tracking-tight sm:text-2xl" style={{ color: "var(--text-muted)" }}>
          Your phone line is your pipeline.{" "}
          <span style={{ color: "var(--text)" }}>Right now it leaks.</span>
        </p>
      </div>
    </section>
  );
}
