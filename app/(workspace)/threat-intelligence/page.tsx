import type { Metadata } from "next";
import { Link2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { ThreatIntelligence } from "@/components/threat-intelligence";

export const metadata: Metadata = { title: "Threat Intelligence" };

export default function Page() {
  return <>
    <PageHeader section="Intelligence Workspace" title="Threat Intelligence" description="Inspect domains, IP addresses, and URLs using local indicator analysis."
      action={<span className="status-pill min-h-8 border border-stroke bg-inset text-soft"><Link2 size={14} aria-hidden="true" /> External Integrations Not Configured</span>} />
    <ThreatIntelligence />
  </>;
}
