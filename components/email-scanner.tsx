"use client";

import { FileText, Info, Link2, Mail, Paperclip, ShieldCheck, TriangleAlert, Upload, UserRound } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { analyzeEmail, demoEmail, maxEmailBytes, type EmailReport } from "@/lib/email-analysis";

import { saveEmailSummary } from "@/lib/email-history";

const capabilities = [
  { title: "Sender Analysis", icon: UserRound, items: ["From and Reply-To", "Sender domain consistency"] },
  { title: "Email Authentication", icon: ShieldCheck, items: ["Reported SPF, DKIM, and DMARC values", "Authentication findings"] },
  { title: "Embedded URL Analysis", icon: Link2, items: ["Extract HTTP and HTTPS URLs", "Flag unencrypted links"] },
  { title: "Attachment Metadata", icon: Paperclip, items: ["Names declared in MIME headers", "Executable file extensions"] },
];

export function EmailScanner() {
  const [mode, setMode] = useState<"text" | "file">("text");
  const [source, setSource] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [options, setOptions] = useState({ links: true, attachments: true, headers: true });
  const [report, setReport] = useState<EmailReport | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [save, setSave] = useState(false);
  const [saved, setSaved] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const sourceInput = useRef<HTMLTextAreaElement>(null);

  function clearResult() { setError(""); setReport(null); setSaved(false); }

  function chooseFile(value: File | undefined) {
    clearResult();
    setFile(null);
    if (!value) return;
    if (!/\.eml$/i.test(value.name) || value.size > maxEmailBytes || !value.size) {
      setError("Choose a nonempty .eml file of 10 MB or less.");
      return;
    }
    setFile(value);
  }

  async function paste() {
    try {
      const value = await navigator.clipboard.readText();
      setSource(value);
      clearResult();
    } catch {
      setError("Clipboard access is unavailable. Paste directly into the text area.");
    }
    sourceInput.current?.focus();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearResult();
    if (!Object.values(options).some(Boolean)) {
      setError("Select at least one analysis option.");
      return;
    }
    setBusy(true);
    try {
      const raw = mode === "file" ? await file?.text() : source;
      if (!raw?.trim()) setError(mode === "file" ? "Choose an .eml file first." : "Paste email source or load the demo email.");
      else if (mode === "text" && new Blob([raw]).size > maxEmailBytes) setError("Email source is limited to 10 MB.");
      else {
        const analyzed = analyzeEmail(raw, options);
        setReport(analyzed);
        if (save) {
          const success = saveEmailSummary(analyzed);
          setSaved(success);
          if (!success) setError("This browser could not save the summary.");
        }
      }
    } catch {
      setError("This browser could not read the selected file.");
    } finally {
      setBusy(false);
    }
  }

  return <>
    <div className="grid gap-4 min-[1160px]:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
      <section className="panel p-4 sm:p-6">
        <h2 className="text-lg font-semibold">Analyze an Email</h2>
        <p className="mt-1 text-[13px] text-muted">Submit raw email content or an EML file for static security analysis.</p>
        <form onSubmit={submit} className="mt-4 space-y-3.5" aria-busy={busy}>
          <div role="group" aria-label="Email input method" className="grid grid-cols-2 gap-1 rounded-lg border border-stroke bg-inset p-1">
            <button type="button" aria-pressed={mode === "text"} disabled={busy} onClick={() => { setMode("text"); clearResult(); }} className={"button min-h-8 px-2 " + (mode === "text" ? "bg-accent-inset text-accent-text" : "text-soft hover:bg-panel")}><Mail size={15} aria-hidden="true" /> Paste Email Source</button>
            <button type="button" aria-pressed={mode === "file"} disabled={busy} onClick={() => { setMode("file"); clearResult(); }} className={"button min-h-8 px-2 " + (mode === "file" ? "bg-accent-inset text-accent-text" : "text-soft hover:bg-panel")}><Upload size={15} aria-hidden="true" /> Upload .eml File</button>
          </div>
          {mode === "text" ? (
            <div>
              <label htmlFor="email-source" className="mb-2 block text-[13px] font-semibold">Raw Email Content / Headers</label>
              <textarea id="email-source" ref={sourceInput} rows={7} value={source} disabled={busy} onChange={(event) => { setSource(event.target.value); clearResult(); }}
                spellCheck={false} placeholder={"From:\nTo:\nSubject:\nDate:\nAuthentication-Results:"}
                className="input-surface block w-full resize-y p-3 font-mono text-xs leading-relaxed placeholder:text-muted" />
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" onClick={paste} disabled={busy} className="button button-secondary">Paste from Clipboard</button>
                <button type="button" onClick={() => { setSource(""); clearResult(); }} disabled={busy || !source} className="button hover:bg-inset">Clear Input</button>
                <button type="button" onClick={() => { setSource(demoEmail); clearResult(); }} disabled={busy} className="button button-secondary">Load Demo Email</button>
              </div>
            </div>
          ) : (
            <div>
              <p className="mb-2 text-[13px] font-semibold">EML File</p>
              <div onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); if (!busy) chooseFile(event.dataTransfer.files[0]); }}
                className="grid justify-items-center gap-2 rounded-lg border border-dashed border-stroke-strong bg-canvas p-6 text-center">
                <span className="tile size-9 bg-inset text-soft"><Upload size={17} aria-hidden="true" /></span>
                <p className="text-sm font-semibold">Drag and drop an EML file here</p>
                <p className="text-xs text-muted">.eml · Maximum 10 MB</p>
                <input ref={fileInput} type="file" accept=".eml,message/rfc822" aria-label="EML file" className="hidden" onChange={(event) => { chooseFile(event.target.files?.[0]); event.target.value = ""; }} />
                <button type="button" className="button button-secondary" disabled={busy} onClick={() => fileInput.current?.click()}>Browse Files</button>
              </div>
              {file && <div className="mt-2 flex items-center gap-2 rounded-lg border border-stroke bg-inset px-3 text-xs">
                <FileText size={16} className="shrink-0 text-muted" aria-hidden="true" /><span className="min-w-0 flex-1 wrap-anywhere">{file.name}</span>
                <button type="button" className="button px-1 hover:text-accent-text" disabled={busy} onClick={() => chooseFile(undefined)}>Remove File</button>
              </div>}
            </div>
          )}
          <fieldset className="grid gap-x-3 gap-y-2 pt-1 sm:grid-cols-2" disabled={busy}>
            <legend className="mb-2 text-xs font-semibold text-soft">Analysis options</legend>
            {([["links", "Extract embedded URLs"], ["attachments", "Inspect attachment metadata"], ["headers", "Analyze email headers"]] as const).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-xs">
                <input type="checkbox" className="size-4 accent-accent" checked={options[key]} onChange={(event) => { setOptions({ ...options, [key]: event.target.checked }); clearResult(); }} />{label}
              </label>
            ))}
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" className="size-4 accent-accent" checked={save} onChange={(event) => setSave(event.target.checked)} /> Save summary to history
            </label>
          </fieldset>
          {saved && <p role="status" className="text-xs text-accent-text">Summary saved to history.</p>}
          {error && <p role="alert" className="text-xs text-[#ffaaaa]">{error}</p>}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs leading-relaxed text-muted">Email source stays in this browser for the analysis.</p>
            <button type="submit" className="button button-primary" disabled={busy}>{busy ? "Analyzing…" : "Analyze Email"}</button>
          </div>
        </form>
      </section>
      <section className="panel flex min-h-64 flex-col">
        <h2 className="border-b border-stroke px-5 py-4 text-base font-semibold">Analysis Results</h2>
        {report ? <EmailResults report={report} options={options} /> : (
          <div className="grid flex-1 content-center justify-items-center px-5 py-8 text-center">
            <span className="tile size-14 rounded-2xl border border-[#2c505d] bg-[#172e3a] text-accent-text"><Mail size={27} aria-hidden="true" /></span>
            <p className="mt-4 text-base font-semibold">No analysis results yet</p>
            <p className="mt-2 max-w-68 text-[13px] leading-relaxed text-muted">Submit an email to review its headers, links, attachment metadata, and potential risk indicators.</p>
          </div>
        )}
      </section>
    </div>
    <div className="mt-4 flex gap-3 rounded-lg border border-stroke bg-inset p-4 text-[13px] leading-relaxed text-soft"><Info size={17} className="shrink-0 text-accent-text" aria-hidden="true" /><p><strong className="text-ink">Static analysis only.</strong> The scanner reads plain source without opening links, rendering HTML, or executing attachments. Authentication values come from the supplied headers.</p></div>
    <section className="mt-5">
      <h2 className="text-base font-semibold">Email Detection Capabilities</h2>
      <div className="mt-3 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
        {capabilities.map(({ title, icon: Icon, items }) => <article key={title} className="panel p-4">
          <h3 className="flex items-center gap-2.5 text-sm font-semibold"><span className="tile size-8 bg-[#263448] text-soft"><Icon size={17} aria-hidden="true" /></span>{title}</h3>
          <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-muted">{items.map((item) => <li key={item}>{item}</li>)}</ul>
        </article>)}
      </div>
    </section>
  </>;
}

