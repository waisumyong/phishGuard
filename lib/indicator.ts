import { parseTarget } from "./scan";

export const indicatorModes = [
  { value: "auto", label: "Auto Detect" },
  { value: "domain", label: "Domain" },
  { value: "ip", label: "IP Address" },
  { value: "url", label: "URL" },
] as const;

type IndicatorKind = Exclude<(typeof indicatorModes)[number]["value"], "auto">;
export type IndicatorMode = IndicatorKind | "auto";
export type Indicator = { kind: IndicatorKind; value: string; domain: string | null; ip: string | null; version: number | null };

function ipLiteral(value: string) {
  if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(value) && value.split(".").every((octet) => Number(octet) <= 255 && String(Number(octet)) === octet)) {
    return { ip: value, version: 4 };
  }
  const unwrapped = value.startsWith("[") && value.endsWith("]") ? value.slice(1, -1) : value;
  if (unwrapped.includes(":") && /^[a-f\d:.]+$/i.test(unwrapped)) {
    try {
      return { ip: new URL("http://[" + unwrapped + "]/").hostname.slice(1, -1), version: 6 };
    } catch {
      return null;
    }
  }
  return null;
}

export function parseIndicator(raw: string, mode: IndicatorMode): Indicator | null {
  const input = raw.trim();
  if (!input || input.length > 4096) return null;
  const requested = mode === "auto" ? /^https?:\/\//i.test(input) ? "url" : ipLiteral(input) ? "ip" : "domain" : mode;
  if (requested === "ip") {
    const parsed = ipLiteral(input);
    return parsed ? { kind: requested, value: parsed.ip, domain: null, ...parsed } : null;
  }
  if (requested === "url") {
    const parsed = parseTarget(input);
    if (!parsed.ok) return null;
    const host = parsed.url.hostname.replace(/\.$/, "");
    const ip = ipLiteral(host);
    return { kind: requested, value: parsed.url.origin + parsed.url.pathname, domain: ip ? null : host, ip: ip?.ip ?? null, version: ip?.version ?? null };
  }
  if (!input.includes(".") || /[/:@?#\\%\s[\]]/u.test(input)) return null;
  const parsed = parseTarget("https://" + input);
  if (!parsed.ok || ipLiteral(parsed.url.hostname)) return null;
  const domain = parsed.url.hostname.replace(/\.$/, "");
  return { kind: "domain", value: domain, domain, ip: null, version: null };
}

export function demoIndicatorNote(indicator: Indicator) {
  if (indicator.domain && /(?:^|\.)example\.(?:com|org|net)$/.test(indicator.domain)) return "Reserved example domain used in documentation.";
  if (indicator.ip && /^(?:192\.0\.2\.|198\.51\.100\.|203\.0\.113\.|2001:db8(?::|$))/.test(indicator.ip)) return "Reserved example address used in documentation.";
  return null;
}
