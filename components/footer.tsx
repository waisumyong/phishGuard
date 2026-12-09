import { ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-stroke/70 pt-4 text-[11px] text-muted">
      <span className="inline-flex items-center gap-2">
        <ShieldCheck size={14} aria-hidden="true" /> PhishGuard
      </span>
      <span>Rule-based engine <span className="ml-1 font-mono text-soft">v1.0</span></span>
    </footer>
  );
}
