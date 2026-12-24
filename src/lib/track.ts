/**
 * One place to record what visitors do.
 *
 * Nothing is sent anywhere on its own. Each event is handed to whichever
 * analytics tool the page happens to have loaded, and dispatched as a DOM
 * event so anything else can listen. With no tool installed this is a no-op,
 * so the page stays private by default and starts reporting the moment you
 * add a script.
 *
 * ── TO START COLLECTING ───────────────────────────────────────────────────
 * Add one of these to the page and the events below arrive automatically:
 *   · Google Tag Manager / GA4  (window.dataLayer / window.gtag)
 *   · Plausible                 (window.plausible)
 * Or listen yourself:
 *   window.addEventListener("quazr:track", (e) => console.log(e.detail));
 * ──────────────────────────────────────────────────────────────────────────
 */

type Props = Record<string, string | number | boolean>;

interface Analytics {
  dataLayer?: { push: (v: unknown) => void };
  gtag?: (command: string, name: string, props?: Props) => void;
  plausible?: (name: string, opts?: { props: Props }) => void;
}

/** The events the landing page sends, so they are easy to find and rename. */
export const EVENTS = {
  heroCallPlay: "hero_call_play",
  heroCallFinish: "hero_call_finish",
  storySound: "story_sound_on",
  storyReached: "story_reached",
  bookingStart: "booking_start",
  bookingStep: "booking_step_2",
  bookingSubmit: "booking_submit",
  depth: "scroll_depth",
} as const;

export function track(name: string, props: Props = {}) {
  if (typeof window === "undefined") return;
  const w = window as typeof window & Analytics;

  try {
    w.dataLayer?.push({ event: name, ...props });
    w.gtag?.("event", name, props);
    w.plausible?.(name, { props });
    window.dispatchEvent(new CustomEvent("quazr:track", { detail: { name, ...props } }));
  } catch {
    // Analytics must never break the page.
  }
}

/**
 * Reports how far down the page a visitor got, once per threshold per visit.
 * Tells you where people stop reading, which is the number worth having
 * before changing any copy.
 */
export function trackScrollDepth() {
  if (typeof window === "undefined") return () => {};
  const marks = [25, 50, 75, 100];
  const seen = new Set<number>();

  const onScroll = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    if (max <= 0) return;
    const pct = Math.round((window.scrollY / max) * 100);
    for (const m of marks) {
      if (pct >= m && !seen.has(m)) {
        seen.add(m);
        track(EVENTS.depth, { percent: m });
      }
    }
    if (seen.size === marks.length) window.removeEventListener("scroll", onScroll);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  return () => window.removeEventListener("scroll", onScroll);
}
