import { useEffect, useRef } from "react";

/**
 * The hero's subject: a live call, drawn rather than photographed.
 *
 * Rings travel outward like a line reaching a caller, a dial turns around
 * them, and a waveform sits at the centre. It is the product's own subject
 * matter, so the hero shows what the agent does instead of standing in for it
 * with a picture.
 *
 * It also listens: while the "Hear a call" player is running, the waveform
 * speeds up and the rings quicken, so the picture and the audio are the same
 * event rather than two things on one page. See CALL_EVENT in HeroCall.
 *
 * Everything moves with CSS transforms and opacity only, and it all stops
 * under prefers-reduced-motion.
 */

/** Dispatched by the hero call player when playback starts and stops. */
export const CALL_EVENT = "quazr:hero-call";

/** Bar heights as a share of the waveform's box, left to right. */
const BARS = [0.28, 0.52, 0.78, 1, 0.86, 1, 0.74, 0.5, 0.3];

export function HeroVisual() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onCall = (e: Event) => {
      const live = (e as CustomEvent<{ playing: boolean }>).detail?.playing;
      root.current?.toggleAttribute("data-live", !!live);
    };
    window.addEventListener(CALL_EVENT, onCall);
    return () => window.removeEventListener(CALL_EVENT, onCall);
  }, []);

  return (
    <div ref={root} className="hv" aria-hidden="true">
      {/* The call going out. */}
      <span className="hv-ring" />
      <span className="hv-ring" />
      <span className="hv-ring" />

      {/* The dial around it. */}
      <svg className="hv-dial" viewBox="0 0 400 400">
        <circle className="hv-track" cx="200" cy="200" r="194" />
        <circle className="hv-ticks" cx="200" cy="200" r="178" />
        <circle className="hv-arc" cx="200" cy="200" r="160" />
      </svg>

      {/* The voice. */}
      <span className="hv-core">
        <span className="hv-wave">
          {BARS.map((h, i) => (
            <i key={i} style={{ "--h": h, "--i": i } as React.CSSProperties} />
          ))}
        </span>
      </span>
    </div>
  );
}
