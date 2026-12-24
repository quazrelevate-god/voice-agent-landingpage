import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Square } from "lucide-react";
import { AGENT_NAME, REAL_CALL } from "@/lib/call-demo";
import { lineAudioSrc } from "@/lib/stories";
import { EVENTS, track } from "@/lib/track";
import { CALL_EVENT } from "./HeroVisual";

/**
 * "Hear a call" in the hero.
 *
 * A visitor who has never heard the product decides in a few seconds, and the
 * one thing that settles it for a voice agent is hearing one. This plays the
 * pricing call line by line: the panel opens, the transcript keeps pace with
 * the audio, and a rail along the foot shows how far through the call it is.
 *
 * Nothing is fetched until the visitor presses play, so the hero still loads
 * at its usual weight.
 *
 * The clips come from the same folder as story mode, so replacing the
 * recordings there (public/calls/price/01.mp3 …) replaces this too.
 */

const STORY_ID = "price";
const LINES = REAL_CALL;

/** Lets the hero visual keep time with whatever is playing. */
function announce(playing: boolean) {
  window.dispatchEvent(new CustomEvent(CALL_EVENT, { detail: { playing } }));
}

export function HeroCall() {
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(-1);
  const audio = useRef<HTMLAudioElement | null>(null);
  const idx = useRef(-1);

  const stop = useCallback(() => {
    const el = audio.current;
    if (el) {
      el.pause();
      el.removeAttribute("src");
      el.load();
    }
    idx.current = -1;
    setAt(-1);
    setPlaying(false);
    announce(false);
  }, []);

  // Never leave audio running behind a route change.
  useEffect(() => stop, [stop]);

  const playFrom = useCallback(
    (n: number) => {
      if (n >= LINES.length) {
        track(EVENTS.heroCallFinish, { story: STORY_ID });
        stop();
        return;
      }
      idx.current = n;
      setAt(n);
      const el = audio.current!;
      el.src = lineAudioSrc(STORY_ID, n);
      el.play().catch(() => playFrom(n + 1));
    },
    [stop],
  );

  const start = () => {
    if (playing) {
      stop();
      return;
    }
    if (!audio.current) {
      const el = new Audio();
      el.addEventListener("ended", () => playFrom(idx.current + 1));
      el.addEventListener("error", () => playFrom(idx.current + 1));
      audio.current = el;
    }
    setPlaying(true);
    announce(true);
    track(EVENTS.heroCallPlay, { story: STORY_ID });
    playFrom(0);
  };

  const line = at >= 0 ? LINES[at] : null;
  const isAgent = line?.who === "agent";

  return (
    <div className="hero-call" data-open={playing || undefined}>
      <button
        type="button"
        onClick={start}
        className="hero-call-btn"
        aria-expanded={playing}
        aria-label={playing ? "Stop the example call" : "Play an example call, forty seconds"}
      >
        <span className="hero-call-icon" aria-hidden="true">
          {playing ? <Square className="h-3.5 w-3.5" /> : <Play className="h-4 w-4" />}
        </span>
        <span className="hero-call-label">
          {playing ? "Stop the call" : "Hear a call"}
          <small>{playing ? `${at + 1} of ${LINES.length}` : "40 seconds · example"}</small>
        </span>
        <span className="hero-eq" data-live={playing || undefined} aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
      </button>

      {/* The live transcript. Kept in the tree so screen readers announce each
          line as it changes rather than a panel appearing and vanishing. */}
      <div className="hero-call-panel" hidden={!playing}>
        <div className="hero-call-rail" aria-hidden="true">
          {LINES.map((_, i) => (
            <span key={i} data-on={i <= at || undefined} />
          ))}
        </div>

        <p className="hero-call-who" style={{ color: isAgent ? "var(--accent-300)" : "var(--text-faint)" }}>
          {isAgent ? AGENT_NAME : "Caller"}
        </p>
        <p aria-live="polite" className="hero-call-text">
          {line?.text ?? "\u00a0"}
        </p>
        {line?.note && <p className="hero-call-note">{line.note}</p>}
      </div>
    </div>
  );
}
