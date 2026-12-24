import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw, Sparkles } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { Waveform } from "./Waveform";
import { AGENT_NAME, CALL_AUDIO_SRC, DURATION, REAL_CALL } from "@/lib/call-demo";
import { coilPath } from "@/lib/coil";

// One long cord across the card. Computed once at import; pure maths, so it
// is identical on the server and the client.
const TRACK = coilPath(74);

type Mode = "probing" | "audio" | "simulated";
type Status = "idle" | "playing" | "paused" | "ended";

function lineAt(t: number) {
  let i = 0;
  for (let k = 0; k < REAL_CALL.length; k++) {
    if (REAL_CALL[k].t <= t) i = k;
    else break;
  }
  return i;
}

function clock(t: number) {
  const s = Math.max(0, Math.floor(t));
  return `0:${String(s % 60).padStart(2, "0")}`;
}

/**
 * Plays one real call and shows what is being said as it is said.
 *
 * If `public/call-sample.mp3` is present the waveform is driven by the real
 * audio through a Web Audio analyser. If it is not, the component falls back to
 * a simulated playthrough on the same transcript, so the page is never broken
 * while the recording is still being made.
 */
export function CallPlayer() {
  const [mode, setMode] = useState<Mode>("probing");
  const [status, setStatus] = useState<Status>("idle");
  const [index, setIndex] = useState(0);

  const audioRef = useRef<HTMLAudioElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const coilRef = useRef<SVGSVGElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  // Playhead in seconds. Kept out of state so the frame loop never re-renders.
  const headRef = useRef(0);
  const indexRef = useRef(0);

  const duration = mode === "audio" ? audioRef.current?.duration || DURATION : DURATION;

  /* Is there an audio file to play? */
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const ok = () => setMode(Number.isFinite(el.duration) && el.duration > 0 ? "audio" : "simulated");
    const fail = () => setMode("simulated");
    el.addEventListener("loadedmetadata", ok);
    el.addEventListener("error", fail);
    // Browsers that never fire either event on a missing file.
    const t = window.setTimeout(() => setMode((m) => (m === "probing" ? "simulated" : m)), 2500);
    return () => {
      el.removeEventListener("loadedmetadata", ok);
      el.removeEventListener("error", fail);
      window.clearTimeout(t);
    };
  }, []);

  /* One frame loop drives the playhead, the progress bar and the active line. */
  useEffect(() => {
    if (status !== "playing") return;
    let last = performance.now();

    const step = () => {
      const now = performance.now();
      const dt = (now - last) / 1000;
      last = now;

      if (mode === "audio" && audioRef.current) headRef.current = audioRef.current.currentTime;
      else headRef.current += dt;

      const total = duration || DURATION;
      if (headRef.current >= total) {
        headRef.current = total;
        setStatus("ended");
      }

      // Written straight to the DOM. State here would re-render every frame.
      const p = Math.min(1, headRef.current / total);
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
      if (coilRef.current) coilRef.current.style.clipPath = `inset(0 0 0 ${(p * 100).toFixed(2)}%)`;
      if (timeRef.current) timeRef.current.textContent = clock(headRef.current);

      const i = lineAt(headRef.current);
      if (i !== indexRef.current) {
        indexRef.current = i;
        setIndex(i);
      }
    };

    gsap.ticker.add(step);
    return () => gsap.ticker.remove(step);
  }, [status, mode, duration]);

  const start = useCallback(async () => {
    if (mode === "audio" && audioRef.current) {
      const el = audioRef.current;
      // The analyser graph can only be built after a user gesture.
      if (!ctxRef.current) {
        try {
          const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          const ac = new AC();
          const src = ac.createMediaElementSource(el);
          const an = ac.createAnalyser();
          an.fftSize = 256;
          an.smoothingTimeConstant = 0.72;
          src.connect(an);
          an.connect(ac.destination);
          ctxRef.current = ac;
          analyserRef.current = an;
        } catch {
          // Analyser unavailable. Audio still plays, waveform uses the envelope.
          analyserRef.current = null;
        }
      }
      await ctxRef.current?.resume().catch(() => {});
      try {
        await el.play();
      } catch {
        setMode("simulated");
      }
    }
    setStatus("playing");
  }, [mode]);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    setStatus("paused");
  }, []);

  const restart = useCallback(() => {
    headRef.current = 0;
    indexRef.current = 0;
    setIndex(0);
    if (audioRef.current) audioRef.current.currentTime = 0;
    if (barRef.current) barRef.current.style.transform = "scaleX(0)";
    if (coilRef.current) coilRef.current.style.clipPath = "inset(0 0 0 0%)";
    void start();
  }, [start]);

  useEffect(() => {
    return () => {
      void ctxRef.current?.close().catch(() => {});
    };
  }, []);

  const playing = status === "playing";
  const line = REAL_CALL[index];
  const started = status !== "idle";

  return (
    <div
      className="rounded-[var(--r-panel)] border p-5 sm:p-6 backdrop-blur-sm"
      style={{ borderColor: "var(--line)", background: "var(--surface)" }}
    >
      <audio ref={audioRef} src={CALL_AUDIO_SRC} preload="metadata" crossOrigin="anonymous" />

      <div className="flex items-center justify-between gap-4">
        <p className="text-xs font-semibold" style={{ color: "var(--text-faint)" }}>
          Inbound enquiry, answered by {AGENT_NAME}
        </p>
        <span
          ref={timeRef}
          className="text-xs tabular-nums"
          style={{ color: "var(--text-faint)" }}
        >
          0:00
        </span>
      </div>

      {/* Waveform */}
      <div className="mt-4 h-20 sm:h-24">
        <Waveform
          analyser={playing ? analyserRef.current : null}
          state={playing ? "speaking" : "idle"}
          tone={playing && line?.who === "agent" ? "accent" : "neutral"}
        />
      </div>

      {/* Progress, drawn as the cord. Before the call it is coiled and
          dormant; as the call plays it is pulled taut and turns orange. */}
      <div className="relative mt-3 h-[14px] w-full" aria-hidden="true">
        <svg
          ref={coilRef}
          className="absolute inset-0 h-full w-full"
          viewBox={`0 0 ${TRACK.width.toFixed(1)} ${TRACK.height.toFixed(1)}`}
          preserveAspectRatio="none"
          style={{ clipPath: "inset(0 0 0 0%)" }}
        >
          <path
            d={TRACK.d}
            fill="none"
            stroke="var(--line-strong)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div
          ref={barRef}
          className="absolute left-0 right-0 h-[2px] origin-left rounded-full"
          style={{ top: "calc(50% - 1px)", background: "var(--accent-300)", transform: "scaleX(0)" }}
        />
      </div>

      {/* What is being said right now */}
      <div className="mt-4 min-h-[9.5rem] sm:min-h-[8.5rem]" aria-live="polite">
        {!started ? (
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            An example enquiry, answered in {DURATION} seconds. Press play and read along.
          </p>
        ) : (
          <div
            key={index}
            className="animate-in fade-in slide-in-from-bottom-1 rounded-[var(--r-panel)] border p-4 duration-300"
            style={
              line.who === "agent"
                ? { borderColor: "rgb(var(--accent-rgb) / 0.3)", background: "var(--accent-900)" }
                : { borderColor: "var(--line)", background: "var(--surface-2)" }
            }
          >
            <p
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: line.who === "agent" ? "var(--accent-300)" : "var(--text-faint)" }}
            >
              {line.who === "agent" ? AGENT_NAME : "Caller"}
            </p>
            <p
              className="mt-1.5 text-sm leading-relaxed"
              style={{ color: line.who === "agent" ? "var(--text)" : "var(--text-muted)" }}
            >
              {line.text}
            </p>
            {line.note && (
              <p
                className="mt-3 flex items-start gap-2 border-t pt-3 text-xs leading-snug"
                style={{ borderColor: "rgb(var(--accent-rgb) / 0.22)", color: "var(--accent-300)" }}
              >
                <Sparkles className="mt-[1px] h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  <span className="font-semibold">What {AGENT_NAME} just did: </span>
                  {line.note}
                </span>
              </p>
            )}
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={status === "ended" ? restart : playing ? pause : start}
          className="btn btn-primary text-sm"
          style={{ background: "var(--accent-700)", color: "var(--text)" }}
        >
          {status === "ended" ? (
            <>
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Play it again
            </>
          ) : playing ? (
            <>
              <Pause className="h-4 w-4" aria-hidden="true" /> Pause
            </>
          ) : (
            <>
              <Play className="h-4 w-4" aria-hidden="true" /> Hear the call
            </>
          )}
        </button>

        {mode === "simulated" && (
          <span className="text-xs" style={{ color: "var(--text-faint)" }}>
            Transcript preview, audio coming
          </span>
        )}
      </div>
    </div>
  );
}
