import type { Metadata } from "next";
import { ModelEvaluation } from "@/components/model-evaluation";

export const metadata: Metadata = { title: "Model Evaluation" };

export default function Page() {
  return <ModelEvaluation />;
}