function EmailResults({ report, options }: { report: EmailReport; options: { links: boolean; headers: boolean; attachments: boolean } }) {
  return <div className="space-y-4 p-4 text-xs sm:p-5">
    <div role="status" className={"flex items-center gap-2 rounded-lg border border-stroke p-3 font-semibold " + (report.findings.length ? "bg-[#423525] text-[#ffc353]" : "bg-accent-inset text-accent-text")}>
      {report.findings.length ? <TriangleAlert size={17} aria-hidden="true" /> : <ShieldCheck size={17} aria-hidden="true" />}
      {report.findings.length ? report.findings.length + " potential risk indicators" : "No indicators found by selected checks"}
    </div>
    {report.findings.length > 0 && <ul className="list-disc space-y-1.5 pl-4 leading-relaxed text-soft">{report.findings.map((finding) => <li key={finding}>{finding}</li>)}</ul>}
    {options.headers && <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 border-t border-stroke pt-3">
      {[["From", report.sender], ["Reply-To", report.replyTo], ["Subject", report.subject], ...report.authentication.map(({ method, value }) => [method, value])].map(([label, value]) => (
        <div key={label} className="contents"><dt className="text-muted">{label}</dt><dd className="wrap-anywhere">{value || "Not reported"}</dd></div>
      ))}
    </dl>}
    {options.links && <ResultList label="Embedded URLs" values={report.links} empty="No HTTP(S) URLs found in the raw body." />}
    {options.attachments && <ResultList label="Attachment names" values={report.attachments} empty="No attachment names found in the supplied source." />}
  </div>;
}

function ResultList({ label, values, empty }: { label: string; values: string[]; empty: string }) {
  return <div className="border-t border-stroke pt-3">
    <h3 className="font-semibold">{label}</h3>
    {values.length ? <ul className="mt-2 max-h-48 space-y-1 overflow-auto font-mono text-soft">{values.map((value) => <li key={value} className="wrap-anywhere">{value}</li>)}</ul> : <p className="mt-2 text-muted">{empty}</p>}
  </div>;
}
