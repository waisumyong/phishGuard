"use client";

import {
  ChartNoAxesColumnIncreasing,
  History,
  LayoutGrid,
  Link2,
  Mail,
  Radar,
  ShieldCheck,
  SquareLibrary,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { label: "Overview", href: "/overview", icon: LayoutGrid },
  { label: "URL Scanner", href: "/", icon: Link2 },
  { label: "Email Scanner", icon: Mail },
  { label: "Scan History", href: "/history", icon: History },
  { label: "Threat Intelligence", icon: Radar },
  { label: "Model Evaluation", icon: ChartNoAxesColumnIncreasing },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <aside className="flex min-w-0 flex-col border-b border-stroke bg-sidebar lg:sticky lg:top-0 lg:h-dvh lg:border-b-0">
      <div className="px-4 pt-4 pb-3 sm:px-6 lg:px-5 lg:pt-6 lg:pb-0">
        <Link href="/" aria-label="PhishGuard URL Scanner" className="inline-flex w-fit items-center gap-3 rounded-lg">
          <span className="tile size-10 rounded-[10px] bg-accent text-[#0a201a]">
            <ShieldCheck size={22} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            <span className="text-lg leading-[1.1] font-bold tracking-[-0.045em]">PhishGuard</span>
            <span className="mt-1 text-[9px] leading-none font-semibold tracking-[0.19em] text-muted">THREAT OPS</span>
          </span>
        </Link>
      </div>

      <nav aria-label="Workspace" className="px-3.5 pb-3 sm:px-6 lg:mt-9 lg:px-4">
        <p className="eyebrow mb-2.5 hidden px-3 lg:block">Workspace</p>
        <ul className="flex flex-wrap gap-1 lg:flex-col">
          {navigation.map(({ label, href, icon: Icon }) => {
            const active = href === pathname;
            return (
              <li key={label} className={href ? "min-w-0" : "hidden lg:block"}>
                {href ? (
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={
                      "flex min-h-10 items-center gap-2 rounded-lg px-2.5 text-xs font-medium transition-colors lg:gap-3 lg:px-3 lg:text-[13px] " +
                      (active ? "bg-accent-inset text-accent-text" : "text-muted hover:bg-inset hover:text-ink")
                    }
                  >
                    <Icon size={16} strokeWidth={1.7} aria-hidden="true" />
                    <span>{label}</span>
                    {active && <span className="ml-auto hidden size-1.5 rounded-full bg-accent lg:block" />}
                  </Link>
                ) : (
                  <span
                    title={label + " is planned"}
                    className="flex min-h-10 select-none items-center gap-3 rounded-lg px-3 text-[13px] text-muted/80"
                  >
                    <Icon size={16} strokeWidth={1.7} aria-hidden="true" />
                    {label}<span className="sr-only"> (planned)</span>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto hidden px-4 pb-6 lg:block">
        <div className="flex items-center gap-3 border-t border-stroke px-3 pt-4">
          <span className="tile size-8 bg-accent-inset text-accent-text">
            <SquareLibrary size={16} strokeWidth={1.7} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold">Local workspace</p>
            <p className="mt-0.5 text-[11px] text-muted">Browser storage</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
