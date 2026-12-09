import type { Metadata } from "next";
import { DemoAuth } from "@/components/demo-auth";

export const metadata: Metadata = { title: "Create an Account" };

export default function Page() {
  return <DemoAuth mode="register" />;
}
