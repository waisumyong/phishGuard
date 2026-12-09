import { Shield } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { ScannerGuide } from "@/components/scanner-guide";
import { UrlScanner } from "@/components/url-scanner";

export default function ScannerPage() {
  return (
    <>
      <PageHeader
        section="Threat Analysis"
        title="URL Scanner"
        description="Analyze suspicious URLs and identify potential phishing indicators."
        badge={
          <span className="status-pill bg-accent-inset text-accent-text">
            <Shield size={11} aria-hidden="true" /> Static Analysis
          </span>
        }
      />
      <UrlScanner />
      <ScannerGuide />
    </>
  );
}
