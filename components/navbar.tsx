"use client";

import {
  ChartNoAxesColumnIncreasing,
  History,
  LayoutGrid,
  Link2,
  Mail,
  Radar,
  LogIn,
  LogOut,
  SquareLibrary,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Brand } from "@/components/brand";
import { endDemoSession, useDemoSession } from "@/lib/demo-session";

const navigation = [
  { label: "Overview", href: "/overview", icon: LayoutGrid },
  { label: "URL Scanner", href: "/", icon: Link2 },
  { label: "Email Scanner", href: "/email-scanner", icon: Mail },
  { label: "Scan History", href: "/history", icon: History },
  { label: "Threat Intelligence", href: "/threat-intelligence", icon: Radar },
  { label: "Model Evaluation", href: "/model-evaluation", icon: ChartNoAxesColumnIncreasing },
];

export function Navbar() {
  const pathname = usePathname();
  const demo = useDemoSession();
  const AccountIcon = demo ? LogOut : LogIn;

  return (
    <aside className="flex min-w-0 flex-col border-b border-stroke bg-sidebar lg:sticky lg:top-0 lg:h-dvh lg:overflow-auto lg:border-b-0">
      <div className="flex items-center justify-between px-4 pt-4 pb-3 sm:px-6 lg:px-5 lg:pt-6 lg:pb-0">
        <Brand />
        <Link href="/login" onClick={demo ? endDemoSession : undefined} className="button button-secondary lg:hidden">
          <AccountIcon size={15} aria-hidden="true" /> {demo ? "Sign out" : "Sign in"}
        </Link>
      </div>

      <nav aria-label="Workspace" className="px-3.5 pb-3 sm:px-6 lg:mt-9 lg:px-4">
        <p className="eyebrow mb-2.5 hidden px-3 lg:block">Workspace</p>
        <ul className="flex flex-wrap gap-1 lg:flex-col">
          {navigation.map(({ label, href, icon: Icon }) => {
            const active = href === pathname;
            return (
              <li key={label} className="min-w-0">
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
            <p className="text-xs font-semibold">{demo ? "Demo Analyst" : "Local workspace"}</p>
            <p className="mt-0.5 text-[11px] text-muted">{demo ? "Demo workspace" : "Browser storage"}</p>
          </div>
        </div>
        <Link href="/login" onClick={demo ? endDemoSession : undefined} className="mt-3 flex min-h-9 items-center gap-3 rounded-lg px-3 text-[13px] text-muted hover:bg-inset hover:text-ink">
          <AccountIcon size={16} aria-hidden="true" /> {demo ? "Sign out" : "Sign in"}
        </Link>
      </div>
    </aside>
  );
}
