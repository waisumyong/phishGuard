"use client";

import Link from "next/link";
import { useState } from "react";
import { formatScanDate } from "@/components/history-metrics";
import { removeEmailSummary, useEmailHistory } from "@/lib/email-history";

export function EmailHistory() {
  const records = useEmailHistory();
  const [message, setMessage] = useState("");
  return (
    <section className="panel mt-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Saved Email Summaries</h2>
        <Link href="/email-scanner" className="button button-secondary">Analyze an Email</Link>
      </div>
      <p className="mt-1 text-xs text-muted">Summaries contain the scan time and finding count.</p>
      {records.length ? <ul className="mt-3 divide-y divide-stroke border-t border-stroke">
        {records.map(({ id, scannedAt, findings }) => (
          <li key={id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
            <div><time className="font-medium" dateTime={scannedAt}>{formatScanDate(scannedAt)}</time><p className="mt-0.5 text-muted">{findings} {findings === 1 ? "potential indicator" : "potential indicators"}</p></div>
            <button type="button" onClick={() => setMessage(removeEmailSummary(id) ? "Summary removed." : "This browser could not remove the summary.")} className="button button-secondary min-h-8">Remove summary</button>
          </li>
        ))}
      </ul> : <p className="mt-3 text-xs text-soft">No email summaries saved.</p>}
      {message && <p role="status" className="mt-2 text-xs text-soft">{message}</p>}
    </section>
  );
}
