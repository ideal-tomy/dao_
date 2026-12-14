import type { AsOfMonth, ScenarioObservation } from "../domain";

/** asOf より後の観測はエンジン入力に載せない */
export function observationsVisibleAt(
  observations: ScenarioObservation[],
  asOf: AsOfMonth,
): ScenarioObservation[] {
  return observations.filter((o) => o.observedMonth <= asOf);
}

export function outcomeForParticipant(
  visible: ScenarioObservation[],
  participantId: string,
  outcomeObservationMonth: number,
): number | undefined {
  const match = visible.find(
    (o) =>
      o.participantId === participantId &&
      o.observedMonth === outcomeObservationMonth,
  );
  return match?.confirmedOutcomePoints;
}