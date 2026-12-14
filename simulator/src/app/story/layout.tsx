import type { ReactNode } from "react";
import { StoryChrome } from "@/features/simulator/story/StoryChrome";
import { StoryProvider } from "@/features/simulator/story/StoryProvider";
import { loadSkillTransferScenario } from "@/scenarios/loadSkillTransfer";

export default function StoryLayout({ children }: { children: ReactNode }) {
  const scenario = loadSkillTransferScenario();

  return (
    <StoryProvider scenario={scenario}>
      <StoryChrome>{children}</StoryChrome>
    </StoryProvider>
  );
}
