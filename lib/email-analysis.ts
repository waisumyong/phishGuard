import { parseTarget } from "./scan";

export const maxEmailBytes = 10 * 1024 * 1024;

export const demoEmail = [
  "From: Example Support <support@example.com>",
  "To: analyst@example.org",
  "Reply-To: sample@example.net",
  "Subject: Sample account notification",
  "Authentication-Results: mail.example.org; spf=pass; dkim=fail; dmarc=fail",
  "",
  "This is a simulated message for the PhishGuard demo.",
  "https://example.com/account",
].join("\n");

export type EmailOptions = { headers: boolean; links: boolean; attachments: boolean };
const authMethods = ["SPF", "DKIM", "DMARC"] as const;

function readHeaders(source: string) {
  const fields = new Map<string, string>();
  for (const line of source.replace(/\r?\n[ \t]+/g, " ").split(/\r?\n/)) {
    const colon = line.indexOf(":");
    if (colon < 1) continue;
    const name = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();
    fields.set(name, fields.has(name) ? fields.get(name) + ", " + value : value);
  }
  return fields;
}

function addressDomain(value: string) {
  return value.match(/@([a-z\d.-]+\.[a-z\d-]+)/i)?.[1]?.toLowerCase() ?? "";
}

export function analyzeEmail(raw: string, options: EmailOptions) {
  const separator = /\r?\n\r?\n/.exec(raw);
  const headers = readHeaders(separator ? raw.slice(0, separator.index) : raw);
  const body = separator ? raw.slice(separator.index + separator[0].length) : raw;
  const sender = headers.get("from") ?? "";
  const replyTo = headers.get("reply-to") ?? "";
  const subject = headers.get("subject") ?? "";
  const authentication = options.headers ? authMethods.map((method) => {
    const header = headers.get("authentication-results") ?? "";
    const values = [...header.matchAll(new RegExp("\\b" + method + "\\s*=\\s*([a-z]+)", "gi"))].map((match) => match[1].toLowerCase());
    return { method, value: [...new Set(values)].join(", ") || "Not reported" };
  }) : [];
  const links = new Set<string>();
  if (options.links) {
    for (const match of body.matchAll(/https?:\/\/[^\s<>"']+/gi)) {
      const target = parseTarget(match[0].replace(/[.,;)\]]+$/, ""));
      if (target.ok) links.add(target.url.origin + target.url.pathname);
      if (links.size >= 30) break;
    }
  }
  const attachments = new Set<string>();
  if (options.attachments) {
    const metadata = raw.replace(/\r?\n[ \t]+/g, " ");
    for (const match of metadata.matchAll(/^content-disposition:[^\r\n]*\bfilename\s*=\s*(?:"([^"\r\n]+)"|([^;\s]+))/gim)) {
      attachments.add((match[1] || match[2]).slice(0, 180));
      if (attachments.size >= 30) break;
    }
  }
  const findings: string[] = [];
  const senderDomain = addressDomain(sender);
  const replyDomain = addressDomain(replyTo);
  if (options.headers && senderDomain && replyDomain && senderDomain !== replyDomain) findings.push("From and Reply-To use different domains.");
  if (options.headers && !sender) findings.push("No From header was found in the supplied source.");
  for (const { method, value } of authentication) {
    if (/\b(?:fail|softfail|permerror)\b/.test(value)) findings.push("The supplied headers report a " + method + " problem.");
  }
  if ([...links].some((url) => url.startsWith("http://"))) findings.push("At least one embedded URL uses unencrypted HTTP.");
  if ([...attachments].some((name) => /\.(?:exe|scr|bat|cmd|js|vbs|msi|ps1)$/i.test(name))) findings.push("An attachment name has an executable file extension.");
  return {
    sender: options.headers ? sender.slice(0, 220) : "",
    replyTo: options.headers ? replyTo.slice(0, 220) : "",
    subject: options.headers ? subject.slice(0, 220) : "",
    authentication, links: [...links], attachments: [...attachments], findings,
  };
}

export type EmailReport = ReturnType<typeof analyzeEmail>;
