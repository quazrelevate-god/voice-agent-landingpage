import { useRef } from "react";
import { PhoneIncoming, ListChecks, MessageCircleReply, CalendarCheck, UserRoundCheck, FileText } from "lucide-react";
import { useReveal } from "./useReveal";

const DOES = [
  { icon: PhoneIncoming, title: "Answers every call", body: "Including overflow when your team is busy and everything after closing time." },
  { icon: ListChecks, title: "Qualifies before it pitches", body: "It asks the questions your closer would ask, in the order they would ask them." },
  { icon: MessageCircleReply, title: "Handles the objection", body: "Price, timeline, warranty, can we meet. The five questions, answered every time." },
  { icon: CalendarCheck, title: "Books the meeting", body: "The lead is booked before they put the phone down." },
  { icon: UserRoundCheck, title: "Hands off to a person", body: "It knows where to stop, and passes the call on with a summary." },
  { icon: FileText, title: "Transcribes every call", body: "Reviewed with you, so what it fumbled on Monday is handled on Friday." },
];

export function WhatItDoes() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section
      ref={root}
      id="what-it-does"
      className="border-t py-24 sm:py-28"
      style={{ background: "var(--bg)", borderColor: "var(--line)" }}
    >
      <div className="mx-auto max-w-6xl px-5">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <div data-reveal>
            <p className="eyebrow" style={{ color: "var(--text-muted)" }}>
              What it does
            </p>
            <h2 className="mt-3 max-w-md text-3xl sm:text-4xl" style={{ color: "var(--text)" }}>
              It answers your line the way a good closer would.
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
              An AI voice agent from Quazr Elevate. Your callers get a conversation,
              not a phone menu.
            </p>
            <p
              className="mt-6 max-w-md rounded-[var(--r-field)] border p-4 text-sm leading-relaxed"
              style={{ borderColor: "rgb(var(--accent-rgb) / 0.25)", background: "var(--accent-900)", color: "var(--text)" }}
            >
              <span className="font-semibold" style={{ color: "var(--accent-300)" }}>
                One rule, always:{" "}
              </span>
              if a caller asks whether they are talking to a person, the agent says it is an
              assistant.
            </p>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2">
            {DOES.map((d) => (
              <li
                key={d.title}
                data-reveal
                className="rounded-[var(--r-panel)] border p-5"
                style={{ borderColor: "var(--line)", background: "var(--surface)" }}
              >
                <d.icon className="h-5 w-5" style={{ color: "var(--accent-300)" }} aria-hidden="true" />
                <p className="mt-3 text-base font-semibold" style={{ color: "var(--text)" }}>
                  {d.title}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {d.body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
