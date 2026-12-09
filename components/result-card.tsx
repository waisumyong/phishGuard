"use client";

import { ArrowDown, Check, Clipboard, Link2, LoaderCircle, Search, Shield, ShieldCheck, TriangleAlert } from "lucide-react";
import { useId, useState } from "react";
import { RiskBadge, riskIcons } from "@/components/risk-badge";
import { TechnicalDetails } from "@/components/technical-details";
import { riskLabels, type RiskLevel, type ScanResult } from "@/lib/scan";

const assessment: Record<RiskLevel, string> = {
  safe: "Few or no risk indicators were detected.",
  suspicious: "Risk indicators were detected. Review the findings before opening this URL.",
  malicious: "High-risk indicators suggest this URL could be used for phishing.",
};

const scoreBands = [
  { level: "safe", label: "Low risk", range: "0–29" },
  { level: "suspicious", label: "Suspicious", range: "30–69" },
  { level: "malicious", label: "High risk", range: "70–100" },
] as const;

export function AnalysisPreview({ result, pending }: { result: ScanResult | null; pending: boolean }) {
  const StatusIcon = result ? riskIcons[result.riskLevel] : Shield;

  return (
    <section aria-labelledby="preview-heading" className="panel flex min-h-[228px] flex-col">
      <h2 id="preview-heading" className="border-b border-stroke/85 px-5 py-4 text-base font-semibold sm:px-6">
        Analysis Results
      </h2>
      <div className="flex min-w-0 flex-1 flex-col items-center justify-center px-5 py-7 text-center">
        {pending ? (
          <>
            <span className="tile size-14 rounded-2xl border border-[#2b5157] bg-[#172f39] text-accent-text">
              <LoaderCircle size={26} className="animate-spin" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-sm font-semibold">Scanning URL</h3>
            <p className="mt-2 text-[13px] text-muted">Checking URL structure for risk indicators.</p>
          </>
        ) : result ? (
          <>
            <span data-risk={result.riskLevel} className="tile risk-tone size-14 rounded-2xl border border-current/20">
              <StatusIcon size={27} strokeWidth={1.65} aria-hidden="true" />
            </span>
            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
              <RiskBadge level={result.riskLevel} />
              <span className="font-mono text-[13px] font-semibold">{result.riskScore}/100 <span className="font-sans font-normal text-muted">risk</span></span>
            </div>
            <p className="mt-2 max-w-65 font-mono text-xs leading-relaxed text-muted wrap-anywhere">{result.details.hostname}</p>
            <a href="#latest-result" className="mt-3 inline-flex min-h-8 items-center gap-1.5 rounded text-xs font-semibold text-accent-text hover:underline">
              View findings <ArrowDown size={13} aria-hidden="true" />
            </a>
          </>
        ) : (
          <>
            <div className="scan-illustration relative grid h-[76px] w-[136px] place-items-center">
              <span className="absolute size-[74px] rounded-[23px] border border-[#31545e]/55" aria-hidden="true" />
              <span className="tile relative size-[60px] rounded-2xl border border-[#2c505d] bg-[#172e3a] text-accent-text">
                <Shield size={28} strokeWidth={1.65} aria-hidden="true" />
                <Search size={16} strokeWidth={1.8} className="absolute right-[12px] bottom-[12px] rounded-sm bg-[#172e3a]" aria-hidden="true" />
              </span>
            </div>
            <h3 className="mt-3 text-base font-semibold">No analysis results yet</h3>
            <p className="mt-2 max-w-68 text-[13px] leading-relaxed text-muted">
              Submit a URL to view its risk score, URL breakdown, and detection findings.
            </p>
          </>
        )}
      </div>
    </section>
  );
}

