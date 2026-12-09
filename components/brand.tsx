import { ShieldCheck } from "lucide-react";
import Link from "next/link";

export function Brand() {
  return (
    <Link href="/" aria-label="PhishGuard" className="inline-flex w-fit items-center gap-3 rounded-lg">
      <span className="tile size-10 rounded-[10px] bg-accent text-[#0a201a]"><ShieldCheck size={22} strokeWidth={1.8} aria-hidden="true" /></span>
      <span className="flex flex-col">
        <span className="text-lg leading-[1.1] font-bold tracking-[-0.045em]">PhishGuard</span>
        <span className="mt-1 text-[9px] leading-none font-semibold tracking-[0.19em] text-muted">THREAT OPS</span>
      </span>
    </Link>
  );
}
