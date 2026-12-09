import { analyzeUrl } from "@/lib/analyze-url";
import { parseTarget } from "@/lib/scan";

export const runtime = "nodejs";

// Allows for a 4,096-character URL and JSON escaping while bounding request memory.
const MAX_BODY_BYTES = 32 * 1024;

function reply(body: object, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

async function readJson(request: Request): Promise<unknown> {
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) {
    throw new RangeError("Request body too large");
  }

  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError("Expected a JSON body");

  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let body = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BODY_BYTES) {
        // Cancel without waiting for a slow sender to finish the oversized body.
        void reader.cancel().catch(() => {});
        throw new RangeError("Request body too large");
      }
      body += decoder.decode(value, { stream: true });
    }

    return JSON.parse(body + decoder.decode());
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    return reply({ error: "Send the URL in an application/json request." }, 415);
  }

  let body: unknown;
  try {
    body = await readJson(request);
  } catch (error) {
    return error instanceof RangeError
      ? reply({ error: "The request body is too large." }, 413)
      : reply({ error: "The request body must be valid JSON." }, 400);
  }

  if (!body || typeof body !== "object" || !("url" in body) || typeof body.url !== "string") {
    return reply({ error: "Provide a URL string in the url field." }, 400);
  }

  const target = parseTarget(body.url);
  if (!target.ok) return reply({ error: target.error }, 400);

  // TODO: Integrate VirusTotal or Google Safe Browsing via a fixed provider API.
  // Keep credentials server-side and define timeouts, quota handling, and URL-sharing consent.
  // TODO: Add approved registration and network metadata providers for technical details.
  // Never make requests directly to a user-supplied destination from this route.
  return reply(analyzeUrl(target.url, target.length));
}
