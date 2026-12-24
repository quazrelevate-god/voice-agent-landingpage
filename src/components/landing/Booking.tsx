import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowLeft, Check, CheckCircle2, Loader2 } from "lucide-react";
import { useReveal } from "./useReveal";
import { EVENTS, track } from "@/lib/track";

type State = "editing" | "submitting" | "done" | "error";

/**
 * The form asks in two steps.
 *
 * Step one is the two answers that decide whether an audit is worth anyone's
 * time, and they are the two a stranger gives up most readily. Names come only
 * once someone has already started, which is the point at which people finish
 * what they began rather than abandoning a wall of empty boxes.
 */
const STEP_ONE = [
  {
    name: "email",
    label: "Work email",
    type: "email",
    autoComplete: "email",
    hint: "Where the meeting link goes.",
  },
  {
    name: "calls",
    label: "Roughly how many calls do you take a week?",
    type: "text",
    autoComplete: "off",
    hint: "A rough number is fine. It decides whether this is worth doing at all.",
  },
] as const;

const STEP_TWO = [
  { name: "name", label: "Full name", type: "text", autoComplete: "name", hint: "" },
  { name: "company", label: "Company name", type: "text", autoComplete: "organization", hint: "" },
] as const;

/** What the visitor is promised, right where they decide. */
const ASSURANCES = [
  "Thirty minutes, free",
  "No pitch deck, no obligation",
  "If an agent is not worth it for your line, we will say so",
];

