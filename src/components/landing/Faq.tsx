import { useRef } from "react";
import { Plus } from "lucide-react";
import { useReveal } from "./useReveal";

const QUESTIONS = [
  {
    q: "Is it a bot?",
    a: "It is an AI assistant, and it says so if a caller asks. It is built to hold a real conversation, not to pretend to be a person.",
  },
  {
    q: "What does it cost?",
    a: "It moves with your call volume. We will give you a number in the audit, once we have heard your calls, rather than quote one that is wrong.",
  },
  {
    q: "Does it work on my existing number?",
    a: "Yes. It answers on your existing number: overflow when the team is busy, everything after closing time, and the calls nobody was going to reach.",
  },
  {
    // TODO: replace with the confirmed list of supported languages.
    q: "Which languages does it speak?",
    a: "Tell us which languages your callers use. We will confirm what is possible for your line in the audit.",
  },
  {
    q: "What happens when it cannot handle a call?",
    a: "It stops and hands the call to a person, with a summary of what has already been said, so the caller never starts again.",
  },
  {
    q: "Who is it not for?",
    a: "If your call volume does not justify it, we will tell you that in the audit.",
  },
];

export function Faq() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section
      ref={root}
      id="faq"
      className="border-t py-24 sm:py-28"
      style={{ background: "var(--bg)", borderColor: "var(--line)" }}
    >
      <div className="mx-auto max-w-3xl px-5">
        <h2 data-reveal className="text-3xl sm:text-4xl" style={{ color: "var(--text)" }}>
          Questions we get asked.
        </h2>

        <div data-reveal className="mt-10 border-t" style={{ borderColor: "var(--line)" }}>
          {QUESTIONS.map((item) => (
            <details key={item.q} className="group border-b" style={{ borderColor: "var(--line)" }}>
              <summary
                className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-base font-medium [&::-webkit-details-marker]:hidden"
                style={{ color: "var(--text)" }}
              >
                {item.q}
                <Plus
                  className="h-4 w-4 shrink-0 transition-transform duration-200 group-open:rotate-45"
                  style={{ color: "var(--text-muted)" }}
                  aria-hidden="true"
                />
              </summary>
              <p
                className="max-w-2xl pb-6 text-sm leading-relaxed"
                style={{ color: "var(--text-muted)" }}
              >
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
