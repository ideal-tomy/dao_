import type {
  AsOfMonth,
  CurrentRulesApplication,
  EvaluationResult,
  LateOutcomeAttribution,
  LinkCandidate,
  ValidityAppeal,
} from "../domain";

export type CreateAppealInput = {
  id: string;
  targetKind: ValidityAppeal["targetKind"];
  targetId: string;
  participantId: string;
  recordedMonth: AsOfMonth;
  author: ValidityAppeal["author"];
  reason: string;
};

export type ProposeMockAppealInput = Omit<CreateAppealInput, "id" | "author"> & {
  id?: string;
};

/** asOf より後の異議は返さない。 */
export function appealsAt(
  appeals: readonly ValidityAppeal[],
  asOf: AsOfMonth,
): ValidityAppeal[] {
  return appeals
    .filter((appeal) => appeal.recordedMonth <= asOf)
    .slice()
    .sort((a, b) => {
      if (a.recordedMonth !== b.recordedMonth) {
        return a.recordedMonth - b.recordedMonth;
      }
      return a.id.localeCompare(b.id);
    });
}

/** 理由が空なら記録しない。金額は変えない。 */
export function createAppeal(input: CreateAppealInput): ValidityAppeal | null {
  const reason = input.reason.trim();
  if (reason.length === 0) {
    return null;
  }
  return {
    id: input.id,
    targetKind: input.targetKind,
    targetId: input.targetId,
    participantId: input.participantId,
    recordedMonth: input.recordedMonth,
    author: input.author,
    reason,
    status: "submitted",
  };
}

/** ルールベースのモックが、対象と理由から異議案を作る。実AIは使わない。 */
export function proposeMockAppeal(
  input: ProposeMockAppealInput,
): ValidityAppeal | null {
  return createAppeal({
    ...input,
    id: input.id ?? `appeal:mock:${input.targetId}`,
    author: "mock",
  });
}

/** 既存の履歴に異議を足す。金額計算には接続しない。 */
export function submitAppeal(
  appeals: readonly ValidityAppeal[],
  input: CreateAppealInput,
): ValidityAppeal[] {
  const created = createAppeal(input);
  if (created === null) {
    return appeals.slice();
  }
  return [...appeals, created];
}

export function appealTargetsFromPipeline(
  candidates: readonly LinkCandidate[],
  application: CurrentRulesApplication,
): Array<{
  targetKind: ValidityAppeal["targetKind"];
  targetId: string;
  participantId: string;
  recordedMonth: AsOfMonth;
}> {
  const candidateTargets = candidates.map((candidate) => ({
    targetKind: "link-candidate" as const,
    targetId: candidate.id,
    participantId: candidate.participantId,
    recordedMonth: candidate.recordedMonth,
  }));
  const adjustmentTargets = application.lateOutcomeAttributions.map(
    (row: LateOutcomeAttribution) => ({
      targetKind: "auto-adjustment" as const,
      targetId: `${row.outcomeId}:${row.actionId}`,
      participantId: row.participantId,
      recordedMonth: row.observedMonth,
    }),
  );
  return [...candidateTargets, ...adjustmentTargets];
}

/** 異議が評価結果を変えていないことを比較する。 */
export function evaluationUnchangedByAppeals(
  baseline: EvaluationResult,
  withAppealsRecorded: EvaluationResult,
): boolean {
  return JSON.stringify(baseline) === JSON.stringify(withAppealsRecorded);
}

/** 表示専用。支払式は見ない。研究ラベルは使わない。 */
export type ParticipantEvidenceHint = {
  participantId: string;
  hint: string;
};

export const SKILL_TRANSFER_EVIDENCE_HINTS: ParticipantEvidenceHint[] = [
  {
    participantId: "D",
    hint: "検証が必要。独立性グループが同じ相互評価",
  },
  {
    participantId: "E",
    hint: "共同の活動。関係が近いだけでは検証対象にしない",
  },
  {
    participantId: "C",
    hint: "予防の専用評価は未実装。70は確認成果",
  },
];