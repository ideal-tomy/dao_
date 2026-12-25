import type { TimelineEvent } from "@/domain";
import { formatFutureCoefficient } from "@/engine";

export function yen(value: number): string {
  return `${value.toLocaleString("ja-JP")}円`;
}

export function kindLabel(kind: TimelineEvent["kind"]): string {
  if (kind === "action") return "行動";
  if (kind === "exit") return "退会";
  if (kind === "outcome") return "成果";
  return "紐づけ";
}

export function eventDetail(event: TimelineEvent): string {
  if (event.kind === "action") {
    return `${event.participantId}　${event.role}　P ${event.proxyPoints}　行動コスト ${yen(event.actionCost)}`;
  }
  if (event.kind === "exit") {
    return `${event.participantId}　${event.role}　退会`;
  }
  if (event.kind === "outcome") {
    if (event.confirmedOutcomePoints === 0) {
      return `${event.participantId}　${event.role}　観測値ゼロ`;
    }
    return `${event.participantId}　${event.role}　確認成果 ${event.confirmedOutcomePoints}`;
  }
  return `${event.participantId}　${event.role}　行動と確認成果を記録`;
}

export function ledgerStatusLabel(
  status: "settled" | "pending" | "unallocated",
): string {
  if (status === "settled") return "支払済み";
  if (status === "pending") return "未確定";
  return "未配分";
}

export function lateLineLabel(
  late:
    | { status: string; outcomePoints?: number | null; paidAmount: number }
    | undefined,
): string {
  if (late === undefined) {
    return "まだない";
  }
  if (late.status === "pending") {
    return "未確認";
  }
  if (late.outcomePoints === 0) {
    return `観測値ゼロ　${yen(late.paidAmount)}`;
  }
  return `${late.outcomePoints ?? "まだない"}点　${yen(late.paidAmount)}`;
}

export function weightOutcomeLabel(points: number): string {
  if (points === 0) {
    return "観測値ゼロ";
  }
  return `確認成果 ${points}`;
}

export function coefficientLabel(coefficientMilli: number): string {
  return formatFutureCoefficient(coefficientMilli);
}

export type ActionFeedback = {
  action: string;
  changed: string;
  pending: string;
};

export type PhoneView =
  | "home"
  | "activity"
  | "propose"
  | "vote"
  | "appeal"
  | "mypage";
