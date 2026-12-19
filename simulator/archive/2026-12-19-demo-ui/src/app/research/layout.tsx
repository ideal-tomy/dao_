import type { ReactNode } from "react";
import { ResearchChrome } from "@/features/simulator/research/ResearchChrome";
import { ResearchProvider } from "@/features/simulator/research/ResearchProvider";
import { loadSkillTransferScenario } from "@/scenarios/loadSkillTransfer";

export default function ResearchLayout({ children }: { children: ReactNode }) {
  const scenario = loadSkillTransferScenario();

  return (
    <ResearchProvider initialScenario={scenario}>
      <ResearchChrome>{children}</ResearchChrome>
    </ResearchProvider>
  );
}