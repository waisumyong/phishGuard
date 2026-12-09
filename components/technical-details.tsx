import { ChevronDown, CodeXml } from "lucide-react";
import type { ScanDetails } from "@/lib/scan";

const certificateStatus: Record<ScanDetails["sslStatus"], string> = {
  not_checked: "Certificate not checked",
  not_applicable: "No TLS (HTTP URL)",
  valid: "Valid",
  invalid: "Invalid",
};

export function TechnicalDetails({ details }: { details: ScanDetails }) {
  const rows = [
    { label: "Domain Age", value: details.domainAgeDays === null ? "Not checked" : details.domainAgeDays + " days", mono: details.domainAgeDays !== null },
    { label: "SSL Certificate Status", value: certificateStatus[details.sslStatus] },
    { label: "Server Location", value: details.serverLocation ?? "Not checked" },
    { label: "Hostname", value: details.hostname, mono: true },
    { label: "IP Address", value: details.ipAddress ?? "No IP address in URL", mono: Boolean(details.ipAddress) },
    { label: "URL Length", value: details.urlLength + " characters", mono: true },
  ];

  return (
    <details className="technical-details group/technical mt-4 overflow-hidden rounded-lg border border-stroke bg-inset">
      <summary className="flex min-h-12 list-none items-center gap-2.5 rounded-lg px-3.5 text-sm font-semibold transition-colors hover:bg-panel focus-visible:outline-offset-[-3px] [&::-webkit-details-marker]:hidden">
        <CodeXml size={17} className="text-accent-text" aria-hidden="true" />
        Technical Details
        <ChevronDown size={17} className="ml-auto text-muted transition-transform group-open/technical:rotate-180" aria-hidden="true" />
      </summary>
      <div className="technical-content border-t border-stroke p-3.5 sm:p-4">
        <dl className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map(({ label, value, mono }) => (
            <div key={label} className="min-w-0 rounded-lg border border-stroke bg-canvas px-3 py-2.5">
              <dt className="text-xs text-muted">{label}</dt>
              <dd className={"mt-1 text-xs leading-relaxed wrap-anywhere " + (mono ? "font-mono" : "font-medium")}>{value}</dd>
            </div>
          ))}
          <div className="min-w-0 rounded-lg border border-stroke bg-canvas px-3 py-2.5 sm:col-span-2 xl:col-span-3">
            <dt className="text-xs text-muted">Redirect Chain</dt>
            <dd className="mt-1 text-xs leading-relaxed">
              {details.redirectChain === null ? "Not checked" : details.redirectChain.length === 0 ? "No redirects found" : (
                <ol className="list-decimal space-y-1 pl-5 font-mono wrap-anywhere">
                  {details.redirectChain.map((hop, index) => <li key={index}>{hop}</li>)}
                </ol>
              )}
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-xs leading-relaxed text-muted">Domain age, certificate, redirects, and server location require a live data source.</p>
      </div>
    </details>
  );
}