export function ResultCard({ result, id }: { result: ScanResult; id?: string }) {
  const headingId = useId();
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const findingCount = result.findings.length;
  const totalPoints = result.findings.reduce((sum, finding) => sum + finding.points, 0);

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(result.url);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  }

  return (
    <section id={id} aria-labelledby={headingId} className="panel overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-stroke bg-inset/65 px-4 py-4 sm:px-6">
        <div className="flex min-w-0 items-start gap-3">
          <span className="tile size-10 bg-accent-inset text-accent-text">
            <Link2 size={19} strokeWidth={1.7} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id={headingId} className="text-sm font-semibold">Analysis Result</h2>
            <p className="mt-1 font-mono text-xs leading-relaxed text-soft wrap-anywhere">{result.url}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <code className="text-[11px] text-muted">{result.id}</code>
          <button type="button" className="button button-secondary" onClick={copyUrl}>
            {copyStatus === "copied" ? <Check size={15} aria-hidden="true" /> : <Clipboard size={15} aria-hidden="true" />}
            {copyStatus === "copied" ? "Copied" : "Copy URL"}
          </button>
          {copyStatus === "failed" && <p role="status" className="text-xs text-soft">Select the URL to copy it manually.</p>}
        </div>
      </header>

      <div data-risk={result.riskLevel} className="space-y-5 p-4 sm:p-6">
        <div className="grid items-stretch gap-4 md:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          <section className="rounded-lg border border-stroke bg-panel p-4">
            <h3 className="text-sm font-semibold">Risk Assessment</h3>
            <div className="mt-4 flex flex-wrap items-center gap-4 sm:gap-5">
              <div
                className="grid size-[102px] shrink-0 place-items-center rounded-full"
                style={{ background: "conic-gradient(var(--risk-color) " + result.riskScore + "%, var(--color-stroke) 0)" }}
              >
                <div className="grid size-[88px] content-center justify-items-center rounded-full bg-panel">
                  <span className="font-mono text-xl font-bold tracking-[-0.08em]">{result.riskScore}<span className="text-base text-soft">/100</span></span>
                  <span className="mt-0.5 text-[10px] text-muted">Risk score</span>
                </div>
              </div>
              <div className="min-w-[10rem] flex-1">
                <RiskBadge level={result.riskLevel} />
                <p className="mt-2 max-w-xs text-[13px] leading-relaxed">{assessment[result.riskLevel]}</p>
                <p className="mt-1 text-xs text-muted">
                  {result.riskLevel === "safe" ? <><span className="font-mono">{result.trustScore}/100</span> heuristic trust score</> : findingCount + (findingCount === 1 ? " triggered risk indicator" : " triggered risk indicators")}
                </p>
              </div>
            </div>
            <ul aria-label="Risk score bands" className="mt-4 grid grid-cols-3 gap-2">
              {scoreBands.map(({ level, label, range }) => {
                const selected = level === result.riskLevel;
                return (
                  <li key={level} className={"min-w-0 rounded-lg border px-2 py-2 sm:px-2.5 " + (selected ? "risk-tone border-current/40" : "border-stroke bg-inset text-soft")}>
                    <span className="block text-[10px] font-medium">{label}</span>
                    <span className="mt-0.5 block font-mono text-[11px] font-semibold">{range}</span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="rounded-lg border border-stroke bg-panel p-4">
            <h3 className="text-sm font-semibold">Detection Summary</h3>
            <dl className="mt-3 divide-y divide-stroke/80 text-xs">
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-muted">Scan status</dt><dd className="font-semibold text-accent-text">Completed</dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-muted">Detection method</dt><dd className="text-right font-medium">Static, rule-based</dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-muted">URL scheme</dt><dd className="font-mono">{result.details.protocol}</dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-muted">Triggered risk indicators</dt><dd className="font-mono">{findingCount}</dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-muted">Threat intelligence</dt><dd className="text-right font-medium">Not checked</dd>
              </div>
            </dl>
          </section>
        </div>

        <section>
          <h3 className="text-base font-semibold">Detection Findings</h3>
          {findingCount > 0 ? (
            <>
              <ul className="mt-3 space-y-2">
                {result.findings.map((finding) => (
                  <li key={finding.code} className="flex items-start gap-2.5 rounded-lg border border-stroke bg-inset px-3 py-3 sm:gap-3.5 sm:px-3.5">
                    <span className="finding-icon"><TriangleAlert size={17} aria-hidden="true" /></span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <p className="text-[13px] font-semibold">{finding.title}</p>
                        <code className="rounded bg-canvas px-1.5 py-0.5 text-[10px] text-soft">{finding.code}</code>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-muted">{finding.description}</p>
                      <p className="mt-1.5 flex flex-wrap items-baseline gap-1.5 text-[11px] text-muted">
                        Evidence <code className="rounded bg-canvas px-1.5 py-0.5 text-ink wrap-anywhere">{finding.evidence}</code>
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-semibold text-[#ffc353] sm:text-sm">+{finding.points}<span className="hidden sm:inline"> pts</span></span>
                  </li>
                ))}
              </ul>
              <p className="mt-2.5 rounded-lg border border-stroke bg-canvas px-3 py-2.5 text-xs text-muted">
                Score calculation <span className="ml-2 font-mono text-soft">{result.findings.map(({ points }) => points).join(" + ")} = </span>
                <strong className="ml-0.5 font-mono text-[var(--risk-fg)]">{result.riskScore}/100</strong>
                {totalPoints > 100 && <span className="ml-2">(capped from {totalPoints})</span>}
              </p>
            </>
          ) : (
            <div className="mt-3 flex items-start gap-3 rounded-lg border border-stroke bg-inset px-3.5 py-3">
              <ShieldCheck size={18} className="shrink-0 text-accent-text" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-soft">No rules were triggered. Use the score as one signal when deciding whether to trust a URL.</p>
            </div>
          )}
        </section>

        <TechnicalDetails details={result.details} />
      </div>
    </section>
  );
}

export function describeScan(result: ScanResult) {
  return "Scan complete. " + riskLabels[result.riskLevel] + ". Risk score " + result.riskScore + " out of 100.";
}
