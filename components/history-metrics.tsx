import { ScanLine, ShieldAlert, ShieldCheck, TriangleAlert } from "lucide-react";
import { riskLevels, type RiskLevel, type ScanResult } from "@/lib/scan";

export const riskCategories = {
  safe: { label: "Low Risk", color: "#10b981", icon: ShieldCheck },
  suspicious: { label: "Suspicious", color: "#f59e0b", icon: TriangleAlert },
  malicious: { label: "High Risk", color: "#ef4444", icon: ShieldAlert },
};

export function countRisks(records: { riskLevel: RiskLevel }[]) {
  const counts = { safe: 0, suspicious: 0, malicious: 0 };
  for (const record of records) counts[record.riskLevel]++;
  return counts;
}

export function formatPercent(count: number, total: number) {
  return total ? ((count / total) * 100).toFixed(1) + "%" : "0%";
}

export function formatScanDate(value: string, timeZone?: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit",
    hourCycle: "h23", timeZone,
  }).format(new Date(value));
}

export function calendarStart(days: number, today: Date) {
  return new Date(today.getFullYear(), today.getMonth(), today.getDate() - days + 1);
}

export function HistoryMetrics({ counts }: { counts: Record<RiskLevel, number> }) {
  const total = counts.safe + counts.suspicious + counts.malicious;
  const cards = [
    { label: "Total Scans", value: total, description: "All scan results", icon: ScanLine },
    ...riskLevels.map((level) => ({
      label: riskCategories[level].label,
      value: counts[level],
      description: formatPercent(counts[level], total) + " of scans",
      icon: riskCategories[level].icon,
      level,
    })),
  ];

  return (
    <dl className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
      {cards.map(({ label, value, description, icon: Icon, ...card }) => {
        const level = "level" in card ? card.level : undefined;
        return (
          <div key={label} className="panel relative p-3.5 sm:p-4">
            <dt className="pr-8 text-xs font-medium text-soft">{label}</dt>
            <dd className="mt-1 font-mono text-2xl leading-none font-bold tracking-[-0.06em] sm:text-[28px]">{value}</dd>
            <dd className="mt-1.5 text-[11px] text-muted">{description}</dd>
            <span data-risk={level} className={"tile absolute top-3.5 right-3.5 size-8 sm:top-4 sm:right-4 sm:size-9 " + (level ? "risk-tone" : "bg-accent-inset text-accent-text")}>
              <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
            </span>
          </div>
        );
      })}
    </dl>
  );
}

export function ScoreMini({ record }: { record: Pick<ScanResult, "riskScore" | "riskLevel"> }) {
  return (
    <div data-risk={record.riskLevel} className="inline-flex items-center gap-2.5 whitespace-nowrap">
      <span className="font-mono text-xs font-medium">{record.riskScore}<span className="text-muted">/100</span></span>
      <span className="hidden h-1 w-10 overflow-hidden rounded-full bg-stroke-strong sm:block" aria-hidden="true">
        <span className="block h-full rounded-full bg-[var(--risk-color)]" style={{ width: record.riskScore + "%" }} />
      </span>
    </div>
  );
}
