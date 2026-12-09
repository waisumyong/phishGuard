"use client";

import { ArrowRight, CalendarDays, ChevronDown, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { calendarStart, countRisks, formatPercent, formatScanDate, HistoryMetrics, riskCategories, ScoreMini } from "@/components/history-metrics";
import { PageHeader } from "@/components/page-header";
import { RiskBadge } from "@/components/risk-badge";
import { useScanHistory } from "@/lib/history";
import { riskLevels, type RiskLevel, type ScanResult } from "@/lib/scan";

type RecentScan = Pick<ScanResult, "id" | "url" | "riskScore" | "riskLevel" | "scannedAt">;
type Activity = { day: string; total: number; highRisk: number };

const demoTotals = { safe: 187, suspicious: 25, malicious: 36 };
const demoScans: RecentScan[] = [
  { id: "PG-0248", url: "signin.example.com", riskScore: 92, riskLevel: "malicious", scannedAt: "2026-06-14T14:32:00Z" },
  { id: "PG-0247", url: "docs.example.org", riskScore: 18, riskLevel: "safe", scannedAt: "2026-06-14T13:58:00Z" },
  { id: "PG-0246", url: "192.0.2.24", riskScore: 61, riskLevel: "suspicious", scannedAt: "2026-06-14T13:41:00Z" },
  { id: "PG-0245", url: "support.example.net", riskScore: 8, riskLevel: "safe", scannedAt: "2026-06-14T12:26:00Z" },
  { id: "PG-0244", url: "198.51.100.38", riskScore: 86, riskLevel: "malicious", scannedAt: "2026-06-14T11:09:00Z" },
];

const demoWeek: [number, number][] = [[28, 3], [32, 5], [41, 6], [34, 4], [48, 8], [29, 4], [36, 6]];

function getActivity(records: ScanResult[], days: number, end: Date, demo: boolean): Activity[] {
  const start = calendarStart(days, end);
  const groups = new Map<string, { total: number; highRisk: number }>();
  for (const record of records) {
    const day = new Date(record.scannedAt).toDateString();
    const group = groups.get(day) ?? { total: 0, highRisk: 0 };
    group.total++;
    if (record.riskLevel === "malicious") group.highRisk++;
    groups.set(day, group);
  }
  const label = new Intl.DateTimeFormat("en", days <= 7 ? { weekday: "short" } : { month: "short", day: "numeric" });

  return Array.from({ length: days }, (_, index) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
    const [total, highRisk] = demoWeek[index - days + 7] ?? [0, 0];
    const counts = demo ? { total, highRisk } : groups.get(date.toDateString()) ?? { total: 0, highRisk: 0 };
    return { day: label.format(date), ...counts };
  });
}

export function Overview() {
  const records = useScanHistory();
  const [dataSource, setDataSource] = useState<"sample" | "saved" | null>(null);
  const [days, setDays] = useState(7);
  const [today] = useState(() => new Date());
  const demo = dataSource ? dataSource === "sample" : records.length === 0;
  const cutoff = calendarStart(days, today).getTime();
  const current = records.filter((record) => Date.parse(record.scannedAt) >= cutoff);
  const counts = demo ? demoTotals : countRisks(current);
  const recent = demo ? demoScans : [...current].sort((a, b) => Date.parse(b.scannedAt) - Date.parse(a.scannedAt)).slice(0, 5);
  const activity = getActivity(current, days, demo ? new Date(2026, 5, 14) : today, demo);

  return (
    <>
      <PageHeader
        section="Security Operations"
        title="Overview"
        description="Monitor phishing detection and threat activity."
        badge={
          <button
            type="button"
            aria-pressed={demo}
            onClick={() => setDataSource(demo ? "saved" : "sample")}
            className={"status-pill min-h-6 transition-colors " + (demo ? "bg-accent-inset text-accent-text hover:bg-accent-inset/70" : "bg-inset text-soft hover:bg-panel")}
          >
            Demo Data
          </button>
        }
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex items-center">
              <CalendarDays size={16} className="pointer-events-none absolute left-3 text-muted" aria-hidden="true" />
              <select aria-label="Overview date range" value={days} onChange={(event) => setDays(Number(event.target.value))} className="input-surface min-h-10 appearance-none bg-sidebar pl-9 pr-8 text-xs font-medium">
                <option value={7}>Last 7 Days</option>
                <option value={30}>Last 30 Days</option>
              </select>
              <ChevronDown size={14} className="pointer-events-none absolute right-2.5 text-muted" aria-hidden="true" />
            </div>
            <Link href="/" className="button button-primary"><Plus size={17} aria-hidden="true" /> New Scan</Link>
          </div>
        }
      />

      <div className="space-y-4">
        <HistoryMetrics counts={counts} />
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
          <ActivityChart activity={activity} />
          <RiskDistribution counts={counts} />
        </div>
        <RecentScans records={recent} demo={demo} />
        <section aria-labelledby="system-status-heading" className="panel grid grid-cols-2 gap-y-4 p-4 sm:grid-cols-3 xl:grid-cols-5">
          <div className="col-span-2 px-2 sm:col-span-1">
            <h2 id="system-status-heading" className="text-sm font-semibold">System Status</h2>
            <p className="mt-1 text-[11px] text-muted">Detection services</p>
          </div>
          <StatusMetric label="Rule-Based Engine" status="Available" available />
          <StatusMetric label="Threat Intelligence" status="Local lookup" available />
          <StatusMetric label="Machine Learning Engine" status="Planned" />
          <StatusMetric label="Engine Version" status="v1.0" />
        </section>
      </div>
    </>
  );
}

