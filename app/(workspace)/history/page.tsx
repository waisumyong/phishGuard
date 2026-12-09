import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { EmailHistory } from "@/components/email-history";
import { PageHeader } from "@/components/page-header";
import { ScanHistory } from "@/components/scan-history";

export const metadata: Metadata = { title: "Scan History" };

export default async function HistoryPage({ searchParams }: { searchParams: Promise<{ scan?: string | string[] }> }) {
  const { scan } = await searchParams;
  const selected = typeof scan === "string" ? scan : null;

  return (
    <>
      <PageHeader
        section="Investigation Records"
        title="Scan History"
        description="Review URL scans and email summaries saved in this browser."
        action={<Link href="/" className="button button-primary"><Plus size={17} aria-hidden="true" /> New Scan</Link>}
      />
      <ScanHistory key={selected ?? "history"} initialSelection={selected} />
      <EmailHistory />
    </>
  );
}
