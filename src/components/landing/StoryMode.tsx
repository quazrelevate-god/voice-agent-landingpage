import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ClipboardList, PhoneCall, PhoneOff, Play, Sparkles, Volume2, VolumeX } from "lucide-react";
import { STORIES, lineAudioSrc, localizedStory, storyLines, type Story, type StoryLine } from "@/lib/stories";
import { LANG_HAS_AUDIO, LANGUAGES, UI, type Lang, type UiText } from "@/lib/stories-i18n";
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { EVENTS, track } from "@/lib/track";
import { Stories } from "./Stories";

/**
 * Story mode.
 *
 * The stage is pinned to the screen and the day plays out as the visitor
 * scrolls. Playback follows their scroll: scroll slowly and the call unfolds
 * slowly, flick and it moves on quickly. ScrollTrigger's `scrub` puts a short
 * eased lag between the scroll position and the playhead, so even a hard flick
 * arrives as a smooth catch-up rather than a jump, and a slow drag reads as one
 * continuous motion.
 *
 * Two things matter for that to feel smooth, and both are deliberate here:
 *
 *  · Every frame of the timeline moves transforms, opacity and clip-paths
 *    only. Nothing in it changes layout. The chat column is one stack of
 *    finished lines that slides up by a transform as each line fades in, so
 *    revealing a line costs the browser no re-layout.
 *  · The page is not CSS-smooth-scrolled (see styles.css). The browser easing
 *    the scroll position underneath ScrollTrigger is what makes a scrubbed
 *    animation stutter.
 *
 * `StorySection` picks between this and the plain stacked list (`Stories`).
 * The list is what the server renders, what people with reduced motion get,
 * and what very short windows get, so the content is always reachable.
 */

const LINES_PER_BEAT = 4;
/** Viewport heights of scrolling that one beat of the day takes up. */
const SCROLL_PER_BEAT = 0.8;
/** Seconds the playhead takes to catch up with the scroll position. */
const SCRUB = 1.1;

/* ─────────────────────────── pieces of the stage ─────────────────────────── */

function KeyNote({ children, ui }: { children: string; ui: UiText }) {
  return (
    <p
      className="mt-2.5 flex items-start gap-2 border-t pt-2.5 text-xs leading-snug"
      style={{ borderColor: "rgb(var(--accent-rgb) / 0.22)", color: "var(--accent-300)" }}
    >
      <Sparkles className="mt-[1px] h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>
        <span className="font-semibold">{ui.whatAgentDid}</span>
        {children}
      </span>
    </p>
  );
}

function LineBox({ line, ui }: { line: StoryLine; ui: UiText }) {
  if (line.who === "summary") {
    return (
      <div
        className="rounded-[var(--r-field)] border border-dashed p-3.5 sm:p-4"
        style={{ borderColor: "rgb(var(--accent-rgb) / 0.45)", background: "var(--accent-900)" }}
      >
        <p
          className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider"
          style={{ color: "var(--accent-300)" }}
        >
          <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
          {ui.handoffSummary}
        </p>
        <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--text)" }}>
          {line.text}
        </p>
        {line.note && <KeyNote ui={ui}>{line.note}</KeyNote>}
      </div>
    );
  }

  if (line.who === "maya") {
    return (
      <div
        className="ml-auto w-full rounded-[var(--r-panel)] rounded-tr-sm border p-3.5 sm:max-w-[94%] sm:p-4"
        style={{ borderColor: "rgb(var(--accent-rgb) / 0.32)", background: "var(--accent-900)" }}
      >
        <div className="flex items-center gap-2">
          <span
            className="sm-av h-[1.375rem] w-[1.375rem] rounded-full"
            style={{ background: "var(--accent-700)", color: "var(--text)" }}
            aria-hidden="true"
          >
            <i />
            <i />
            <i />
          </span>
          <span
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: "var(--accent-300)" }}
          >
            {ui.agent}
          </span>
        </div>
        <p className="mt-2 text-sm leading-relaxed sm:text-[0.9375rem]" style={{ color: "var(--text)" }}>
          {line.text}
        </p>
        {line.note && <KeyNote ui={ui}>{line.note}</KeyNote>}
      </div>
    );
  }

  return (
    <div
      className="w-full rounded-[var(--r-panel)] rounded-tl-sm border p-3.5 sm:max-w-[80%] sm:p-4"
      style={{ borderColor: "var(--line)", background: "var(--surface-2)" }}
    >
      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-faint)" }}>
        {ui.caller}
      </p>
      <p className="mt-1 text-sm leading-relaxed sm:text-[0.9375rem]" style={{ color: "var(--text-muted)" }}>
        {line.text}
      </p>
    </div>
  );
}

