import { Folder, Link2, ShieldCheck } from "lucide-react";
import { Brand } from "@/components/brand";

const features = [
  { icon: Link2, label: "Explainable URL Analysis" },
  { icon: ShieldCheck, label: "Privacy-first Static Analysis" },
  { icon: Folder, label: "Centralized Investigation Records" },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[45%_55%]">
      <aside className="relative isolate flex flex-col justify-between overflow-hidden border-stroke bg-sidebar px-5 py-5 sm:px-8 lg:min-h-dvh lg:border-r lg:px-[9.7%] lg:py-12">
        <Brand />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[14%] -z-10 hidden h-1/2 bg-[linear-gradient(#26344760_1px,transparent_1px),linear-gradient(90deg,#26344760_1px,transparent_1px)] bg-[size:29px_29px] [mask-image:linear-gradient(black,transparent)] lg:block" />
        <div className="hidden lg:block">
          <div className="relative grid size-32 place-items-center rounded-[19px] border border-[#24505a] bg-[#132833]" aria-hidden="true">
            <div className="absolute size-[90px] rounded-full border border-dashed border-[#37676b]" />
            <div className="absolute size-[70px] rounded-full border border-accent/30 bg-accent/10" />
            <div className="absolute inset-3.5 border border-[#4b737c55] [clip-path:polygon(0_0,17%_0,17%_2%,83%_2%,83%_0,100%_0,100%_100%,83%_100%,83%_98%,17%_98%,17%_100%,0_100%)]" />
            <ShieldCheck size={57} strokeWidth={1.35} className="relative text-accent-text" />
          </div>
          <p className="mt-5 text-[clamp(2rem,3.15vw,3.4rem)] leading-[1.05] font-bold tracking-[-0.055em]">Detect threats.<br />Understand the risk.</p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-soft">Explainable phishing detection and security intelligence in one workspace.</p>
          <ul className="mt-5 space-y-2.5">
            {features.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2.5 text-xs">
                <span className="tile size-6 bg-accent-inset text-accent-text"><Icon size={14} aria-hidden="true" /></span>
                {label}
              </li>
            ))}
          </ul>
        </div>
        <p className="hidden text-[11px] text-muted lg:block">© 2026 PhishGuard · Portfolio Project</p>
      </aside>

      <main id="main-content" tabIndex={-1} className="grid min-w-0 grid-rows-[1fr_auto] gap-6 px-4 py-7 outline-none sm:px-8 lg:min-h-dvh lg:px-10 lg:py-10">
        <div className="grid place-items-center">{children}</div>
        <p className="text-center text-[11px] leading-relaxed text-muted">Demo mode. Use the supplied sample values for these forms.</p>
      </main>
    </div>
  );
}
