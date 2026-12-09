import {
  Binary,
  GitBranch,
  Globe2,
  Hash,
  Info,
  ListChecks,
  LockKeyhole,
  Network,
  Radar,
  Ruler,
  ShieldCheck,
  Tag,
} from "lucide-react";

const engines = [
  {
    name: "Rule-Based Engine",
    description: "Analyze URL structure and predefined phishing risk indicators.",
    icon: ShieldCheck,
    available: true,
  },
  {
    name: "Threat Intelligence",
    description: "Check domain reputation and known threat indicators.",
    icon: Radar,
    available: false,
  },
  {
    name: "Machine Learning",
    description: "Classify URLs using trained phishing detection models.",
    icon: Network,
    available: false,
  },
];

const features = [
  { name: "URL Length", icon: Ruler },
  { name: "HTTPS Protocol", icon: LockKeyhole },
  { name: "IP Address Usage", icon: ListChecks },
  { name: "Subdomain Analysis", icon: GitBranch },
  { name: "Suspicious Keywords", icon: Tag },
  { name: "Special Characters", icon: Hash },
  { name: "Punycode Indicators", icon: Binary },
  { name: "Domain Structure", icon: Globe2 },
];

export function ScannerGuide() {
  return (
    <div className="mt-4 space-y-4">
      <div className="flex items-start gap-3 rounded-lg border border-stroke bg-inset px-4 py-3.5 text-[13px] leading-relaxed text-soft">
        <Info size={17} className="mt-px shrink-0 text-accent-text" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-ink">Static analysis only.</strong>{" "}
          PhishGuard checks URL characteristics without visiting the submitted website.
        </p>
      </div>

      <section aria-labelledby="engines-heading">
        <h2 id="engines-heading" className="mb-3.5 text-base font-semibold">Detection Engines</h2>
        <div className="grid gap-3.5 md:grid-cols-3">
          {engines.map(({ name, description, icon: Icon, available }) => (
            <article key={name} className="panel px-4 py-4.5">
              <div className="mb-3.5 flex items-center justify-between gap-2">
                <span className={"tile size-10 " + (available ? "bg-accent-inset text-accent-text" : "bg-[#263448] text-soft")}>
                  <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className={"status-pill " + (available ? "bg-[#173b32] text-[#7be6b2]" : "bg-[#273548] text-soft")}>
                  <span className={"size-1.5 rounded-full " + (available ? "bg-accent" : "bg-muted")} />
                  {available ? "Available" : "Planned"}
                </span>
              </div>
              <h3 className="text-sm font-semibold">{name}</h3>
              <p className="mt-1 text-xs leading-[1.45] text-muted">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="checks-heading" className="panel p-4 sm:p-6">
        <h2 id="checks-heading" className="text-base font-semibold">What We Analyze</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted">URL characteristics checked by the rule-based engine.</p>
        <ul className="mt-3.5 grid grid-cols-2 gap-2 xl:grid-cols-4">
          {features.map(({ name, icon: Icon }) => (
            <li key={name} className="flex min-h-12 items-center gap-2.5 rounded-lg border border-stroke bg-inset px-2.5 py-2.5 text-xs font-medium sm:px-3">
              <Icon size={15} strokeWidth={1.75} className="shrink-0 text-soft" aria-hidden="true" />
              {name}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
