"use client";

import { Database, Globe2, Search, ShieldCheck, SquareArrowOutUpRight } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { demoIndicatorNote, indicatorModes, parseIndicator, type Indicator, type IndicatorMode } from "@/lib/indicator";

const examples = ["example.com", "192.0.2.10", "https://example.com/account"];
const sources = [
  { name: "VirusTotal", type: "Threat Reputation", description: "Review known reputation reports from security vendors.", icon: ShieldCheck, local: false },
  { name: "Google Safe Browsing", type: "URL Reputation", description: "Check if a URL appears in unsafe resource records.", icon: SquareArrowOutUpRight, local: false },
  { name: "RDAP Lookup", type: "Registration Intelligence", description: "Retrieve publicly available registration information.", icon: Globe2, local: false },
  { name: "Local Reputation Database", type: "Local Examples", description: "Identify reserved indicators from the bundled demonstration records.", icon: Database, local: true },
];

export function ThreatIntelligence() {
  const [mode, setMode] = useState<IndicatorMode>("auto");
  const [value, setValue] = useState("");
  const [local, setLocal] = useState(true);
  const [result, setResult] = useState<{ indicator: Indicator; note: string | null; local: boolean } | null>(null);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  function update(text: string) { setValue(text); setError(""); setResult(null); }

  async function paste() {
    try {
      update(await navigator.clipboard.readText());
    } catch {
      setError("Clipboard access is unavailable. Paste directly into the indicator field.");
    }
    input.current?.focus();
  }

  function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const indicator = parseIndicator(value, mode);
    if (!indicator) {
      setError("Enter a valid domain, IP address, or HTTP(S) URL that matches the selected type.");
      input.current?.focus();
      return;
    }
    setError("");
    setResult({ indicator, note: local ? demoIndicatorNote(indicator) : null, local });
  }

  return <div className="space-y-4">
    <section className="panel p-4 sm:p-6">
      <h2 className="text-lg font-semibold">IOC Lookup</h2>
      <p className="mt-1 text-[13px] text-muted">Investigate an Indicator of Compromise using the available intelligence sources.</p>
      <form onSubmit={lookup} className="mt-4">
        <div role="group" aria-label="Indicator type" className="grid max-w-[440px] grid-cols-2 gap-1 rounded-lg border border-stroke bg-inset p-1 sm:grid-cols-4">
          {indicatorModes.map(({ value: kind, label }) => <button type="button" key={kind} aria-pressed={mode === kind}
            onClick={() => { setMode(kind); setError(""); setResult(null); }}
            className={"button min-h-8 px-1.5 text-xs " + (mode === kind ? "bg-accent-inset text-accent-text" : "text-soft hover:bg-panel")}>{label}</button>)}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 min-[1160px]:flex-nowrap">
          <div className="relative w-full min-w-0 min-[1160px]:flex-1">
            <Search size={17} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input ref={input} aria-label="Indicator" aria-describedby="lookup-help" aria-invalid={Boolean(error)} value={value} onChange={(event) => update(event.target.value)}
              spellCheck={false} autoComplete="off" placeholder="Enter a domain, IP address, or URL…" className="input-surface w-full py-2.5 pr-3 pl-9 font-mono text-xs placeholder:text-muted" />
          </div>
          <button type="button" onClick={paste} className="button button-secondary whitespace-nowrap">Paste from Clipboard</button>
          <button type="button" onClick={() => { update(""); input.current?.focus(); }} disabled={!value} className="button whitespace-nowrap hover:bg-inset">Clear Input</button>
          <button type="submit" className="button button-primary whitespace-nowrap"><Search size={16} aria-hidden="true" />Investigate IOC</button>
        </div>
        <div id="lookup-help" className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-muted">
          {error ? <p role="alert" className="text-[#ffaaaa]">{error}</p> : <p>Choose an indicator type, or let PhishGuard identify it automatically.</p>}
          <p>Local lookup · No network requests</p>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs"><span className="font-semibold text-soft">Demo Indicators</span>
          {examples.map((example) => <button type="button" key={example} onClick={() => { setMode("auto"); update(example); input.current?.focus(); }} className="rounded-md border border-stroke bg-sidebar px-2 py-1.5 font-mono text-[11px] text-accent-text hover:bg-accent-inset">{example}</button>)}
        </div>
      </form>
    </section>

    {result && <div role="status" className="space-y-1 rounded-lg border border-stroke bg-inset p-4 text-xs leading-relaxed text-soft">
      <p className="font-semibold text-ink">Detected type: {indicatorModes.find(({ value }) => value === result.indicator.kind)?.label}</p>
      <p className="font-mono wrap-anywhere">{result.indicator.value}</p>
      <p>{result.local ? result.note ?? "No record in the local example database. This provides no reputation verdict." : "Local example database was not selected."}</p>
    </div>}

    <section>
      <h2 className="mb-3 font-semibold">Intelligence Sources</h2>
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {sources.map(({ name, type, description, icon: Icon, local }) => <article key={name} className="panel p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className={"tile size-8 " + (local ? "bg-accent-inset text-accent-text" : "bg-[#273548] text-soft")}><Icon size={17} aria-hidden="true" /></span>
            <span className={"status-pill " + (local ? "bg-accent-inset text-accent-text" : "bg-[#273548] text-soft")}>{local ? "Available" : "Planned"}</span>
          </div>
          <h3 className="text-sm font-semibold">{name}</h3><p className="mt-1 text-[11px] text-muted">{type}</p>
          <p className="mt-1 text-xs leading-relaxed text-soft">{description}</p>
        </article>)}
      </div>
    </section>

    <section className="panel p-4 sm:px-5">
      <h2 className="text-sm font-semibold">Intelligence Source Selection</h2>
      <div className="mt-3 grid gap-2.5 text-xs sm:grid-cols-2 xl:grid-cols-4">
        {sources.map(({ name, local: available }) => <label key={name} className={"flex items-center gap-2 " + (available ? "" : "text-muted")}>
          <input type="checkbox" className="size-4 shrink-0 accent-accent" disabled={!available} checked={available && local}
            onChange={(event) => { setLocal(event.target.checked); setResult(null); }} /> {name}
        </label>)}
      </div>
    </section>

    <div className="grid gap-4 lg:grid-cols-2">
      <IntelligencePanel title="Domain Intelligence" checked={Boolean(result?.indicator.domain)}
        rows={[["Input Domain", result?.indicator.domain], ["Registered Domain", null], ["Registrar", null], ["Registration Date", null], ["Domain Age", null], ["Expiration Date", null]]} />
      <IntelligencePanel title="IP Intelligence" checked={Boolean(result?.indicator.ip)}
        rows={[["IP Address", result?.indicator.ip], ["IP Version", result?.indicator.version], ["Country / Region", null], ["Autonomous System Number (ASN)", null], ["Network Organization", null], ["Hosting Provider", null]]} />
    </div>
  </div>;
}

function IntelligencePanel({ title, checked, rows }: { title: string; checked: boolean; rows: [string, string | number | null | undefined][] }) {
  return <section className="panel p-4 sm:p-5">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-semibold">{title}</h2><span className="status-pill bg-[#273548] text-soft">{checked ? "Parsed locally" : "Not queried"}</span>
    </div>
    <dl className="divide-y divide-stroke">
      {rows.map(([label, value]) => <div key={label} className="flex items-start justify-between gap-3 py-2 text-xs"><dt className="text-soft">{label}</dt><dd className={"min-w-0 text-right wrap-anywhere " + (value ? "font-mono" : "text-muted")}>{value ?? "Not queried"}</dd></div>)}
    </dl>
  </section>;
}