function StatusMetric({ label, status, available }: { label: string; status: string; available?: boolean }) {
  return (
    <div className="border-l border-stroke px-3.5">
      <p className="text-[11px] text-muted">{label}</p>
      <p className={"mt-1 flex items-center gap-1.5 text-xs font-semibold " + (available ? "text-accent-text" : "text-soft")}>
        {status !== "v1.0" && <span className={"size-1.5 rounded-full " + (available ? "bg-accent" : "bg-muted")} />}
        {status}
      </p>
    </div>
  );
}

function ActivityChart({ activity }: { activity: Activity[] }) {
  const right = 580;
  const left = 29;
  const top = 13;
  const bottom = 137;
  const step = Math.max(1, Math.ceil(Math.max(0, ...activity.map(({ total }) => total)) / 5));
  const yAt = (value: number) => bottom - (value / (step * 5)) * (bottom - top);
  const xAt = (index: number) => left + (index / (activity.length - 1)) * (right - left);
  const totalPoints = activity.map(({ total }, index) => xAt(index) + "," + yAt(total)).join(" ");
  const highRiskPoints = activity.map(({ highRisk }, index) => xAt(index) + "," + yAt(highRisk)).join(" ");
  const axisInterval = activity.length > 7 ? Math.ceil((activity.length - 1) / 5) : 1;

  return (
    <section aria-labelledby="activity-heading" className="panel min-w-0 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="activity-heading" className="text-base font-semibold">{activity.length === 7 ? "Weekly Scan Activity" : "Monthly Scan Activity"}</h2>
          <p className="mt-1 text-xs text-muted">Daily scans by detection outcome</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted sm:mt-1">
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-3 rounded-full bg-accent" /> Total scans</span>
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-3 rounded-full bg-danger" /> High-risk scans</span>
        </div>
      </div>
      <svg viewBox="0 0 593 166" role="img" aria-label={activity.map(({ day, total, highRisk }) => day + " " + total + " scans, " + highRisk + " high risk").join("; ")} className="mt-4 w-full overflow-visible font-sans">
        {Array.from({ length: 6 }, (_, index) => (
          <g key={index}>
            <line x1={left} x2={right} y1={yAt(index * step)} y2={yAt(index * step)} stroke="#35455b" strokeWidth="1" />
            <text x={left - 9} y={yAt(index * step) + 4} textAnchor="end" fill="#9baac0" fontSize="11">{index * step}</text>
          </g>
        ))}
        <polygon points={left + "," + bottom + " " + totalPoints + " " + right + "," + bottom} fill="#18d8a0" fillOpacity="0.09" />
        <polyline points={totalPoints} fill="none" stroke="#26d7a1" strokeWidth="2" strokeLinejoin="round" />
        <polyline points={highRiskPoints} fill="none" stroke="#fb6d70" strokeWidth="2" strokeLinejoin="round" />
        {activity.map(({ day, total, highRisk }, index) => (
          <g key={index}>
            <circle cx={xAt(index)} cy={yAt(total)} r="3.1" fill="#1c2738" stroke="#26d7a1" strokeWidth="1.6"><title>{day + ": " + total + " total scans"}</title></circle>
            <circle cx={xAt(index)} cy={yAt(highRisk)} r="2.9" fill="#1c2738" stroke="#fb6d70" strokeWidth="1.6"><title>{day + ": " + highRisk + " high-risk scans"}</title></circle>
            {(index === activity.length - 1 || (index % axisInterval === 0 && index <= activity.length - axisInterval)) && (
              <text x={xAt(index)} y={bottom + 21} fill="#9baac0" fontSize="11" textAnchor="middle">{day}</text>
            )}
          </g>
        ))}
      </svg>
    </section>
  );
}

