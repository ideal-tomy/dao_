/** 表示専用。支払計算・エンジン入力には渡さない。 */

export type EvidenceNoteId = "D" | "E" | "C";

const EVIDENCE_NOTES: Record<EvidenceNoteId, string> = {
  D: "同じグループ内での相互評価。評価者の関係を要確認",
  E: "共同作業。共同で活動したことだけでは追加確認は不要",
  C: "維持管理の成果。事故の予防効果は個別に採点していません",
};

export function evidenceNoteForParticipant(
  participantId: string,
): string | null {
  if (participantId in EVIDENCE_NOTES) {
    return EVIDENCE_NOTES[participantId as EvidenceNoteId];
  }
  return null;
}

export function verificationRequiredCount(): number {
  return evidenceNoteForParticipant("D") ? 1 : 0;
}