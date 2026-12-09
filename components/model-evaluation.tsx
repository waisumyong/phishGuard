"use client";

import { ChevronDown, Download, Info } from "lucide-react";
import { useRef, useState } from "react";
import { PageHeader } from "@/components/page-header";

const models = {
  randomForest: { name: "Random Forest", description: "An ensemble of decision trees that votes on the predicted class.", tn: 470, fp: 30, fn: 50, tp: 450 },
  logistic: { name: "Logistic Regression", description: "A linear baseline that estimates the probability of a phishing URL.", tn: 448, fp: 52, fn: 66, tp: 434 },
  tree: { name: "Decision Tree", description: "A single tree that makes decisions by splitting on input features.", tn: 458, fp: 42, fn: 76, tp: 424 },
};
type ModelKey = keyof typeof models;

const modelStatus = [["Model Status", "Not trained"], ["Deployment Status", "Not deployed"], ["Model Version", "Not available"], ["Last Trained", "Not available"]];
const dataset = [
  ["Dataset Source", "Kaggle"], ["Learning Type", "Supervised Learning"], ["Classification Type", "Binary Classification"],
  ["Target Classes", "Legitimate and Phishing"], ["Dataset Status", "Pending preprocessing"], ["Total Samples", "Not loaded"],
  ["Feature Count", "Not determined"], ["Training Samples", "Not available"], ["Testing Samples", "Not available"],
];
const split = [
  { name: "Training", value: 70, color: "#32d39e" },
  { name: "Validation", value: 15, color: "#79a9e7" },
  { name: "Testing", value: 15, color: "#9baac0" },
];
const percent = (value: number) => (value * 100).toFixed(1) + "%";

