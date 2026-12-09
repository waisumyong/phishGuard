# PhishGuard

PhishGuard is an explainable phishing URL scanner built with Next.js, TypeScript, Tailwind CSS, and Lucide. The scanner is available at `/`, the dashboard at `/overview`, and browser-local scan history at `/history`.

## Run locally

Use Node.js 22 or later.

~~~sh
npm ci
npm run dev
~~~

For a production build, run `npm run lint`, `npm run typecheck`, `npm run build`, and `npm start`. The app uses self-hosted fonts and requires no API keys for static scanning.

## Scan API

`POST /api/scan` accepts JSON in the form `{ "url": "https://example.com" }`. It returns a 0–100 risk score, its corresponding risk level and trust score, triggered findings, and technical details. Scores of 0–29 are Safe, 30–69 are Suspicious, and 70–100 are Malicious.

Scanning evaluates the supplied text without opening the destination. A low score is a heuristic result. Domain age, TLS verification, redirects, and server location are displayed as unchecked when live data is unavailable. The route contains TODOs for later threat intelligence integrations.

Saving a scan is optional. The API excludes credentials, query parameters, and fragments from the returned URL, which is the URL saved and copied by the app. Saved records are held in browser storage.

## Additional workspace pages

- `/email-scanner` reads pasted email source or a local `.eml` file. It extracts plain-text links, checks reported authentication headers, and reads declared attachment names without decoding or opening attachments. Optional history entries save only a timestamp and finding count.
- `/threat-intelligence` parses domains, IP addresses, and URLs and checks bundled documentation examples. External providers remain unconfigured.
- `/model-evaluation` calculates metrics from synthetic confusion matrices and exports an illustrative CSV. The app uses no trained model.
- `/login`, `/register`, and `/forgot-password` demonstrate account flows with fixed sample data. Only the demo session flag can be persisted.
