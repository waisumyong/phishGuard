"use client";

import { useMemo, useSyncExternalStore } from "react";
import { riskLevels, type ScanResult } from "./scan";

const keyPrefix = "phishguard.scan.v1:";
const changeEvent = "phishguard:history";

function readSnapshot() {
  try {
    const storage = window.localStorage;
    const keys = Object.keys(storage).filter((key) => key.startsWith(keyPrefix)).sort();
    return JSON.stringify(keys.map((key) => storage.getItem(key)));
  } catch {
    return "[]";
  }
}

function isScanResult(value: unknown): value is ScanResult {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<ScanResult>;
  return (
    typeof record.id === "string" &&
    typeof record.url === "string" &&
    typeof record.scannedAt === "string" &&
    Number.isFinite(Date.parse(record.scannedAt)) &&
    typeof record.riskScore === "number" &&
    record.riskScore >= 0 && record.riskScore <= 100 &&
    typeof record.trustScore === "number" &&
    record.riskLevel !== undefined &&
    riskLevels.includes(record.riskLevel) &&
    Array.isArray(record.findings) &&
    record.findings.every((finding) =>
      finding && typeof finding.code === "string" && typeof finding.title === "string" &&
      typeof finding.description === "string" && typeof finding.evidence === "string" &&
      typeof finding.points === "number"
    ) &&
    Boolean(record.details && typeof record.details.hostname === "string" &&
      (record.details.redirectChain === null || (
        Array.isArray(record.details.redirectChain) && record.details.redirectChain.every((hop) => typeof hop === "string")
      )))
  );
}

function parseHistory(snapshot: string): ScanResult[] {
  const serializedRecords: (string | null)[] = JSON.parse(snapshot);
  const records: ScanResult[] = [];
  for (const serialized of serializedRecords) {
    if (!serialized) continue;
    try {
      const record: unknown = JSON.parse(serialized);
      if (isScanResult(record)) records.push(record);
    } catch {
      // One unreadable entry should not hide the rest of the history.
    }
  }
  return records;
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(changeEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(changeEvent, callback);
  };
}

export function useScanHistory() {
  const snapshot = useSyncExternalStore(subscribe, readSnapshot, () => "[]");
  return useMemo(() => parseHistory(snapshot), [snapshot]);
}

export function saveScan(result: ScanResult) {
  try {
    window.localStorage.setItem(keyPrefix + result.id, JSON.stringify(result));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(changeEvent));
  return true;
}

export function deleteScan(id: string) {
  try {
    window.localStorage.removeItem(keyPrefix + id);
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(changeEvent));
  return true;
}
