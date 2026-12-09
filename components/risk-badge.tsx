import { ShieldAlert, ShieldCheck, TriangleAlert } from "lucide-react";
import { riskLabels, type RiskLevel } from "@/lib/scan";

export const riskIcons = {
  safe: ShieldCheck,
  suspicious: TriangleAlert,
  malicious: ShieldAlert,
};

export function RiskBadge({ level }: { level: RiskLevel }) {
  const Icon = riskIcons[level];

  return (
    <span data-risk={level} className="status-pill risk-tone">
      <Icon size={13} strokeWidth={2} aria-hidden="true" />
      {riskLabels[level]}
    </span>
  );
}