function RiskDistribution({ counts }: { counts: Record<RiskLevel, number> }) {
  const total = counts.safe + counts.suspicious + counts.malicious;
  const safe = total ? counts.safe / total * 100 : 0;
  const suspicious = total ? (counts.safe + counts.suspicious) / total * 100 : 0;
  const gradient = total
    ? "conic-gradient(#10b981 0 " + safe + "%, #f59e0b " + safe + "% " + suspicious + "%, #ef4444 " + suspicious + "%)"
    : "var(--color-stroke)";

  return (
    <section aria-labelledby="risk-heading" className="panel p-4 sm:p-5">
      <h2 id="risk-heading" className="text-base font-semibold">Risk Distribution</h2>
      <p className="mt-1 text-xs text-muted">Share of scans by risk level</p>
      <div className="mt-5 flex flex-wrap items-center gap-4 sm:gap-5">
        <div className="grid size-32 shrink-0 place-items-center rounded-full sm:size-36" style={{ background: gradient }}>
          <div className="grid size-[104px] content-center justify-items-center rounded-full bg-panel sm:size-[116px]">
            <span className="font-mono text-[28px] leading-none font-bold tracking-[-0.07em]">{total}</span>
            <span className="mt-1 text-[11px] text-muted">Total Scans</span>
          </div>
        </div>
        <dl className="min-w-[110px] flex-1 divide-y divide-stroke/75">
          {riskLevels.map((level) => (
            <div key={level} className="flex flex-wrap items-center justify-between gap-1 py-2 text-xs">
              <dt className="flex items-start gap-2">
                <span className="mt-1.5 size-2 shrink-0 rounded-full" style={{ backgroundColor: riskCategories[level].color }} />
                <span>{riskCategories[level].label}<span className="block text-[10px] text-muted">{counts[level]} scans</span></span>
              </dt>
              <dd className="font-mono text-[11px] font-medium">{formatPercent(counts[level], total)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function RecentScans({ records, demo }: { records: RecentScan[]; demo: boolean }) {
  return (
    <section aria-labelledby="recent-heading" className="panel overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
        <div>
          <h2 id="recent-heading" className="text-base font-semibold">Recent Scans</h2>
          <p className="mt-1 text-xs text-muted">{demo ? "Demonstration data" : "Latest saved URL scan results"}</p>
        </div>
        <Link href="/history" className="button button-secondary">View All Scans <ArrowRight size={15} aria-hidden="true" /></Link>
      </header>
      {records.length ? (
        <table className="block w-full border-collapse text-left text-xs md:table">
          <thead className="hidden border-y border-stroke bg-inset text-muted md:table-header-group">
            <tr>
              <th scope="col" className="px-5 py-2.5 font-medium">Scan ID</th>
              <th scope="col" className="px-3 py-2.5 font-medium">URL / Domain</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Risk Score</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Risk Level</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Scan Date</th>
              {!demo && <th scope="col" className="px-5 py-2.5 text-right font-medium">Action</th>}
            </tr>
          </thead>
          <tbody className="block md:table-row-group">
            {records.map((record) => (
              <tr key={record.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-t border-stroke/80 px-4 py-3 even:bg-inset/40 md:table-row md:border-t-0 md:border-b md:last:border-b-0 md:p-0">
                <td className="hidden px-5 py-2.5 font-mono text-[11px] whitespace-nowrap text-muted md:table-cell">{record.id}</td>
                <td className="col-span-2 block min-w-0 font-mono text-[11px] wrap-anywhere md:table-cell md:max-w-80 md:px-3 md:py-2.5">{record.url}</td>
                <td className="block md:table-cell md:px-3 md:py-2.5"><ScoreMini record={record} /></td>
                <td className="block justify-self-end md:table-cell md:px-3 md:py-2.5"><RiskBadge level={record.riskLevel} /></td>
                <td className="block text-[11px] text-muted md:table-cell md:px-3 md:py-2.5">
                  <time dateTime={record.scannedAt}>{formatScanDate(record.scannedAt, demo ? "UTC" : undefined)}</time>
                </td>
                {!demo && <td className="block justify-self-end text-right md:table-cell md:px-4 md:py-2.5">
                  <Link className="inline-flex min-h-8 items-center gap-1.5 rounded font-semibold whitespace-nowrap text-accent-text hover:underline" href={"/history?scan=" + encodeURIComponent(record.id) + "#saved-result"}>View Details <ArrowRight size={13} aria-hidden="true" /></Link>
                </td>}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="border-t border-stroke px-5 py-8 text-center text-[13px] text-muted">No saved scans in this date range.</p>
      )}
    </section>
  );
}
