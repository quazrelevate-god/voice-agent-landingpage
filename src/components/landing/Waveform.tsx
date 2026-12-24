import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

type Tone = "accent" | "neutral";

interface WaveformProps {
  /** When present, bars track real audio instead of the synthetic envelope. */
  analyser?: AnalyserNode | null;
  /** `idle` breathes slowly. `speaking` uses a syllable cadence. */
  state: "idle" | "speaking";
  tone?: Tone;
  bars?: number;
  className?: string;
}

const TONE: Record<Tone, string> = {
  accent: "143, 185, 161",
  neutral: "237, 234, 228",
};

/**
 * The page's signature element: a speech waveform.
 *
 * Two sources drive it. With an `analyser` it reads the real call audio. Without
 * one it synthesises an envelope that rises and falls in syllables with real
 * pauses between them, because an evenly bouncing equalizer reads as a loading
 * spinner, not as a voice.
 *
 * Drawn on canvas and stepped by gsap.ticker so it shares the one frame loop the
 * rest of the page already runs on, and never touches React state.
 */
export function Waveform({
  analyser = null,
  state,
  tone = "accent",
  bars = 44,
  className,
}: WaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Props read inside the ticker, kept in a ref so the loop is created once.
  const live = useRef({ analyser, state, tone });
  live.current = { analyser, state, tone };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const levels = new Float32Array(bars);
    const targets = new Float32Array(bars);
    let freq: Uint8Array | null = null;

    // Synthetic speech envelope state.
    let phase = 0;
    let syllableUntil = 0;
    let pauseUntil = 0;
    let syllablePeak = 0.5;

    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const reduced = prefersReducedMotion();

    const draw = () => {
      if (w === 0 || h === 0) return;
      ctx.clearRect(0, 0, w, h);

      const gap = 2;
      const barW = Math.max(2, (w - gap * (bars - 1)) / bars);
      const mid = h / 2;
      const rgb = TONE[live.current.tone];

      for (let i = 0; i < bars; i++) {
        const v = levels[i];
        const barH = Math.max(barW, v * h * 0.92);
        const x = i * (barW + gap);
        const y = mid - barH / 2;

        // Centre bars carry the voice, edges fade out so the strip reads as a
        // waveform rather than a bar chart.
        const edge = 1 - Math.abs(i / (bars - 1) - 0.5) * 2;
        const alpha = 0.18 + edge * 0.55 + v * 0.3;

        ctx.fillStyle = `rgba(${rgb}, ${Math.min(alpha, 0.95).toFixed(3)})`;
        ctx.beginPath();
        ctx.roundRect(x, y, barW, barH, barW / 2);
        ctx.fill();
      }
    };

    // Static, centred, no loop.
    if (reduced) {
      for (let i = 0; i < bars; i++) {
        const edge = 1 - Math.abs(i / (bars - 1) - 0.5) * 2;
        levels[i] = 0.1 + edge * 0.28;
      }
      draw();
      return () => ro.disconnect();
    }

    const step = (time: number) => {
      const t = time / 1000;
      const { analyser: an, state: st } = live.current;

      if (an) {
        if (!freq || freq.length !== an.frequencyBinCount) {
          freq = new Uint8Array(an.frequencyBinCount);
        }
        an.getByteFrequencyData(freq as Uint8Array<ArrayBuffer>);
        // Voice lives in the low bins. Sampling the whole spectrum would leave
        // the right half of the strip permanently flat.
        const usable = Math.floor(freq.length * 0.45);
        for (let i = 0; i < bars; i++) {
          // Fold the spectrum so the strip is symmetric around the centre.
          const k = Math.abs(i - (bars - 1) / 2) / ((bars - 1) / 2);
          const bin = Math.floor(k * (usable - 1));
          targets[i] = (freq[bin] / 255) ** 1.4;
        }
      } else if (st === "speaking") {
        // Syllables: a short burst, then a gap, at a human-ish rate.
        if (t > pauseUntil) {
          if (t > syllableUntil) {
            syllablePeak = 0.42 + Math.random() * 0.5;
            syllableUntil = t + 0.1 + Math.random() * 0.2;
            // Every so often, the pause between words runs long, the way a
            // person pauses to think.
            pauseUntil = syllableUntil + (Math.random() < 0.18 ? 0.28 + Math.random() * 0.4 : 0.04);
          }
          const env = Math.sin(((syllableUntil - t) / 0.3) * Math.PI) * syllablePeak;
          for (let i = 0; i < bars; i++) {
            const k = 1 - Math.abs(i / (bars - 1) - 0.5) * 2;
            targets[i] = Math.max(0.04, env * (0.45 + k * 0.75) * (0.7 + Math.sin(i * 1.7 + t * 9) * 0.3));
          }
        } else {
          for (let i = 0; i < bars; i++) targets[i] = 0.04;
        }
      } else {
        // Idle: a slow swell, so the page feels alive but nothing demands
        // attention before the visitor has asked for it.
        phase += 0.012;
        for (let i = 0; i < bars; i++) {
          const k = 1 - Math.abs(i / (bars - 1) - 0.5) * 2;
          targets[i] = 0.08 + k * 0.17 * (1 + Math.sin(phase * 2 + i * 0.3));
        }
      }

      // Attack fast, release slow. Matches how a voice actually decays.
      for (let i = 0; i < bars; i++) {
        const rate = targets[i] > levels[i] ? 0.45 : 0.12;
        levels[i] += (targets[i] - levels[i]) * rate;
      }
      draw();
    };

    gsap.ticker.add(step);
    return () => {
      gsap.ticker.remove(step);
      ro.disconnect();
    };
  }, [bars]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{ width: "100%", height: "100%", display: "block" }}
    />
  );
}
