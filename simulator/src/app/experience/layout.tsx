import type { ReactNode } from "react";
import { ExperienceChrome } from "@/features/simulator/experience/ExperienceChrome";
import { ExperienceProvider } from "@/features/simulator/experience/ExperienceProvider";
import { loadSkillTransferScenario } from "@/scenarios/loadSkillTransfer";

export default function ExperienceLayout({
  children,
}: {
  children: ReactNode;
}) {
  const scenario = loadSkillTransferScenario();

  return (
    <ExperienceProvider scenario={scenario}>
      <ExperienceChrome>{children}</ExperienceChrome>
    </ExperienceProvider>
  );
}