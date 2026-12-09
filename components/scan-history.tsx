"use client";

import { ArrowDown, ArrowRight, ChevronDown, ChevronLeft, ChevronRight, History, Info, Plus, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { calendarStart, countRisks, formatScanDate, HistoryMetrics, ScoreMini } from "@/components/history-metrics";
import { ResultCard } from "@/components/result-card";
import { RiskBadge } from "@/components/risk-badge";
import { deleteScan, useScanHistory } from "@/lib/history";
import { riskLabels, riskLevels, type RiskLevel, type ScanResult } from "@/lib/scan";

type SortBy = "date" | "score";

export function ScanHistory({ initialSelection }: { initialSelection: string | null }) {
  const records = useScanHistory();
  const [query, setQuery] = useState("");
  const [risk, setRisk] = useState<RiskLevel | "all">("all");
  const [days, setDays] = useState(0);
  const [sort, setSort] = useState<{ field: SortBy; ascending: boolean }>({ field: "date", ascending: false });
  const [pageSize, setPageSize] = useState(8);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(initialSelection);
  const [pendingDelete, setPendingDelete] = useState<ScanResult | null>(null);
  const [storageMessage, setStorageMessage] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const detail = useRef<HTMLDivElement>(null);

  const lowerQuery = query.trim().toLowerCase();
  const start = days ? calendarStart(days, new Date()).getTime() : 0;
  const matches = records.filter((record) => (
    (risk === "all" || record.riskLevel === risk) &&
    (!days || Date.parse(record.scannedAt) >= start) &&
    (!lowerQuery || (record.url + " " + record.id).toLowerCase().includes(lowerQuery))
  )).sort((a, b) => {
    const comparison = sort.field === "score"
      ? a.riskScore - b.riskScore
      : Date.parse(a.scannedAt) - Date.parse(b.scannedAt);
    return sort.ascending ? comparison : -comparison;
  });
  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const offset = (currentPage - 1) * pageSize;
  const pageRecords = matches.slice(offset, offset + pageSize);
  const selected = records.find((record) => record.id === selectedId);

  useEffect(() => {
    if (selected) detail.current?.scrollIntoView({ block: "start" });
  }, [selected]);

  function resetFilters() {
    setQuery("");
    setRisk("all");
    setDays(0);
    setPage(1);
  }

  function changeSort(field: SortBy) {
    setSort((previous) => ({ field, ascending: previous.field === field ? !previous.ascending : false }));
    setPage(1);
  }

  function confirmDeletion() {
    if (!pendingDelete) return;
    if (deleteScan(pendingDelete.id)) {
      if (selectedId === pendingDelete.id) setSelectedId(null);
      setStorageMessage("Scan record deleted.");
    } else {
      setStorageMessage("This browser could not delete the scan record.");
    }
    dialog.current?.close();
  }

  return (
    <div className="space-y-4">
      <HistoryMetrics counts={countRisks(records)} />

      <section aria-label="History filters" className="panel grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,2fr)_minmax(7.5rem,0.75fr)_minmax(7.5rem,0.75fr)_auto] xl:items-end">
        <div className="sm:col-span-2 xl:col-span-1">
          <label htmlFor="history-search" className="mb-1.5 block text-xs font-medium text-soft">Search records</label>
          <span className="relative block">
            <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              id="history-search"
              type="search"
              value={query}
              onChange={(event) => { setQuery(event.target.value); setPage(1); }}
              placeholder="Search URL, domain, or scan ID…"
              className="input-surface block w-full py-2 pr-3 pl-9 text-[13px] placeholder:text-muted"
            />
          </span>
        </div>
        <div>
          <label htmlFor="history-risk" className="mb-1.5 block text-xs font-medium text-soft">Risk Level</label>
          <span className="relative block">
            <select
              id="history-risk"
              value={risk}
              onChange={(event) => { setRisk(event.target.value as RiskLevel | "all"); setPage(1); }}
              className="input-surface block w-full appearance-none px-3 pr-8 text-[13px]"
            >
              <option value="all">All Risk Levels</option>
              {riskLevels.map((level) => <option key={level} value={level}>{riskLabels[level]}</option>)}
            </select>
            <ChevronDown size={15} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted" aria-hidden="true" />
          </span>
        </div>
        <div>
          <label htmlFor="history-date" className="mb-1.5 block text-xs font-medium text-soft">Date Range</label>
          <span className="relative block">
            <select
              id="history-date"
              value={days}
              onChange={(event) => { setDays(Number(event.target.value)); setPage(1); }}
              className="input-surface block w-full appearance-none px-3 pr-8 text-[13px]"
            >
              <option value={0}>All Time</option>
              <option value={1}>Today</option>
              <option value={7}>Last 7 Days</option>
              <option value={30}>Last 30 Days</option>
            </select>
            <ChevronDown size={15} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted" aria-hidden="true" />
          </span>
        </div>
        <button type="button" className="button button-secondary min-h-11 sm:justify-self-start" onClick={resetFilters}>Reset Filters</button>
      </section>

      <section aria-labelledby="saved-scans-heading" className="panel overflow-hidden">
        <header className="flex flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-5">
          <h2 id="saved-scans-heading" className="text-base font-semibold">Saved Scans</h2>
          <span className="text-xs text-muted">Local records</span>
        </header>
        {matches.length > 0 ? (
          <>
            <table className="block w-full border-collapse text-left text-xs md:table">
              <thead className="hidden border-y border-stroke bg-inset text-muted md:table-header-group">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-medium">Scan ID</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">URL / Domain</th>
                  <th scope="col" className="px-3 py-2.5 font-medium" aria-sort={sort.field === "score" ? sort.ascending ? "ascending" : "descending" : undefined}>
                    <SortButton active={sort.field === "score"} ascending={sort.ascending} onClick={() => changeSort("score")}>Risk Score</SortButton>
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Risk Level</th>
                  <th scope="col" className="px-3 py-2.5 font-medium" aria-sort={sort.field === "date" ? sort.ascending ? "ascending" : "descending" : undefined}>
                    <SortButton active={sort.field === "date"} ascending={sort.ascending} onClick={() => changeSort("date")}>Scan Date</SortButton>
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="block border-t border-stroke md:table-row-group md:border-t-0">
                {pageRecords.map((record) => (
                  <tr key={record.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2 border-b border-stroke/85 px-4 py-3.5 even:bg-inset/40 md:table-row md:p-0">
                    <td className="hidden px-4 py-3 font-mono text-[11px] whitespace-nowrap text-muted md:table-cell">{record.id}</td>
                    <td className="col-span-2 block min-w-0 font-mono text-[11px] leading-relaxed wrap-anywhere md:table-cell md:max-w-[23rem] md:px-3 md:py-3">{record.url}</td>
                    <td className="block md:table-cell md:px-3 md:py-3"><ScoreMini record={record} /></td>
                    <td className="block justify-self-end md:table-cell md:px-3 md:py-3"><RiskBadge level={record.riskLevel} /></td>
                    <td className="block text-[11px] leading-relaxed text-muted md:table-cell md:px-3 md:py-3">
                      <time dateTime={record.scannedAt}>{formatScanDate(record.scannedAt)}</time>
                    </td>
                    <td className="block justify-self-end md:table-cell md:px-4 md:py-2.5">
                      <div className="flex flex-wrap items-center justify-end gap-1.5 md:flex-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedId(selectedId === record.id ? null : record.id)}
                          aria-expanded={selectedId === record.id}
                          className="inline-flex min-h-8 items-center gap-1.5 rounded-md px-1 font-semibold whitespace-nowrap text-accent-text hover:underline"
                        >
                          {selectedId === record.id ? "Hide Details" : "View Details"} <ArrowRight size={13} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={"Delete scan " + record.id}
                          onClick={() => { setPendingDelete(record); dialog.current?.showModal(); }}
                          className="tile size-8 border border-stroke bg-sidebar text-muted transition-colors hover:border-danger/70 hover:text-[#ffaaaa]"
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex flex-wrap items-center justify-between gap-3 bg-inset/40 px-4 py-3 text-xs text-soft sm:px-5">
              <span>Showing {offset + 1}–{offset + pageRecords.length} of {matches.length} records</span>
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1.5 text-muted">
                  <label htmlFor="history-rows">Rows per page</label>
                  <select id="history-rows" value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }} className="input-surface min-h-8 px-2 text-xs">
                    <option value={8}>8</option><option value={16}>16</option><option value={32}>32</option>
                  </select>
                </div>
                <div className="flex items-center gap-1.5">
                  <button className="button button-secondary min-h-8 px-2 py-1" type="button" aria-label="Previous page" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft size={15} aria-hidden="true" /></button>
                  <span className="px-1 font-mono" aria-label={"Page " + currentPage + " of " + pageCount}>{currentPage}/{pageCount}</span>
                  <button className="button button-secondary min-h-8 px-2 py-1" type="button" aria-label="Next page" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}><ChevronRight size={15} aria-hidden="true" /></button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex min-h-64 flex-col items-center justify-center border-t border-stroke px-4 py-8 text-center">
            <span className="tile size-11 border border-stroke bg-inset text-accent-text">
              {records.length ? <Search size={20} aria-hidden="true" /> : <History size={20} aria-hidden="true" />}
            </span>
            <h3 className="mt-4 text-base font-semibold">{records.length ? "No matching records" : "No scan history yet"}</h3>
            <p className="mt-1.5 text-[13px] text-muted">{records.length ? "Try adjusting your search or filters." : "Saved URL analysis results will appear here."}</p>
            {records.length ? <button className="button button-secondary mt-4" type="button" onClick={resetFilters}>Reset Filters</button> : (
              <Link href="/" className="button button-primary mt-4"><Plus size={16} aria-hidden="true" /> Start a New Scan</Link>
            )}
          </div>
        )}
      </section>

      {storageMessage && <p role="status" className="text-sm text-soft">{storageMessage}</p>}

      {selected && <div ref={detail}><ResultCard key={selected.id} id="saved-result" result={selected} /></div>}

      <div className="flex items-start gap-2.5 rounded-lg border border-stroke bg-inset px-4 py-3 text-xs leading-relaxed text-soft">
        <Info size={16} className="shrink-0 text-accent-text" aria-hidden="true" />
        <p>History includes scans you chose to save. Query parameters, credentials, and fragments are excluded.</p>
      </div>

      <dialog
        ref={dialog}
        aria-labelledby="delete-title"
        aria-describedby="delete-description"
        onClose={() => setPendingDelete(null)}
        className="panel fixed inset-0 m-auto max-w-[calc(100%-2rem)] w-[420px] p-6 text-ink shadow-2xl backdrop:bg-black/65"
      >
        <span className="tile size-10 bg-[#442c39] text-[#ffaaaa]"><Trash2 size={18} aria-hidden="true" /></span>
        <h2 id="delete-title" className="mt-4 text-base font-semibold">Delete scan record?</h2>
        <p id="delete-description" className="mt-1.5 text-sm leading-relaxed text-muted">This removes the saved scan and its findings from this browser.</p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="button button-secondary" onClick={() => dialog.current?.close()}>Cancel</button>
          <button type="button" className="button bg-[#b72b35] text-white hover:bg-[#cb3440]" onClick={confirmDeletion}>Delete Record</button>
        </div>
      </dialog>
    </div>
  );
}

function SortButton({ active, ascending, onClick, children }: { active: boolean; ascending: boolean; onClick: () => void; children: string }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-1.5 rounded whitespace-nowrap hover:text-ink">
      {children}
      <ArrowDown size={13} className={(active ? "text-accent-text " : "opacity-45 ") + (active && ascending ? "rotate-180" : "")} aria-hidden="true" />
    </button>
  );
}
