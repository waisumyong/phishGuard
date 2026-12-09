"use client";

import { ArrowRight, Check, Clipboard, LoaderCircle, ScanSearch, Shield, TriangleAlert } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { AnalysisPreview, describeScan, ResultCard } from "@/components/result-card";
import { saveScan } from "@/lib/history";
import { demoUrls, parseTarget, type ScanResult } from "@/lib/scan";

export function UrlScanner() {
  const [url, setUrl] = useState("");
  const [remember, setRemember] = useState(false);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [fieldError, setFieldError] = useState("");
  const [clipboardError, setClipboardError] = useState("");
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const activeScan = useRef<AbortController | null>(null);
  const clipboardRequest = useRef(0);

  useEffect(() => () => { activeScan.current?.abort(); }, []);

  function updateUrl(value: string) {
    clipboardRequest.current++;
    setUrl(value);
    setFieldError("");
    setClipboardError("");
    setNotice(null);
  }

  async function pasteUrl() {
    const request = ++clipboardRequest.current;
    try {
      const text = (await navigator.clipboard.readText()).trim();
      if (request !== clipboardRequest.current) return;
      if (!text) {
        setClipboardError("The clipboard is empty. Enter or copy a URL first.");
      } else {
        updateUrl(text);
      }
    } catch {
      if (request !== clipboardRequest.current) return;
      setClipboardError("Clipboard access is unavailable. Paste directly into the URL field.");
    }
    input.current?.focus();
  }

  async function scanUrl(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (activeScan.current) return;
    clipboardRequest.current++;
    setClipboardError("");
    setNotice(null);

    const target = parseTarget(url);
    if (!target.ok) {
      setFieldError(target.error);
      input.current?.focus();
      return;
    }

    setFieldError("");
    setResult(null);
    setPending(true);
    const controller = new AbortController();
    activeScan.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 10_000);

    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const data = response.status < 500 ? await response.json().catch(() => null) : null;
        setNotice({
          text: typeof data?.error === "string" ? data.error : "The scan service is temporarily unavailable. Try again.",
          error: true,
        });
        return;
      }

      const scanned = (await response.json()) as ScanResult;
      setResult(scanned);
      if (remember) {
        const saved = saveScan(scanned);
        setNotice({
          text: saved ? "Saved to this browser." : "The scan finished, but this browser could not save it to history.",
          error: !saved,
        });
      }
    } catch {
      setNotice({
        text: controller.signal.aborted ? "The scan timed out. Try again." : "Could not connect to the scan service. Try again.",
        error: true,
      });
    } finally {
      window.clearTimeout(timeout);
      activeScan.current = null;
      setPending(false);
    }
  }

  function selectSample(value: string) {
    updateUrl(value);
    input.current?.focus();
  }

  return (
    <>
      <div className="grid gap-4 min-[1160px]:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
        <section aria-labelledby="scanner-heading" className="panel px-4 py-5 sm:px-6 sm:py-6">
          <h2 id="scanner-heading" className="text-lg leading-tight font-semibold tracking-[-0.02em]">Analyze a URL</h2>
          <p className="mt-1 text-[13px] text-muted">Enter a complete URL to start a security analysis.</p>

          <form noValidate onSubmit={scanUrl} className="mt-4" aria-busy={pending}>
            <label htmlFor="target-url" className="mb-2 block text-[13px] font-semibold">Target URL</label>
            <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
              <div className="group relative w-full min-w-0 sm:flex-1">
                <Shield size={17} strokeWidth={1.7} className={"pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 " + (fieldError ? "text-[#ffaaaa]" : "text-muted group-focus-within:text-accent-text")} aria-hidden="true" />
                <input
                  ref={input}
                  id="target-url"
                  name="url"
                  type="url"
                  inputMode="url"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="https://example.com/login"
                  value={url}
                  disabled={pending}
                  aria-describedby="target-help"
                  aria-invalid={Boolean(fieldError)}
                  onChange={(event) => updateUrl(event.target.value)}
                  className={"input-surface w-full py-2.5 pr-3 pl-9 font-mono text-[13px] placeholder:text-muted disabled:opacity-75 " + (fieldError ? "border-danger hover:border-danger focus:border-danger focus:ring-danger/20" : "")}
                />
              </div>
              <button type="button" onClick={pasteUrl} disabled={pending} className="button button-secondary whitespace-nowrap">
                <Clipboard size={15} className="text-soft lg:hidden 2xl:block" aria-hidden="true" />
                Paste from clipboard
              </button>
              <button
                type="button"
                disabled={pending || !url}
                onClick={() => { selectSample(""); setResult(null); }}
                className="button button-ghost whitespace-nowrap"
              >
                Clear input
              </button>
            </div>
            <p id="target-help" role={fieldError || clipboardError ? "alert" : undefined} className={"mt-2 text-xs leading-relaxed " + (fieldError || clipboardError ? "text-[#ffaaaa]" : "text-muted")}>
              {clipboardError || fieldError || "Enter a valid HTTP or HTTPS URL."}
            </p>

            <div className="mt-4 flex flex-wrap items-start justify-between gap-3 sm:flex-nowrap sm:items-center">
              <div>
                <label className="inline-flex min-h-6 cursor-pointer items-center gap-2.5 text-[13px] font-medium">
                  <span className="relative grid shrink-0 place-items-center">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(event) => setRemember(event.target.checked)}
                      disabled={pending}
                      aria-describedby="save-hint"
                      className="peer size-4 cursor-pointer appearance-none rounded-sm border border-stroke-strong bg-canvas checked:border-accent checked:bg-accent disabled:cursor-not-allowed disabled:opacity-65"
                    />
                    <Check size={12} strokeWidth={2.5} className="pointer-events-none invisible absolute text-canvas peer-checked:visible" aria-hidden="true" />
                  </span>
                  Save to scan history
                </label>
                <p id="save-hint" className="ml-[26px] text-[11px] leading-relaxed text-muted">Stored in this browser without query parameters.</p>
              </div>
              <button type="submit" disabled={pending} className="button button-primary w-full min-w-[116px] sm:w-auto">
                {pending ? <LoaderCircle size={17} className="animate-spin" aria-hidden="true" /> : <ScanSearch size={17} strokeWidth={1.8} aria-hidden="true" />}
                {pending ? "Scanning…" : "Scan URL"}
              </button>
            </div>

            {notice && (
              <p role={notice.error ? "alert" : "status"} className={"mt-3 flex items-start gap-2 text-xs leading-relaxed " + (notice.error ? "text-[#ffaaaa]" : "text-accent-text")}>
                {notice.error && <TriangleAlert size={15} className="shrink-0" aria-hidden="true" />}{notice.text}
              </p>
            )}
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-stroke pt-3.5">
            <span className="mr-1 text-[11px] font-semibold text-soft">Demo URLs</span>
            {demoUrls.map((sample) => (
              <button
                key={sample.url}
                type="button"
                onClick={() => selectSample(sample.url)}
                disabled={pending}
                title={sample.url}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-stroke bg-sidebar px-2 py-1 text-left text-[11px] leading-tight font-semibold text-accent-text transition-colors enabled:hover:border-accent/55 enabled:hover:bg-accent-inset disabled:opacity-55"
              >
                <span className={sample.label.startsWith("http") ? "font-mono" : undefined}>{sample.label}</span><ArrowRight size={13} className="shrink-0" aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>

        <AnalysisPreview result={result} pending={pending} />
      </div>

      <div role="status" aria-atomic="true" className="sr-only">
        {pending ? "Scanning URL." : result ? describeScan(result) : ""}
      </div>

      <div className="result-reveal" data-visible={Boolean(result)}>
        <div className="min-h-0 overflow-hidden">
          {result && <ResultCard key={result.id} id="latest-result" result={result} />}
        </div>
      </div>
    </>
  );
}
