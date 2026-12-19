import type { AsOfMonth } from "@/domain";
import type { SkillTransferScenario } from "@/scenarios/types";

export type ConfirmationStatus =
  | "unconfirmed"
  | "confirmed"
  | "observed_zero";

export type MembershipStatus = "active" | "exited";

export type PersonStoryState = {
  participantId: string;
  confirmation: ConfirmationStatus;
  membership: MembershipStatus;
  recordMarks: number;
  /** 確認が付いたときだけ。未確認では null。 */
  confirmMarks: number | null;
};

/**
 * 確認状態の純粋関数。
 * - 確認月より前は全員未確認
 * - 退会は membership のみ。確認は退会では確定しない
 * - 確認月以降、0 は確認済み（0点）、0より大は確認済み
 */
export function personStoryState(
  scenario: SkillTransferScenario,
  participantId: string,
  asOf: AsOfMonth,
): PersonStoryState {
  const participant = scenario.participants.find((p) => p.id === participantId);
  if (!participant) {
    throw new Error(`unknown participant: ${participantId}`);
  }

  const observationMonth = scenario.outcomeObservationMonth;
  const observation = scenario.observations.find(
    (o) => o.participantId === participantId,
  );

  const exited =
    participant.exitMonth !== undefined && asOf >= participant.exitMonth;

  const recordMarks = participant.proxyPoints;

  if (asOf < observationMonth) {
    return {
      participantId,
      confirmation: "unconfirmed",
      membership: exited ? "exited" : "active",
      recordMarks,
      confirmMarks: null,
    };
  }

  const points = observation?.confirmedOutcomePoints ?? 0;
  return {
    participantId,
    confirmation: points > 0 ? "confirmed" : "observed_zero",
    membership: exited ? "exited" : "active",
    recordMarks,
    confirmMarks: points,
  };
}

export function allPersonStoryStates(
  scenario: SkillTransferScenario,
  asOf: AsOfMonth,
): PersonStoryState[] {
  return scenario.participants.map((p) =>
    personStoryState(scenario, p.id, asOf),
  );
}

export function confirmationLabel(status: ConfirmationStatus): string {
  switch (status) {
    case "unconfirmed":
      return "未確認";
    case "confirmed":
      return "確認済み";
    case "observed_zero":
      return "確認済み（0点）";
  }
}

/** 印の表示個数。点数をそのまま並べると多すぎるので段階にする。 */
export function markCountFromPoints(points: number): number {
  if (points <= 0) {
    return 0;
  }
  if (points < 20) {
    return 1;
  }
  if (points < 40) {
    return 2;
  }
  if (points < 60) {
    return 3;
  }
  if (points < 80) {
    return 4;
  }
  if (points < 100) {
    return 5;
  }
  return 6;
}

export const STORY_ASOF_STEPS: AsOfMonth[] = [0, 1, 6, 12, 36];

export function nextStoryAsOf(asOf: AsOfMonth): AsOfMonth {
  const idx = STORY_ASOF_STEPS.indexOf(asOf);
  if (idx < 0) {
    return 0;
  }
  if (idx >= STORY_ASOF_STEPS.length - 1) {
    return asOf;
  }
  return STORY_ASOF_STEPS[idx + 1]!;
}

export function storyAsOfLabel(asOf: AsOfMonth): string {
  switch (asOf) {
    case 0:
      return "当日";
    case 1:
      return "1か月";
    case 6:
      return "6か月";
    case 12:
      return "1年";
    case 36:
      return "3年";
    default:
      return `${asOf}か月`;
  }
}
