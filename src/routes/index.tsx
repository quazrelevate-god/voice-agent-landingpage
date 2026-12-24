import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/landing/Hero";
import { TrustBar } from "@/components/landing/TrustBar";
import { TheLeak } from "@/components/landing/TheLeak";
import { WhatItDoes } from "@/components/landing/WhatItDoes";
import { StorySection } from "@/components/landing/StoryMode";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Results } from "@/components/landing/Results";
import { Faq } from "@/components/landing/Faq";
import { Booking } from "@/components/landing/Booking";
import { Footer } from "@/components/landing/Footer";
import { useSmoothAnchors } from "@/components/landing/useSmoothAnchors";
import { trackScrollDepth } from "@/lib/track";

const TITLE = "Quazr Elevate | AI voice agents that close high tickets";
const DESCRIPTION =
  "An AI voice agent that answers your line like a person. It qualifies the caller, handles the objection and books the meeting, including after hours. Built in Tamil Nadu by Quazr Elevate, delivered pan-India.";

export const Route = createFileRoute("/")({
  component: LandingPage,
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
  }),
});

function LandingPage() {
  useSmoothAnchors();
  // Reports how far down people get. Does nothing until an analytics tool is
  // on the page; see src/lib/track.ts.
  useEffect(() => trackScrollDepth(), []);

  return (
    <div id="top" className="landing min-h-screen" style={{ background: "var(--bg)" }}>
      <a
        href="#booking"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[var(--r-control)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold"
        style={{ background: "var(--accent-700)", color: "var(--text)" }}
      >
        Skip to the booking form
      </a>

      {/* Film grain over the whole page. */}
      <div className="grain" aria-hidden="true" />

      <main>
        <Hero />
        <TrustBar />
        <TheLeak />
        <WhatItDoes />
        <StorySection />
        <HowItWorks />
        <Results />
        <Faq />
        <Booking />
      </main>

      <Footer />
    </div>
  );
}
