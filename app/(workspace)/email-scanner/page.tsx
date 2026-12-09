import type { Metadata } from "next";
import { EmailScanner } from "@/components/email-scanner";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Email Scanner" };

export default function Page() {
  return <>
    <PageHeader section="Threat Analysis" title="Email Scanner" description="Inspect suspicious emails and identify potential phishing indicators."
      badge={<span className="status-pill bg-accent-inset text-accent-text">Static Analysis</span>} />
    <EmailScanner />
  </>;
}