function Pane({ index, story, lines, ui }: { index: number; story: Story; lines: StoryLine[]; ui: UiText }) {
  const [digits, ap] = story.time.split(" ");
  return (
    <div data-pane className="sm-pane" style={{ zIndex: 10 + index }}>
      <div data-left className="sm-left">
        <p className="eyebrow" style={{ color: "var(--text-faint)" }}>
          {ui.storyOf.replace("{n}", String(index + 1)).replace("{total}", String(STORIES.length))}
        </p>
        <p className="sm-clock mt-1.5 sm:mt-2">
          <span data-ct className="inline-block">
            {digits}
            <span className="sm-ap">{ap}</span>
          </span>
        </p>
        <h3 className="mt-3 text-xl leading-tight sm:text-2xl lg:mt-4 lg:text-[1.9rem]" style={{ color: "var(--text)" }}>
          {story.title}
        </h3>
        <p className="sm-sit mt-3 max-w-sm text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
          {story.situation}
        </p>
        <span
          className="mt-3 inline-block rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider lg:mt-5"
          style={{ borderColor: "var(--line-strong)", color: "var(--text-muted)" }}
        >
          {ui.exampleCall}
        </span>
      </div>

      <div className="sm-chatwrap">
        <div data-chat className="sm-chat">
          {/* One stack of finished lines. It slides up by a transform as each
              line fades in, so a reveal never re-lays-out the column. */}
          <div data-stack className="sm-stack">
            {lines.map((line, i) => (
              <div key={i} data-line>
                <div className="sm-line-in">
                  <LineBox line={line} ui={ui} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div data-ba className="sm-ba">
          <div style={{ border: "1px solid var(--line)", background: "var(--surface)" }}>
            <p
              className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: "var(--text-faint)" }}
            >
              <PhoneOff className="h-3.5 w-3.5" aria-hidden="true" />
              {ui.without}
            </p>
            <p className="mt-2 text-sm leading-relaxed lg:text-base" style={{ color: "var(--text-faint)" }}>
              {story.before}
            </p>
          </div>
          <div
            style={{
              border: "1px solid rgb(var(--accent-rgb) / 0.4)",
              background: "var(--accent-900)",
              boxShadow: "0 0 70px -20px rgb(var(--accent-rgb) / 0.6)",
            }}
          >
            <p
              className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: "var(--accent-300)" }}
            >
              <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
              {ui.with}
            </p>
            <p className="mt-2 text-sm leading-relaxed lg:text-base" style={{ color: "var(--text)" }}>
              {story.after}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────────── the stage ──────────────────────────── */

interface StageApi {
  setSound: (on: boolean) => void;
  goTo: (chapter: number) => void;
  skip: () => void;
}

/** Splits n lines into the fewest groups of at most LINES_PER_BEAT, evenly. */
function chunk(indices: number[]): number[][] {
  if (indices.length === 0) return [];
  const groups = Math.ceil(indices.length / LINES_PER_BEAT);
  const size = Math.ceil(indices.length / groups);
  const out: number[][] = [];
  for (let i = 0; i < indices.length; i += size) out.push(indices.slice(i, i + size));
  return out;
}

function StoryStage({ lang, replay, onSeen }: { lang: Lang; replay: boolean; onSeen: () => void }) {
  const root = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const [soundOn, setSoundOn] = useState(false);
  const api = useRef<StageApi>({ setSound: () => {}, goTo: () => {}, skip: () => {} });
  const ui = UI[lang];
  const hasAudio = LANG_HAS_AUDIO[lang];
  const data = useMemo(
    () =>
      STORIES.map((s) => {
        const story = localizedStory(s, lang);
        return { story, lines: storyLines(story) };
      }),
    [lang],
  );
  // Held in a ref so the timeline below is never rebuilt just to see a new
  // copy of the callback.
  const seenCb = useRef(onSeen);
  seenCb.current = onSeen;

  useGSAP(
    () => {
      const rootEl = root.current;
      const stage = stageRef.current;
      if (!rootEl || !stage) return;
      const q = gsap.utils.selector(rootEl);
      const one = (sel: string) => q(sel)[0] as HTMLElement;

      ScrollTrigger.config({ ignoreMobileResize: true });

      const panes = q("[data-pane]") as HTMLElement[];
      const lineEls = panes.map((p) => Array.from(p.querySelectorAll<HTMLElement>("[data-line]")));
      const stacks = panes.map((p) => p.querySelector("[data-stack]") as HTMLElement);
      const chats = panes.map((p) => p.querySelector("[data-chat]") as HTMLElement);
      const layer = one('[data-sm="layer"]');
      const intro = one('[data-sm="intro"]');
      const ringUi = one('[data-sm="ringui"]');
      const glow = one('[data-sm="glow"]');
      const sweep = one('[data-sm="sweep"]');
      const rail = one('[data-sm="rail"]');
      const hudx = one('[data-sm="hudx"]');
      const dots = q("[data-dot]") as HTMLElement[];

      /**
       * Where the chat stack sits once `n` lines have been read out: far enough
       * up that the bottom of line n-1 rests on the bottom of the chat box.
       * Measured, never cached, so a resize or a font swap re-reads it (the
       * ScrollTrigger below invalidates on refresh, which re-runs these).
       */
      const stackY = (ch: number, n: number) => {
        let h = 0;
        for (let i = 0; i < n; i++) h += lineEls[ch][i].offsetHeight;
        return chats[ch].clientHeight - h;
      };

      // ── resting states. Every tween below has explicit from/to values and
      //    immediateRender:false, so this is what the page looks like at rest.
      const CIRCLE_SHUT = "circle(0vmax at 50% 50%)";
      const CIRCLE_OPEN = "circle(75vmax at 50% 50%)";
      gsap.set(layer, { clipPath: CIRCLE_SHUT });
      gsap.set(intro, { clipPath: CIRCLE_OPEN });
      gsap.set(panes.slice(1), { xPercent: 100 });
      lineEls.flat().forEach((w) => gsap.set(w.querySelector(".sm-line-in"), { opacity: 0 }));
      panes.forEach((p) => gsap.set(p.querySelector("[data-ba]"), { autoAlpha: 0 }));
      gsap.set([rail, hudx, glow, sweep, ringUi], { opacity: 0 });
      gsap.set(glow, { xPercent: -50, yPercent: -50, x: "22vw", y: "88vh" });

      const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
      const ft = (
        target: gsap.TweenTarget,
        from: gsap.TweenVars,
        to: gsap.TweenVars,
        at: number,
      ) => tl.fromTo(target, from, { ...to, immediateRender: false }, at);

      // Each stack's resting place lives in the timeline, so a refresh
      // re-measures it along with everything else.
      stacks.forEach((s, ch) => tl.set(s, { y: () => stackY(ch, 0) }, 0));

      const sched: { at: number; ch: number; li: number; src: string | null }[] = [];
      const chStart: number[] = [];
      const chBeat: number[] = [];
      const GLOW = [
        { x: "22vw", y: "88vh", opacity: 0.34 },
        { x: "42vw", y: "82vh", opacity: 0.46 },
        { x: "70vw", y: "72vh", opacity: 0.55 },
        { x: "62vw", y: "60vh", opacity: 0.5 },
        { x: "30vw", y: "66vh", opacity: 0.4 },
      ];

      const reveal = (ch: number, li: number, at: number, dur: number) => {
        const box = lineEls[ch][li].querySelector(".sm-line-in");
        ft(
          stacks[ch],
          { y: () => stackY(ch, li) },
          { y: () => stackY(ch, li + 1), duration: dur, ease: "power2.out" },
          at,
        );
        ft(box, { opacity: 0, y: 16, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: dur, ease: "power2.out" }, at);
        const line = data[ch].lines[li];
        sched.push({
          at,
          ch,
          li,
          src: line.who === "summary" ? null : lineAudioSrc(data[ch].story.id, li, lang),
        });
      };
      const spread = (ch: number, idx: number[], from: number, to: number) => {
        const step = (to - from) / idx.length;
        idx.forEach((li, n) => reveal(ch, li, from + n * step, Math.min(step * 0.92, 0.3)));
      };
      const leftOf = (ch: number) => Array.from(panes[ch].querySelector("[data-left]")!.children);
      const ctOf = (ch: number) => panes[ch].querySelector("[data-ct]");
      const baOf = (ch: number) => panes[ch].querySelector("[data-ba]") as HTMLElement;

      const endOfChapter = (ch: number, at: number) => {
        const ba = baOf(ch);
        ft(chats[ch], { opacity: 1, y: 0 }, { opacity: 0, y: -24, duration: 0.3, ease: "power2.in" }, at + 0.05);
        ft(ba, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.02 }, at + 0.3);
        ft(ba.children[0], { x: -50, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: "power2.out" }, at + 0.32);
        ft(ba.children[1], { x: 50, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: "power2.out" }, at + 0.42);
      };

      let pos = 0;

      // ── beat 0 → 1: the title shrinks into an incoming call, which opens on story 1.
      ft(intro, { clipPath: CIRCLE_OPEN }, { clipPath: CIRCLE_SHUT, duration: 0.32, ease: "power2.inOut" }, 0.08);
      tl.set(intro, { autoAlpha: 0 }, 0.42);
      ft(ringUi, { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.32);
      ft(ringUi, { opacity: 1 }, { opacity: 0, duration: 0.1 }, 0.58);
      ft(layer, { clipPath: CIRCLE_SHUT }, { clipPath: CIRCLE_OPEN, duration: 0.32, ease: "power2.inOut" }, 0.62);
      ft([rail, hudx], { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.62);
      ft(glow, { opacity: 0 }, { opacity: GLOW[0].opacity, duration: 0.4, ease: "power2.inOut" }, 0.6);
      ft(leftOf(0), { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, stagger: 0.05, ease: "power2.out" }, 0.7);
      ft(ctOf(0), { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.22, ease: "power2.out" }, 0.72);
      chStart.push(0.55);
      reveal(0, 0, 0.86, 0.14); // Maya picks up as the story opens
      pos = 1;
      chBeat.push(pos);

      data.forEach(({ lines }, ch) => {
        const rest = lines.map((_, i) => i).slice(ch === 0 ? 1 : 0);
        const groups = chunk(rest);

        if (ch > 0) {
          // Sweep the next call in: an orange line wipes across and the clock moves on.
          const p0 = pos;
          chStart.push(p0 + 0.25);
          chBeat.push(p0 + 1);
          // The two calls travel together, like one filmstrip pulled across.
          // They meet along a single moving seam and never sit side by side
          // half-drawn, which is what made the next call show through before.
          tl.set(sweep, { opacity: 1 }, p0);
          ft(sweep, { x: "100vw" }, { x: "0vw", duration: 0.5, ease: "power2.inOut" }, p0);
          tl.set(sweep, { opacity: 0 }, p0 + 0.5);
          ft(panes[ch], { xPercent: 100 }, { xPercent: 0, duration: 0.5, ease: "power2.inOut" }, p0);
          ft(panes[ch - 1], { xPercent: 0 }, { xPercent: -100, duration: 0.5, ease: "power2.inOut" }, p0);
          ft(leftOf(ch), { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.28, stagger: 0.05, ease: "power2.out" }, p0 + 0.3);
          ft(ctOf(ch), { yPercent: 80, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.28, ease: "power2.out" }, p0 + 0.32);
          const g = GLOW[ch];
          tl.to(glow, { x: g.x, y: g.y, opacity: g.opacity, duration: 0.55, ease: "power2.inOut" }, p0);
        }

        groups.forEach((group, gi) => {
          const from = ch > 0 && gi === 0 ? pos + 0.55 : pos + 0.08;
          spread(ch, group, from, pos + 0.95);
          pos += 1;
        });

        endOfChapter(ch, pos);
        pos += 1;
      });

      // The controls bow out at the very end of the last beat, so they are not
      // still inviting a scroll as the stage leaves. Nothing else happens here:
      // the pin releases and the next section comes up underneath, the way any
      // two sections meet.
      ft(rail, { opacity: 1 }, { opacity: 0, duration: 0.1 }, pos - 0.12);
      ft(hudx, { opacity: 1 }, { opacity: 0, duration: 0.1 }, pos - 0.12);
      const total = pos;
      tl.to({}, { duration: 0.001 }, total - 0.001);

      // ── audio (placeholder voices; each line has its own clip) ─────────────
      const audio = { el: null as HTMLAudioElement | null, queue: [] as string[], on: false };
      const stopAudio = () => {
        audio.queue = [];
        if (audio.el) {
          audio.el.pause();
          audio.el.removeAttribute("src");
          audio.el.load();
        }
      };
      const playNext = () => {
        if (!audio.on) return;
        const src = audio.queue.shift();
        if (!src) return;
        if (!audio.el) {
          audio.el = new Audio();
          audio.el.addEventListener("ended", playNext);
          audio.el.addEventListener("error", playNext);
        }
        audio.el.src = src;
        audio.el.play().catch(() => playNext());
      };
      const enqueue = (src: string | null) => {
        if (!src || !audio.on) return;
        audio.queue.push(src);
        if (!audio.el || audio.el.paused || audio.el.ended) playNext();
      };

      // ── keeps the rail, counter, speaking bars and audio in step ───────────
      let lastRevealed = -1;
      let lastChapter = -1;
      let liveEl: HTMLElement | null = null;
      const chapterAt = (t: number) => {
        let c = 0;
        chStart.forEach((s, i) => {
          if (t >= s) c = i;
        });
        return c;
      };
      const sync = (t: number) => {
        const ch = chapterAt(t);
        if (ch !== lastChapter) {
          lastChapter = ch;
          dots.forEach((d, i) => d.setAttribute("data-s", i < ch ? "done" : i === ch ? "on" : "todo"));
          if (counterRef.current) counterRef.current.textContent = `${ch + 1} / ${STORIES.length}`;
          track(EVENTS.storyReached, { story: ch + 1, id: data[ch].story.id });
        }
        let revealed = -1;
        for (let i = 0; i < sched.length; i++) if (sched[i].at <= t) revealed = i;
        if (revealed !== lastRevealed) {
          if (revealed < lastRevealed) {
            stopAudio(); // scrolled back: drop whatever was mid-sentence
          } else if (revealed - lastRevealed <= 2) {
            for (let i = lastRevealed + 1; i <= revealed; i++) enqueue(sched[i].src);
          } else if (revealed >= 0) {
            stopAudio(); // raced past several lines: only voice where we landed
            enqueue(sched[revealed].src);
          }
          lastRevealed = revealed;
          liveEl?.classList.remove("is-live");
          liveEl = null;
          if (revealed >= 0) {
            const s = sched[revealed];
            const el = lineEls[s.ch][s.li];
            if (data[s.ch].lines[s.li].who === "maya") {
              el.classList.add("is-live");
              liveEl = el;
            }
          }
        }
      };

      // ── scroll drives the playhead ────────────────────────────────────────
      const st = ScrollTrigger.create({
        trigger: stage,
        start: "top top",
        end: () => `+=${Math.round(window.innerHeight * SCROLL_PER_BEAT * total)}`,
        pin: true,
        anticipatePin: 1,
        // A number, not `true`: the playhead eases toward the scroll position
        // over this many seconds instead of snapping to it frame by frame.
        // That is what turns a hard flick into a smooth catch-up.
        scrub: SCRUB,
        animation: tl,
        invalidateOnRefresh: true,
        fastScrollEnd: false,
        onUpdate: (self) => {
          sync(self.progress * total);
          // Reaching the end counts as having watched the day. After this the
          // section folds itself away rather than catching the visitor again.
          if (self.progress > 0.995) seenCb.current();
        },
        onLeave: stopAudio,
        onLeaveBack: stopAudio,
      });

      const scrollToBeat = (beat: number) => {
        const y = st.start + (beat / total) * (st.end - st.start);
        gsap.to(window, { scrollTo: { y, autoKill: true }, duration: 0.9, ease: "power2.inOut", overwrite: true });
      };

      // The stacked list this replaced was taller, so every trigger below it
      // was measured against a layout that no longer exists.
      const raf = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        // Started again from the button: carry the visitor into it.
        if (replay) scrollToBeat(0);
      });

      // The first frame of a clip-path or a newly painted box costs the browser
      // a raster it has never done before, which lands as a dropped frame right
      // where the visitor starts scrolling. Playing the whole timeline through
      // once while the stage is still off-screen pays that cost up front.
      let warm = 0;
      const warmUp = () => {
        for (let i = 1; i <= 16; i++) tl.time((i / 16) * total, true);
        tl.time(0, true);
        lastRevealed = -1;
        lastChapter = -1;
      };
      if (typeof requestIdleCallback === "function") {
        warm = requestIdleCallback(warmUp, { timeout: 2000 }) as unknown as number;
      } else {
        warm = window.setTimeout(warmUp, 600);
      }

      api.current = {
        setSound: (on) => {
          audio.on = on;
          if (!on) stopAudio();
          else if (lastRevealed >= 0) enqueue(sched[lastRevealed].src);
        },
        goTo: (c) => scrollToBeat(chBeat[c] ?? 1),
        skip: () => {
          // Asking to leave counts the same as watching it through: the
          // visitor has made their decision about this section.
          seenCb.current();
          gsap.to(window, {
            scrollTo: { y: st.end + 2, autoKill: true },
            duration: 0.9,
            ease: "power2.inOut",
            overwrite: true,
          });
        },
      };

      return () => {
        cancelAnimationFrame(raf);
        if (typeof cancelIdleCallback === "function") cancelIdleCallback(warm);
        clearTimeout(warm);
        stopAudio();
        audio.on = false;
        api.current = { setSound: () => {}, goTo: () => {}, skip: () => {} };
      };
    },
    { scope: root },
  );

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    api.current.setSound(next);
    if (next) track(EVENTS.storySound);
  };

  const first = data[0].story;

  return (
    <section
      ref={root}
      id="stories"
      aria-label="A day on the line with Maya"
      style={{ background: "var(--bg)" }}
    >
      <div ref={stageRef} className="sm-stage relative h-[100svh] w-full overflow-hidden">
        <div data-sm="world" className="absolute inset-0 overflow-hidden">
          <div data-sm="glow" className="sm-glow" aria-hidden="true" />

          {/* The incoming-call screen that sits between the title and the first story. */}
          <div className="sm-ringscreen" aria-hidden="true">
            <div data-sm="ringui" className="sm-ringui">
              <span className="sm-ring-btn mb-5">
                <PhoneCall className="h-10 w-10" />
              </span>
              <p className="eyebrow" style={{ color: "var(--accent-300)" }}>
                {ui.incoming}
              </p>
              <p className="text-4xl sm:text-5xl" style={{ color: "var(--text)", fontFamily: "var(--font-display)" }}>
                {first.time}
              </p>
            </div>
          </div>

          <div data-sm="layer" className="sm-layer">
            {data.map(({ story, lines }, i) => (
              <Pane key={story.id} index={i} story={story} lines={lines} ui={ui} />
            ))}
          </div>

          {/* Title card the visitor lands on. */}
          <div
            data-sm="intro"
            className="absolute inset-0 z-20 flex flex-col justify-center px-6 sm:px-14 lg:px-28"
            style={{ background: "var(--bg)" }}
          >
            <p className="eyebrow" style={{ color: "var(--accent-300)" }}>
              {ui.eyebrow}
            </p>
            <h2
              className="mt-4 max-w-3xl text-[2.6rem] leading-[1] sm:text-6xl lg:text-[5.25rem]"
              style={{ color: "var(--text)" }}
            >
              {ui.heading}
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--text-muted)" }}>
              {ui.intro}
            </p>
            <p className="mt-3 max-w-xl text-sm" style={{ color: "var(--text-faint)" }}>
              {ui.disclaimer}
            </p>
          </div>

          {/* Chapter rail. */}
          <ol data-sm="rail" className="sm-rail" aria-label="Stories">
            {data.map(({ story }, i) => (
              <li key={story.id} className="contents">
                <button
                  type="button"
                  data-dot
                  data-s={i === 0 ? "on" : "todo"}
                  className="sm-dot"
                  aria-label={`Story ${i + 1}: ${story.title}`}
                  onClick={() => api.current.goTo(i)}
                />
              </li>
            ))}
          </ol>

          <div data-sm="sweep" className="sm-sweep" aria-hidden="true" />

          {/* Controls along the bottom. */}
          <div className="sm-hud">
            <p className="hidden items-center gap-3 sm:flex">
              <span className="sm-mouse" aria-hidden="true" />
              {ui.scrollHint}
            </p>
            <p className="flex items-center gap-2 sm:hidden">
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
              {ui.scrollHintShort}
            </p>
            <div className="flex items-center gap-2">
              <div data-sm="hudx" className="flex items-center gap-2">
                <span className="sm-chip hidden sm:inline-flex" aria-hidden="true">
                  {ui.counterLabel}{" "}
                  <span ref={counterRef} className="font-semibold">
                    1 / {STORIES.length}
                  </span>
                </span>
                {/* Only where recordings exist for the chosen language. */}
                {hasAudio && (
                  <button
                    type="button"
                    className="sm-chip inline-flex cursor-pointer"
                    aria-pressed={soundOn}
                    onClick={toggleSound}
                  >
                    {soundOn ? (
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <VolumeX className="h-4 w-4" aria-hidden="true" />
                    )}
                    {soundOn ? (
                      <>
                        {ui.soundOn}
                        <span className="hidden sm:inline">{ui.soundOnSuffix}</span>
                      </>
                    ) : (
                      ui.soundOff
                    )}
                  </button>
                )}
              </div>
              <button
                type="button"
                className="cursor-pointer rounded-full px-3 py-2 text-[0.8125rem] underline-offset-4 hover:underline"
                style={{ color: "var(--text-muted)" }}
                onClick={() => api.current.skip()}
              >
                {ui.skip}
              </button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────── choose a version ──────────────────────────── */

