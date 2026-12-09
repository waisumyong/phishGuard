export const MAX_URL_LENGTH = 4096;

export const riskLevels = ["safe", "suspicious", "malicious"] as const;
export type RiskLevel = (typeof riskLevels)[number];

export const riskLabels: Record<RiskLevel, string> = {
  safe: "Safe",
  suspicious: "Suspicious",
  malicious: "Malicious",
};

export interface Finding {
  code: string;
  title: string;
  description: string;
  evidence: string;
  points: number;
}

export interface ScanDetails {
  hostname: string;
  protocol: "HTTP" | "HTTPS";
  ipAddress: string | null;
  urlLength: number;
  domainAgeDays: number | null;
  sslStatus: "not_checked" | "not_applicable" | "valid" | "invalid";
  redirectChain: string[] | null;
  serverLocation: string | null;
}

export interface ScanResult {
  id: string;
  url: string;
  scannedAt: string;
  riskLevel: RiskLevel;
  riskScore: number;
  trustScore: number;
  findings: Finding[];
  details: ScanDetails;
}

type ParsedTarget =
  | { ok: true; url: URL; length: number }
  | { ok: false; error: string };

export function parseTarget(value: string): ParsedTarget {
  const input = value.trim();
  if (!input) return { ok: false, error: "Enter a URL to scan." };
  if (input.length > MAX_URL_LENGTH) {
    return { ok: false, error: "The URL must be 4,096 characters or fewer." };
  }

  const invalidUrl = { ok: false, error: "Enter a valid URL beginning with http:// or https://." } as const;
  // Reject syntax the URL parser would silently repair, such as backslashes or extra slashes.
  if (!/^https?:\/\/[^/?#]/i.test(input) || /[\\\s\u0000-\u001f\u007f]/u.test(input)) {
    return invalidUrl;
  }

  try {
    const url = new URL(input);
    const host = url.hostname.replace(/\.$/, "");
    if (!host.startsWith("[")) {
      const labels = host.split(".");
      if (host.length > 253 || labels.some((label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))) {
        return invalidUrl;
      }
    }
    return { ok: true, url, length: input.length };
  } catch {
    return invalidUrl;
  }
}

export const demoUrls = [
  { label: "https://example.com", url: "https://example.com" },
  { label: "http://192.0.2.10/account", url: "http://192.0.2.10/account" },
  { label: "High-risk example", url: "http://192.0.2.10/verify-account/confirm-password" },
] as const;