export function ModelEvaluation() {
  const [selected, setSelected] = useState<ModelKey>("randomForest");
  const dialog = useRef<HTMLDialogElement>(null);
  const { name, description, tn, fp, fn, tp } = models[selected];
  const precision = tp / (tp + fp);
  const recall = tp / (tp + fn);
  const metrics = [
    { label: "Accuracy", value: (tn + tp) / (tn + fp + fn + tp), description: "Proportion of correctly classified samples." },
    { label: "Precision", value: precision, description: "Proportion of predicted phishing samples that are phishing." },
    { label: "Recall", value: recall, description: "Proportion of phishing samples correctly detected." },
    { label: "F1-score", value: (2 * precision * recall) / (precision + recall), description: "Harmonic mean of precision and recall." },
  ];

  function exportCsv() {
    const rows = [
      ["Dataset", "Synthetic illustration"],
      ["Candidate model", name],
      ["Metric", "Value"],
      ...metrics.map(({ label, value }) => [label, percent(value)]),
      ["True negatives", tn], ["False positives", fp], ["False negatives", fn], ["True positives", tp],
    ];
    const download = URL.createObjectURL(new Blob([rows.map((row) => row.join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = download;
    anchor.download = "phishguard-illustrative-evaluation.csv";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(download), 1000);
  }

  return <>
    <PageHeader section="Machine Learning Lab" title="Model Evaluation" description="Evaluate phishing classification performance and understand model reliability."
      badge={<span className="status-pill bg-[#273548] text-soft">Illustrative Metrics</span>}
      action={<button type="button" onClick={exportCsv} className="button button-secondary"><Download size={16} aria-hidden="true" /> Export Example Report</button>} />
    <div className="space-y-4">
      <section className="panel p-4 sm:px-5">
        <h2 className="mb-3 font-semibold">Model Selection</h2>
        <div className="flex flex-wrap items-end gap-3.5">
          <div className="w-full sm:max-w-56">
            <label htmlFor="candidate" className="mb-1.5 block text-xs text-soft">Candidate Model</label>
            <div className="relative">
              <select id="candidate" value={selected} onChange={(event) => setSelected(event.target.value as ModelKey)}
                className="input-surface min-h-10 w-full appearance-none py-2 pr-9 pl-3 text-[13px]">
                {Object.entries(models).map(([key, model]) => <option key={key} value={key}>{model.name}</option>)}
              </select>
              <ChevronDown size={15} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted" aria-hidden="true" />
            </div>
          </div>
          <dl className="grid min-w-[min(100%,22rem)] flex-1 grid-cols-2 gap-3 pb-1 sm:grid-cols-4">
            {modelStatus.map(([label, value]) => <Detail key={label} label={label} value={value} />)}
          </dl>
          <button type="button" className="button button-secondary" onClick={() => dialog.current?.showModal()}>View Model Configuration</button>
        </div>
      </section>

      <section className="panel p-4 sm:px-5 sm:py-5">
        <h2 className="mb-3 font-semibold">Dataset Overview</h2>
        <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <dl className="grid content-start grid-cols-2 gap-x-3 gap-y-3 sm:grid-cols-3">
            <div className="col-span-full"><Detail label="Candidate Dataset" value="PhiUSIIL Phishing URL Websites Dataset" /></div>
            {dataset.map(([label, value]) => <Detail key={label} label={label} value={value} />)}
          </dl>
          <div className="rounded-lg border border-stroke bg-inset p-4">
            <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-semibold">Dataset Split</h3><span className="status-pill bg-[#273548] text-soft">Proposed configuration</span></div>
            <div className="mt-3 flex h-3 gap-0.5" aria-hidden="true">{split.map(({ name, value, color }) => <span key={name} className="rounded-sm" style={{ width: value + "%", backgroundColor: color }} />)}</div>
            <dl className="mt-2.5 space-y-1.5 text-xs">
              {split.map(({ name, value, color }) => <div key={name} className="flex justify-between"><dt className="flex items-center gap-2 text-soft"><span className="size-1.5 rounded-full" style={{ backgroundColor: color }} />{name}</dt><dd className="font-mono">{value}%</dd></div>)}
            </dl>
          </div>
        </div>
        <p className="mt-3 flex items-start gap-2 rounded-lg border border-stroke bg-inset p-2.5 text-xs leading-relaxed text-soft"><Info size={15} className="shrink-0" aria-hidden="true" /> Dataset cleaning, domain-grouped splitting, and evaluation are required before deployment.</p>
      </section>

      <section>
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2"><h2 className="font-semibold">Model Performance Metrics</h2><p className="text-[11px] text-muted">Calculated from the synthetic example</p></div>
        <dl className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
          {metrics.map(({ label, value, description }) => <div key={label} className="panel p-3.5 sm:p-4">
            <dt className="text-xs text-soft">{label}</dt>
            <dd className="mt-1 font-mono text-[clamp(1.25rem,3vw,1.8rem)] leading-none font-bold tracking-tight text-accent-text">{percent(value)}</dd>
            <dd className="mt-3 text-xs leading-relaxed text-muted">{description}</dd>
          </div>)}
        </dl>
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="panel p-4 sm:p-5">
          <h2 className="font-semibold">Confusion Matrix</h2>
          <p className="mt-1 text-xs text-muted">Synthetic example for {name}</p>
          <table className="mt-2 w-full table-fixed border-separate border-spacing-1.5 text-center text-[10px] sm:text-xs">
            <thead className="text-muted"><tr><th scope="col" className="text-left font-medium">Actual class</th><th scope="col" className="font-medium">Predicted Legitimate</th><th scope="col" className="font-medium">Predicted Phishing</th></tr></thead>
            <tbody>
              <tr><th scope="row" className="text-left font-medium text-soft">Actual Legitimate</th><MatrixCell label="TN" value={tn} tone="good" /><MatrixCell label="FP" value={fp} tone="amber" /></tr>
              <tr><th scope="row" className="text-left font-medium text-soft">Actual Phishing</th><MatrixCell label="FN" value={fn} tone="red" /><MatrixCell label="TP" value={tp} tone="good" /></tr>
            </tbody>
          </table>
        </section>
        <section className="panel p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">ROC Curve</h2><span className="status-pill bg-[#273548] text-soft">AUC Score: Not available</span></div>
          <p className="mt-2 text-xs text-muted">Random-classifier baseline · True Positive Rate</p>
          <svg viewBox="0 0 350 145" role="img" aria-label="Random-classifier baseline from zero to one. No measured model ROC curve." className="mt-2 w-full">
            {[0, 1, 2, 3, 4, 5].map((index) => <g key={index}><path d={"M30 " + (12 + index * 22) + "H336 M" + (30 + index * 61.2) + " 12V122"} stroke="#303e52" /><text x="24" y={16 + index * 22} fill="#9baac0" fontSize="8" textAnchor="end">{(1 - index / 5).toFixed(1)}</text></g>)}
            <path d="M30 122 336 12" fill="none" stroke="#9baac0" strokeDasharray="4 4" />
            <text x="183" y="139" fill="#9baac0" fontSize="9" textAnchor="middle">False Positive Rate</text>
          </svg>
        </section>
      </div>
    </div>
    <dialog ref={dialog} aria-labelledby="configuration-title" className="panel fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md p-5 text-ink backdrop:bg-black/65">
      <h2 id="configuration-title" className="text-lg font-semibold">{name} Configuration</h2>
      <p className="mt-2 text-sm leading-relaxed text-soft">{description}</p>
      <dl className="my-4 grid grid-cols-2 gap-3"><Detail label="Task" value="Binary classification" /><Detail label="Status" value="Candidate only" /></dl>
      <button type="button" className="button button-secondary" onClick={() => dialog.current?.close()}>Close</button>
    </dialog>
  </>;
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-[11px] text-muted">{label}</dt><dd className="mt-0.5 text-xs font-medium text-soft">{value}</dd></div>;
}

function MatrixCell({ label, value, tone }: { label: string; value: number; tone: "good" | "amber" | "red" }) {
  const colors = { good: "bg-[#204a40] text-[#91edc7]", amber: "bg-[#423525] text-[#ffc353]", red: "bg-[#442c39] text-[#ffaaaa]" };
  return <td className={"rounded-lg px-1 py-2 " + colors[tone]}><strong className="block font-mono text-lg text-ink sm:text-xl">{value}</strong>{label}</td>;
}
