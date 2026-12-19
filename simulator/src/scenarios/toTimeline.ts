import type { TimelineEvent } from "../domain";
import type { SkillTransferScenario } from "./types";

const ACTION_MONTH = 0;

function roleOf(
  scenario: SkillTransferScenario,
  participantId: string,
): string {
  return (
    scenario.participants.find((p) => p.id === participantId)?.role ??
    participantId
  );
}

/** シナリオJSONの数値を、時刻つきの記録へほどく。研究ラベルは載せない。 */
export function scenarioToTimeline(
  scenario: SkillTransferScenario,
): TimelineEvent[] {
  const events: TimelineEvent[] = [];

  for (const participant of scenario.participants) {
    events.push({
      id: `action:${participant.id}`,
      kind: "action",
      recordedMonth: ACTION_MONTH,
      participantId: participant.id,
      role: participant.role,
      proxyPoints: participant.proxyPoints,
      actionCost: participant.actionCost,
    });

    if (participant.exitMonth !== undefined) {
      events.push({
        id: `exit:${participant.id}`,
        kind: "exit",
        recordedMonth: participant.exitMonth,
        participantId: participant.id,
        role: participant.role,
      });
    }
  }

  for (const observation of scenario.observations) {
    const role = roleOf(scenario, observation.participantId);
    events.push({
      id: `outcome:${observation.participantId}:${observation.observedMonth}`,
      kind: "outcome",
      recordedMonth: observation.observedMonth,
      participantId: observation.participantId,
      role,
      confirmedOutcomePoints: observation.confirmedOutcomePoints,
    });
    events.push({
      id: `link:${observation.participantId}:${observation.observedMonth}`,
      kind: "link",
      recordedMonth: observation.observedMonth,
      participantId: observation.participantId,
      role,
      actionMonth: ACTION_MONTH,
      status: "recorded",
    });
  }

  return events;
}
