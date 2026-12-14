import type { SkillTransferScenario } from "./types";

export type SkillTransferDataVariant =
  | "baseline"
  | "a-outcome-35"
  | "b-outcome-40";

export function applyDataVariant(
  scenario: SkillTransferScenario,
  variant: SkillTransferDataVariant,
): SkillTransferScenario {
  if (variant === "baseline") {
    return scenario;
  }

  const observations = scenario.observations.map((o) => ({ ...o }));

  if (variant === "a-outcome-35") {
    const target = observations.find((o) => o.participantId === "A");
    if (target) {
      target.confirmedOutcomePoints = 35;
    }
  }

  if (variant === "b-outcome-40") {
    const target = observations.find((o) => o.participantId === "B");
    if (target) {
      target.confirmedOutcomePoints = 40;
    }
  }

  return { ...scenario, observations };
}