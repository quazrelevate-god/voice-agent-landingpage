import { useRef } from "react";
import { AudioLines, PhoneOff, Sparkles, ClipboardList } from "lucide-react";
import { STORIES, type Story, type StoryLine } from "@/lib/stories";
import { CallPlayer } from "./CallPlayer";
import { useReveal } from "./useReveal";

/** The strip at the foot of a Maya box that says what Maya just did. */
function KeyNote({ children }: { children: string }) {
  return (
    <p
      className="mt-3 flex items-start gap-2 border-t pt-3 text-xs leading-snug"
      style={{ borderColor: "rgb(var(--accent-rgb) / 0.22)", color: "var(--accent-300)" }}
    >
      <Sparkles className="mt-[1px] h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>
        <span className="font-semibold">What Maya just did: </span>
        {children}
      </span>
    </p>
  );
}

function Line({ line }: { line: StoryLine }) {
  // The handoff summary Maya sends to a person. Full width and dashed, so it
  // reads as a note passed across rather than something said on the call.
  if (line.who === "summary") {
    return (
      <div
        className="rounded-[var(--r-field)] border border-dashed p-4"
        style={{ borderColor: "rgb(var(--accent-rgb) / 0.45)", background: "var(--accent-900)" }}
      >
        <p
          className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider"
          style={{ color: "var(--accent-300)" }}
        >
          <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
          Handoff summary
        </p>
        <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text)" }}>
          {line.text}
        </p>
        {line.note && <KeyNote>{line.note}</KeyNote>}
      </div>
    );
  }

  // Maya on the right in an orange-tinted box, with her key note at the foot.
  if (line.who === "maya") {
    return (
      <div
        className="ml-auto w-full rounded-[var(--r-panel)] rounded-tr-sm border p-4 sm:max-w-[92%] sm:p-5"
        style={{ borderColor: "rgb(var(--accent-rgb) / 0.3)", background: "var(--accent-900)" }}
      >
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-6 w-6 items-center justify-center rounded-full"
            style={{ background: "var(--accent-700)", color: "var(--text)" }}
            aria-hidden="true"
          >
            <AudioLines className="h-3.5 w-3.5" />
          </span>
          <span
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: "var(--accent-300)" }}
          >
            Maya
          </span>
        </div>
        <p
          className="mt-2.5 text-sm leading-relaxed sm:text-[0.9375rem]"
          style={{ color: "var(--text)" }}
        >
          {line.text}
        </p>
        {line.note && <KeyNote>{line.note}</KeyNote>}
      </div>
    );
  }

  // The caller on the left in a plain box.
  return (
    <div
      className="w-full rounded-[var(--r-panel)] rounded-tl-sm border p-4 sm:max-w-[80%] sm:p-5"
      style={{ borderColor: "var(--line)", background: "var(--surface-2)" }}
    >
      <p
        className="text-[11px] font-semibold uppercase tracking-wider"
        style={{ color: "var(--text-faint)" }}
      >
        Caller
      </p>
      <p
        className="mt-1.5 text-sm leading-relaxed sm:text-[0.9375rem]"
        style={{ color: "var(--text-muted)" }}
      >
        {line.text}
      </p>
    </div>
  );
}

function StoryCard({ story, index }: { story: Story; index: number }) {
  return (
    <article
      data-reveal
      id={`story-${story.id}`}
      className="grid gap-5 lg:grid-cols-[11rem_1fr] lg:gap-10"
    >
      {/* Clock stamp. Sticks while its story scrolls past on desktop. */}
      <div className="lg:sticky lg:top-8 lg:self-start">
        <p className="eyebrow" style={{ color: "var(--text-faint)" }}>
          Story {index + 1} of {STORIES.length}
        </p>
        <p
          className="mt-2 text-3xl tabular-nums sm:text-4xl"
          style={{ color: "var(--text)", fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
        >
          {story.time}
        </p>
      </div>

      <div
        className="glow-frame rounded-[var(--r-panel)] border p-6 sm:p-8"
        style={{ borderColor: "var(--line)", background: "var(--surface)" }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-2xl sm:text-3xl" style={{ color: "var(--text)" }}>
            {story.title}
          </h3>
          <span
            className="rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider"
            style={{ borderColor: "var(--line-strong)", color: "var(--text-muted)" }}
          >
            Example call
          </span>
        </div>
        <p className="mt-3 max-w-xl text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
          {story.situation}
        </p>

        <div className="mt-6">
          {story.lines ? (
            <div
              className="flex flex-col gap-3 rounded-[var(--r-field)] border p-4 sm:p-5"
              style={{ borderColor: "var(--line)", background: "var(--bg)" }}
            >
              {story.lines.map((line, i) => (
                <Line key={i} line={line} />
              ))}
            </div>
          ) : (
            <CallPlayer />
          )}
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <div
            className="rounded-[var(--r-field)] border p-4"
            style={{ borderColor: "var(--line)", background: "var(--bg)" }}
          >
            <p
              className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: "var(--text-faint)" }}
            >
              <PhoneOff className="h-3.5 w-3.5" aria-hidden="true" />
              Without Maya
            </p>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-faint)" }}>
              {story.before}
            </p>
          </div>
          <div
            className="rounded-[var(--r-field)] border p-4"
            style={{ borderColor: "rgb(var(--accent-rgb) / 0.25)", background: "var(--accent-900)" }}
          >
            <p
              className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: "var(--accent-300)" }}
            >
              <AudioLines className="h-3.5 w-3.5" aria-hidden="true" />
              With Maya
            </p>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text)" }}>
              {story.after}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

/**
 * The stories as a plain, scrollable storyboard.
 *
 * What the server renders, and what people with reduced motion or a very short
 * window get in place of story mode.
 */
export function Stories() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section
      ref={root}
      id="stories"
      className="border-t py-24 sm:py-28"
      style={{ background: "var(--bg)", borderColor: "var(--line)" }}
    >
      <div className="mx-auto max-w-6xl px-5">
        <div data-reveal className="max-w-2xl">
          <p className="eyebrow" style={{ color: "var(--text-muted)" }}>
            Maya in action
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl" style={{ color: "var(--text)" }}>
            A day on the line with Maya.
          </h2>
          <p className="mt-4 text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Five calls, one working day. Watch for the orange notes: they point out what Maya
            just did, and why a phone menu or a tired team would not have.
          </p>
          <p className="mt-3 text-sm" style={{ color: "var(--text-faint)" }}>
            Maya is the name of the agent in these example calls. They are written to show how
            it behaves, not recordings of customers.
          </p>
        </div>

        <div className="mt-14 space-y-16 sm:space-y-20">
          {STORIES.map((s, i) => (
            <StoryCard key={s.id} story={s} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
