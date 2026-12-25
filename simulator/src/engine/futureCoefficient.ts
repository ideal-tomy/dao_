import type {
  AsOfMonth,
  CurrentRulesApplication,
  PolicyParams,
  TimelineEvent,
} from "../domain";
import { applyCurrentRules } from "./applyCurrentRules";

/** 体験用の基準。円の支払とは別の変数。 */
export const FUTURE_COEFFICIENT_BASE_MILLI = 1000;
export const FUTURE_COEFFICIENT_STEP_MILLI = 1;
export const FUTURE_COEFFICIENT_MIN_MILLI = 900;
export const FUTURE_COEFFICIENT_MAX_MILLI = 1100;

export type FutureCoefficientStatus =
  | "unconfirmed"
  | "held-observation-zero"
  | "updated";

export type FutureCoefficientRow = {
  participantId: string;
  asOf: AsOfMonth;
  coefficientMilli: number;
  status: FutureCoefficientStatus;
};

function clampMilli(value: number): number {
  return Math.min(
    FUTURE_COEFFICIENT_MAX_MILLI,
    Math.max(FUTURE_COEFFICIENT_MIN_MILLI, value),
  );
}

export function formatFutureCoefficient(coefficientMilli: number): string {
  return (coefficientMilli / 1000).toFixed(3);
}

export function futureCoefficientStatusLabel(
  status: FutureCoefficientStatus,
): string {
  if (status === "unconfirmed") return "未確認で保留";
  if (status === "held-observation-zero") return "観測値ゼロのため保留";
  return "更新した";
}

function participantIdsFromEvents(events: TimelineEvent[]): string[] {
  const ids = new Set<string>();
  for (const event of events) {
    if (event.kind === "action") {
      ids.add(event.participantId);
    }
  }
  return [...ids].sort((a, b) => a.localeCompare(b));
}

/**
 * 確認済みの後期が載ったときだけ係数を更新する。
 * 未確認は動かさない。観測値ゼロは因果が未確定なので動かさない。
 * 異議は係数を変えない。マイナス更新はこの体験では入れない。
 */
export function futureCoefficientsFromApplication(
  application: CurrentRulesApplication,
  participantIds: string[],
): FutureCoefficientRow[] {
  const byId = new Map(
    application.lateOutcomeAttributions.map((row) => [row.participantId, row]),
  );
  const lateVisible =
    application.asOf >= application.policy.outcomeObservationMonth;

  return participantIds.map((participantId) => {
    if (!lateVisible) {
      return {
        participantId,
        asOf: application.asOf,
        coefficientMilli: FUTURE_COEFFICIENT_BASE_MILLI,
        status: "unconfirmed",
      };
    }
    const attribution = byId.get(participantId);
    if (attribution === undefined) {
      return {
        participantId,
        asOf: application.asOf,
        coefficientMilli: FUTURE_COEFFICIENT_BASE_MILLI,
        status: "unconfirmed",
      };
    }
    if (attribution.outcomePoints === 0) {
      return {
        participantId,
        asOf: application.asOf,
        coefficientMilli: FUTURE_COEFFICIENT_BASE_MILLI,
        status: "held-observation-zero",
      };
    }
    return {
      participantId,
      asOf: application.asOf,
      coefficientMilli: clampMilli(
        FUTURE_COEFFICIENT_BASE_MILLI + FUTURE_COEFFICIENT_STEP_MILLI,
      ),
      status: "updated",
    };
  });
}

export function futureCoefficientsAt(
  events: TimelineEvent[],
  asOf: AsOfMonth,
  policy: PolicyParams,
): FutureCoefficientRow[] {
  const { application } = applyCurrentRules(events, asOf, policy);
  return futureCoefficientsFromApplication(
    application,
    participantIdsFromEvents(events),
  );
}
