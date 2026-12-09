"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { EmailReport } from "./email-analysis";

type Summary = { id: string; scannedAt: string; findings: number };
const prefix = "phishguard.email-summary.v1:";
const change = "phishguard:email-history";

function snapshot() {
  try {
    return JSON.stringify(Object.keys(localStorage).filter((key) => key.startsWith(prefix)).sort().map((key) => localStorage.getItem(key)));
  } catch {
    return "[]";
  }
}

function subscribe(callback: () => void) {
  window.addEventListener(change, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(change, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useEmailHistory() {
  const saved = useSyncExternalStore(subscribe, snapshot, () => "[]");
  return useMemo(() => {
    const records: Summary[] = [];
    for (const item of JSON.parse(saved) as (string | null)[]) {
      if (!item) continue;
      try {
        const value = JSON.parse(item) as Partial<Summary> | null;
        if (value && typeof value.id === "string" && typeof value.scannedAt === "string" && Number.isFinite(Date.parse(value.scannedAt)) &&
          typeof value.findings === "number" && Number.isInteger(value.findings) && value.findings >= 0) {
          records.push({ id: value.id, scannedAt: value.scannedAt, findings: value.findings });
        }
      } catch {
        // Leave the rest of the history visible if one record is damaged.
      }
    }
    return records.sort((a, b) => b.scannedAt.localeCompare(a.scannedAt));
  }, [saved]);
}

export function saveEmailSummary(report: EmailReport) {
  try {
    const summary: Summary = { id: crypto.randomUUID(), scannedAt: new Date().toISOString(), findings: report.findings.length };
    localStorage.setItem(prefix + summary.id, JSON.stringify(summary));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(change));
  return true;
}

export function removeEmailSummary(id: string) {
  try {
    localStorage.removeItem(prefix + id);
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(change));
  return true;
}