export function Booking() {
  const root = useRef<HTMLElement>(null);
  const [state, setState] = useState<State>("editing");
  const [step, setStep] = useState<1 | 2>(1);
  const formRef = useRef<HTMLFormElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const started = useRef(false);
  useReveal(root);

  // Send focus to the failure message so it is not missed below the fold.
  useEffect(() => {
    if (state === "error") errorRef.current?.focus();
  }, [state]);

  /** Fires once, the first time anyone types anything. */
  function onFirstInput() {
    if (started.current) return;
    started.current = true;
    track(EVENTS.bookingStart);
  }

  function toStepTwo() {
    const form = formRef.current;
    if (!form) return;
    // Only the first step's answers are checked here, so the visitor is never
    // told about a box they have not been shown yet.
    for (const f of STEP_ONE) {
      const el = form.elements.namedItem(f.name) as HTMLInputElement | null;
      if (el && !el.reportValidity()) return;
    }
    setStep(2);
    track(EVENTS.bookingStep);
    requestAnimationFrame(() => {
      (form.elements.namedItem("name") as HTMLInputElement | null)?.focus();
    });
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("submitting");
    track(EVENTS.bookingSubmit);
    try {
      // Wire this to your inbox or CRM. Until then it resolves locally so the
      // full success path is testable.
      await new Promise((r) => setTimeout(r, 700));
      setState("done");
    } catch {
      setState("error");
    }
  }

  const fieldClass =
    "w-full rounded-[var(--r-field)] border px-4 py-3 text-sm transition-colors disabled:opacity-60";
  const fieldStyle = {
    borderColor: "var(--line-strong)",
    background: "var(--bg)",
    color: "var(--text)",
  };

  return (
    <section
      ref={root}
      id="booking"
      className="relative overflow-hidden border-t py-24 sm:py-28"
      style={{ background: "var(--bg)", borderColor: "var(--line)" }}
    >
      <div className="relative z-10 mx-auto max-w-5xl px-5">
       <div
        className="cta-glow rounded-[1.75rem] border px-5 py-14 sm:px-12 sm:py-20"
        style={{ borderColor: "rgb(var(--accent-rgb) / 0.22)" }}
       >
       <div className="mx-auto max-w-xl">
        <div data-reveal className="text-center">
          <h2
            className="text-3xl sm:text-5xl"
            style={{ color: "var(--text)" }}
          >
            Thirty minutes. We listen to three of your calls.
          </h2>
          <p className="mt-4 text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Bring three recordings you are not proud of. We will tell you what an agent
            would have done differently, and whether it is worth doing at all.
          </p>
        </div>

        {state === "done" ? (
          <div
            data-reveal
            className="mt-10 rounded-[var(--r-panel)] border p-9 text-center"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            role="status"
          >
            <div
              className="mx-auto flex h-14 w-14 items-center justify-center rounded-full"
              style={{ background: "var(--accent-900)" }}
            >
              <CheckCircle2 className="h-7 w-7" style={{ color: "var(--accent-300)" }} aria-hidden="true" />
            </div>
            <h3 className="mt-5 text-2xl font-bold" style={{ color: "var(--text)" }}>
              You are booked.
            </h3>
            <p className="mx-auto mt-3 max-w-md leading-relaxed" style={{ color: "var(--text-muted)" }}>
              A link is on its way to your email. Reply to it with the three recordings
              and we will have listened before we meet.
            </p>
          </div>
        ) : (
          <form
            ref={formRef}
            onSubmit={onSubmit}
            onInput={onFirstInput}
            data-reveal
            className="mt-10 space-y-5 rounded-[var(--r-panel)] border p-7 sm:p-8"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
          >
            {/* Which of the two steps you are on. */}
            <div className="flex items-center gap-3">
              <span className="flex-1 space-y-2">
                <span className="flex gap-1.5" aria-hidden="true">
                  <span
                    className="h-[3px] flex-1 rounded-full"
                    style={{ background: "var(--accent-300)" }}
                  />
                  <span
                    className="h-[3px] flex-1 rounded-full transition-colors"
                    style={{
                      background: step === 2 ? "var(--accent-300)" : "rgb(var(--text-rgb) / 0.16)",
                    }}
                  />
                </span>
              </span>
              <span className="eyebrow text-[11px]" style={{ color: "var(--text-faint)" }}>
                Step {step} of 2
              </span>
            </div>

            {/* Both steps stay in the form so answers survive a step back. */}
            <div hidden={step !== 1} className="space-y-5">
              {STEP_ONE.map((f) => (
                <div key={f.name}>
                  <label htmlFor={f.name} className="mb-2 block text-sm font-medium" style={{ color: "var(--text)" }}>
                    {f.label}
                  </label>
                  <input
                    id={f.name}
                    name={f.name}
                    type={f.type}
                    required
                    autoComplete={f.autoComplete}
                    spellCheck={f.type === "email" ? false : undefined}
                    disabled={state === "submitting"}
                    className={fieldClass}
                    style={fieldStyle}
                  />
                  <p className="mt-1.5 text-xs" style={{ color: "var(--text-faint)" }}>
                    {f.hint}
                  </p>
                </div>
              ))}
            </div>

            <div hidden={step !== 2} className="space-y-5">
              {STEP_TWO.map((f) => (
                <div key={f.name}>
                  <label htmlFor={f.name} className="mb-2 block text-sm font-medium" style={{ color: "var(--text)" }}>
                    {f.label}
                  </label>
                  <input
                    id={f.name}
                    name={f.name}
                    type={f.type}
                    required
                    autoComplete={f.autoComplete}
                    disabled={state === "submitting"}
                    className={fieldClass}
                    style={fieldStyle}
                  />
                </div>
              ))}
            </div>

            {state === "error" && (
              <p
                ref={errorRef}
                tabIndex={-1}
                className="text-sm" style={{ color: "#ff7a7a" }}
                role="alert"
              >
                That did not go through. Email us at hello@quazrelevate.com and we will
                pick it up from there.
              </p>
            )}

            {step === 1 ? (
              <button
                type="button"
                onClick={toStepTwo}
                className="btn btn-primary w-full justify-center text-sm"
                style={{ background: "var(--accent-700)", color: "var(--text)" }}
              >
                Continue
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <div className="space-y-3">
                <button
                  type="submit"
                  disabled={state === "submitting"}
                  className="btn btn-primary w-full justify-center text-sm disabled:opacity-70"
                  style={{ background: "var(--accent-700)", color: "var(--text)" }}
                >
                  {state === "submitting" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Sending
                    </>
                  ) : (
                    <>
                      Book your audit
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  disabled={state === "submitting"}
                  className="mx-auto flex cursor-pointer items-center gap-1.5 text-xs underline-offset-4 hover:underline"
                  style={{ color: "var(--text-muted)" }}
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Back
                </button>
              </div>
            )}

            {/* What they are agreeing to, at the moment they decide. */}
            <ul className="space-y-2 pt-1">
              {ASSURANCES.map((a) => (
                <li key={a} className="flex items-start gap-2 text-xs leading-relaxed" style={{ color: "var(--text-faint)" }}>
                  <Check className="mt-[2px] h-3.5 w-3.5 shrink-0" style={{ color: "var(--accent-300)" }} aria-hidden="true" />
                  {a}
                </li>
              ))}
            </ul>
          </form>
        )}
       </div>
       </div>
      </div>
    </section>
  );
}
