import type { Metadata } from "next";
import { PlanSetup } from "@/components/plan/plan-setup";

export const metadata: Metadata = { title: "Plan your weekend" };

export default function PlanPage() {
  return <PlanSetup />;
}
