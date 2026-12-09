import type { Metadata } from "next";
import { DemoAuth } from "@/components/demo-auth";

export const metadata: Metadata = { title: "Forgot Password" };

export default function Page() {
  return <DemoAuth mode="reset" />;
}
