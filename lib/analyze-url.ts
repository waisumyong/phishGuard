import { randomUUID } from "node:crypto";
import { isIP } from "node:net";
import type { Finding, RiskLevel, ScanResult } from "./scan";

const keywords = new Set([
  "confirm", "login", "password", "signin", "suspended", "unlock", "urgent", "verify", "wallet",
]);

function getKeywordMatches(hostname: string, pathname: string) {
  let decodedPath = pathname;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    // Retain the original text when a path contains malformed percent encoding.
  }
  const urlWords = (hostname + " " + decodedPath).toLowerCase().split(/[^a-z]+/u);
  return [...new Set(urlWords.filter((word) => keywords.has(word)))];
}

export function analyzeUrl(url: URL, length: number): ScanResult {
  const hostname = url.hostname.replace(/\.$/, "");
  const unbracketedHost = hostname.replace(/^\[|\]$/g, "");
  const ipAddress = isIP(unbracketedHost) ? unbracketedHost : null;
  const hostLabels = hostname.split(".");
  const https = url.protocol === "https:";
  const matches = getKeywordMatches(hostname, url.pathname);
  const escapedCharacters = url.pathname.match(/%[a-f0-9]{2}/gi)?.length ?? 0;
  const findings: Finding[] = [];

  if (ipAddress) {
    findings.push({
      code: "IP_ADDRESS",
      title: "IP Address as Host",
      description: "The URL uses an IP address instead of a domain name.",
      evidence: ipAddress,
      points: 30,
    });
  }
  if (!https) {
    findings.push({
      code: "NO_HTTPS",
      title: "Unencrypted HTTP",
      description: "HTTP does not encrypt the connection.",
      evidence: "http",
      points: 10,
    });
  }
  if (matches.length > 0) {
    findings.push({
      code: "SUSPICIOUS_KEYWORDS",
      title: "Suspicious Keywords",
      description: "The URL contains terms commonly used in requests to sign in or confirm sensitive information.",
      evidence: matches.join(", "),
      points: Math.min(matches.length * 10, 30),
    });
  }
  if (hostLabels.some((label) => label.startsWith("xn--"))) {
    findings.push({
      code: "PUNYCODE",
      title: "Internationalized Hostname",
      description: "The hostname uses Punycode. Check the spelling carefully, since some characters can look alike.",
      evidence: hostname,
      points: 25,
    });
  }
  if (url.username || url.password) {
    findings.push({
      code: "URL_CREDENTIALS",
      title: "Credentials in URL",
      description: "User information before the hostname can make the actual destination harder to identify.",
      evidence: "User information present",
      points: 35,
    });
  }
  if (length >= 120) {
    findings.push({
      code: "URL_LENGTH",
      title: "Long URL",
      description: "An unusually long URL can make its destination and purpose harder to review.",
      evidence: length + " characters",
      points: 10,
    });
  }
  if (!ipAddress && hostLabels.length >= 5) {
    findings.push({
      code: "SUBDOMAIN_DEPTH",
      title: "Deep Hostname",
      description: "Several hostname labels can make the registered domain difficult to spot.",
      evidence: hostLabels.length + " hostname labels",
      points: 10,
    });
  }
  if (escapedCharacters >= 8) {
    findings.push({
      code: "ESCAPED_PATH",
      title: "Heavily Encoded Path",
      description: "Many percent-encoded characters make the path harder to read.",
      evidence: escapedCharacters + " encoded characters",
      points: 10,
    });
  }
  if (!ipAddress && hostLabels.some((label) => !label.startsWith("xn--") && /-{3,}/u.test(label))) {
    findings.push({
      code: "HOST_STRUCTURE",
      title: "Unusual Hostname Structure",
      description: "A hostname label contains a long run of hyphens.",
      evidence: hostname,
      points: 10,
    });
  }

  const riskScore = Math.min(100, findings.reduce((total, finding) => total + finding.points, 0));
  const riskLevel: RiskLevel = riskScore >= 70 ? "malicious" : riskScore >= 30 ? "suspicious" : "safe";

  return {
    id: "PG-" + randomUUID().slice(0, 8).toUpperCase(),
    url: url.origin + url.pathname,
    scannedAt: new Date().toISOString(),
    riskLevel,
    riskScore,
    trustScore: 100 - riskScore,
    findings,
    details: {
      hostname,
      protocol: https ? "HTTPS" : "HTTP",
      ipAddress,
      urlLength: length,
      domainAgeDays: null,
      sslStatus: https ? "not_checked" : "not_applicable",
      redirectChain: null,
      serverLocation: null,
    },
  };
}