/**
 * The card the section shows when story mode is not running.
 *
 * It is the same title card story mode opens on, with the three languages in
 * place of the scrolling. Picking one is what starts the day, both the first
 * time and on a replay, so the section never takes the page over on its own.
 *
 * The heading and copy are shown in whichever language was last chosen, so a
 * Tamil reader who finishes the day gets a Tamil card back.
 */
function StoryIntroCard({
  lang,
  mode,
  onPick,
}: {
  lang: Lang;
  mode: "choose" | "done";
  onPick: (lang: Lang) => void;
}) {
  const ui = UI[lang];

  return (
    <section
      id="stories"
      aria-label={ui.heading}
      className="border-t"
      style={{ background: "var(--bg)", borderColor: "var(--line)" }}
    >
      <div className="relative flex min-h-[62svh] flex-col justify-center overflow-hidden px-6 py-20 sm:px-14 sm:py-24 lg:px-28">
        <div
          className="sm-glow"
          aria-hidden="true"
          style={{ opacity: 0.3, transform: "translate(-32%, -46%)", left: "34%", top: "92%" }}
        />

        <div className="relative z-10">
          <p className="eyebrow" style={{ color: "var(--accent-300)" }}>
            {ui.eyebrow}
          </p>
          <h2
            className="mt-4 max-w-3xl text-[2.6rem] leading-[1] sm:text-6xl lg:text-[5.25rem]"
            style={{ color: "var(--text)" }}
          >
            {ui.heading}
          </h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--text-muted)" }}>
            {ui.intro}
          </p>
          <p className="mt-3 max-w-xl text-sm" style={{ color: "var(--text-faint)" }}>
            {ui.disclaimer}
          </p>

          <p className="eyebrow mt-8" style={{ color: "var(--text-faint)" }}>
            {mode === "done" ? ui.replayLabel : ui.chooseLabel}
          </p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {LANGUAGES.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => onPick(l.id)}
                className="sm-lang"
                lang={l.id}
                aria-label={mode === "done" ? `${ui.replayLabel}: ${l.label}` : `${ui.chooseLabel}: ${l.label}`}
              >
                <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="sm-lang-native">{l.native}</span>
                {l.native !== l.label && <span className="sm-lang-en">{l.label}</span>}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* Layout effects warn when React renders on the server, so the browser-only
   version is picked at module load. */
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Remembered for the visit, so a later visit gets the full day again. */
const SEEN_KEY = "quazr.stories-seen";

/**
 * Picks what the stories section is at any moment.
 *
 *  · list   — the plain storyboard. What the server renders, and what people
 *             with reduced motion or a very short window always get.
 *  · choose — the title card with the three languages. Picking one begins
 *             the day in that language.
 *  · stage  — story mode itself.
 *  · done   — the same card again, offering to play it once more. The
 *             section never takes the page over unless a language is picked.
 */
export function StorySection() {
  const [mode, setMode] = useState<"list" | "choose" | "stage" | "done">("list");
  const [lang, setLang] = useState<Lang>("en");
  const seen = useRef(false);
  const adjust = useRef<{ y: number; h: number } | null>(null);

  useEffect(() => {
    // Story mode needs motion allowed and a window tall enough for the stage.
    const ok = !prefersReducedMotion() && window.matchMedia("(min-height: 520px)").matches;
    if (!ok) return;
    try {
      seen.current = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      seen.current = false;
    }
    setMode(seen.current ? "done" : "choose");
  }, []);

  // Once the day has been watched, the stage folds away the moment it leaves
  // the screen. Scrolling back past the section then costs nothing.
  useEffect(() => {
    if (mode !== "stage") return;
    const el = document.getElementById("stories");
    if (!el) return;

    let wasVisible = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          wasVisible = true;
          return;
        }
        // Not while it is still being read, and not before it has been on
        // screen at all (a replay starts with the section off-screen).
        if (!wasVisible || !seen.current) return;
        adjust.current =
          e.boundingClientRect.top < 0
            ? { y: window.scrollY, h: document.documentElement.scrollHeight }
            : null;
        setMode("done");
      },
      { threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [mode]);

  // Folding the stage away takes about ten screens of scrolling out of the
  // page. Where that sat above the viewport, everything below would jump up by
  // the same amount, so the page is moved to match before the browser paints.
  useIsoLayoutEffect(() => {
    const a = adjust.current;
    adjust.current = null;
    if (mode !== "done" || !a) return;
    const delta = document.documentElement.scrollHeight - a.h;
    window.scrollTo(0, Math.max(0, a.y + delta));
    ScrollTrigger.refresh();
  }, [mode]);

  const markSeen = useCallback(() => {
    if (seen.current) return;
    seen.current = true;
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      // Private browsing. The section still folds away for this page view.
    }
  }, []);

  /** Picking a language is what starts the day, first time and on a replay. */
  const pick = useCallback((next: Lang) => {
    setLang(next);
    setMode("stage");
  }, []);

  if (mode === "stage") return <StoryStage lang={lang} replay onSeen={markSeen} />;
  if (mode === "choose" || mode === "done") {
    return <StoryIntroCard lang={lang} mode={mode} onPick={pick} />;
  }
  return <Stories />;
}
