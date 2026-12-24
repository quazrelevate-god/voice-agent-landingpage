import { Linkedin, Mail, MapPin } from "lucide-react";
import quazrLogo from "@/assets/quazr-logo.png";

export function Footer() {
  return (
    <footer className="border-t py-14" style={{ background: "var(--bg)", borderColor: "var(--line)" }}>
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <img src={quazrLogo} alt="Quazr Elevate" className="h-7 w-auto" />
            <p className="mt-2.5 text-xs" style={{ color: "var(--text-faint)" }}>
              The AI voice agent by Quazr Elevate. Carved to sound human.
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 text-sm sm:flex-row sm:items-center sm:gap-6">
            <a
              href="https://www.linkedin.com/company/quazr-elevate"
              className="inline-flex items-center gap-2 transition-colors hover:text-[var(--text)]"
              style={{ color: "var(--text-muted)" }}
            >
              <Linkedin className="h-4 w-4" aria-hidden="true" /> LinkedIn
            </a>
            <a
              href="mailto:hello@quazrelevate.com"
              className="inline-flex items-center gap-2 transition-colors hover:text-[var(--text)]"
              style={{ color: "var(--text-muted)" }}
            >
              <Mail className="h-4 w-4" aria-hidden="true" /> hello@quazrelevate.com
            </a>
            <span className="inline-flex items-center gap-2" style={{ color: "var(--text-muted)" }}>
              <MapPin className="h-4 w-4" aria-hidden="true" /> Tamil Nadu, India
            </span>
          </div>
        </div>

        <div className="mt-10 border-t pt-6 text-xs" style={{ borderColor: "var(--line)", color: "var(--text-faint)" }}>
          © 2026 Quazr Elevate
        </div>
      </div>
    </footer>
  );
}
