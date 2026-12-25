/** 評価時点（月）。0=当日、1=1か月、6=6か月、12=1年、36=3年 */
export type AsOfMonth = number;

export type MembershipStatus = "active" | "exited";

export type LedgerStatus = "settled" | "pending" | "unallocated";

export type PaymentPhase = "early" | "late";

export type ScenarioParticipant = {
  id: string;
  role: string;
  proxyPoints: number;
  actionCost: number;
  exitMonth?: number;
};

export type ScenarioObservation = {
  participantId: string;
  observedMonth: number;
  confirmedOutcomePoints: number;
};

export type PolicyParams = {
  ratePerPoint: number;
  poolBudget: number;
  /** 0〜1000。1000=初期100% */
  earlyPermille: number;
  outcomeObservationMonth: number;
  /** 初期支払に使う P の上限。null/未指定は無制限 */
  proxyPointsCap?: number | null;
};

export type LedgerLine = {
  participantId: string;
  phase: PaymentPhase;
  /** 式による予定額。未確定の後期は asOf 前は null */
  scheduledAmount: number | null;
  /** 実際に支払済みとなった額 */
  paidAmount: number;
  status: LedgerStatus;
  /** 後期確定時の観測 O。未来参照防止の検査用 */
  outcomePoints?: number;
};

export type ParticipantEvaluation = {
  participantId: string;
  role: string;
  proxyPoints: number;
  actionCost: number;
  membershipStatus: MembershipStatus;
  settledTotal: number;
  netUtility: number;
  lines: LedgerLine[];
};

export type TrancheSummary = {
  phase: PaymentPhase;
  scheduledTotal: number;
  paidTotal: number;
  failed: boolean;
};

export type EvaluationResult = {
  asOf: AsOfMonth;
  policy: PolicyParams;
  poolRemaining: number;
  tranches: TrancheSummary[];
  participants: ParticipantEvaluation[];
  /** B の純便益 − A の純便益 */
  compareNetUtilityBA: number;
  compareNetUtilityDA: number;
};

export type EvaluationInput = {
  participants: ScenarioParticipant[];
  observations: ScenarioObservation[];
  policy: PolicyParams;
  asOf: AsOfMonth;
};

export type TimelineEventKind = "action" | "exit" | "outcome" | "link";

export type TimelineActionEvent = {
  id: string;
  kind: "action";
  recordedMonth: AsOfMonth;
  participantId: string;
  role: string;
  proxyPoints: number;
  actionCost: number;
};

export type TimelineExitEvent = {
  id: string;
  kind: "exit";
  recordedMonth: AsOfMonth;
  participantId: string;
  role: string;
};

export type TimelineOutcomeEvent = {
  id: string;
  kind: "outcome";
  recordedMonth: AsOfMonth;
  participantId: string;
  role: string;
  confirmedOutcomePoints: number;
};

export type TimelineLinkEvent = {
  id: string;
  kind: "link";
  recordedMonth: AsOfMonth;
  participantId: string;
  role: string;
  actionMonth: AsOfMonth;
  status: "recorded";
};

export type LinkCandidateStatus = "candidate";

/** 候補の根拠。因果の断定は含めない。 */
export type LinkCandidateBasis = {
  sameParticipant: true;
  actionRecordedMonth: AsOfMonth;
  outcomeRecordedMonth: AsOfMonth;
};

export type AppealTargetKind = "link-candidate" | "auto-adjustment";

export type AppealAuthor = "mock" | "human";

export type AppealStatus = "submitted";

/** 妥当性への異議。出しただけでは金額を変えない。 */
export type ValidityAppeal = {
  id: string;
  targetKind: AppealTargetKind;
  targetId: string;
  participantId: string;
  recordedMonth: AsOfMonth;
  author: AppealAuthor;
  reason: string;
  status: AppealStatus;
};

export type CurrentRulesSource = "rule-based-mock";

/** 候補を通って後期に載った成果。 */
export type LateOutcomeAttribution = {
  outcomeId: string;
  actionId: string;
  participantId: string;
  observedMonth: AsOfMonth;
  outcomePoints: number;
};

/** 現行ルールの自動適用。人が毎件確認した印は付けない。 */
export type CurrentRulesApplication = {
  asOf: AsOfMonth;
  policy: PolicyParams;
  source: CurrentRulesSource;
  humanReviewedEachCase: false;
  candidateCount: number;
  lateOutcomeAttributions: LateOutcomeAttribution[];
};

/** 現行ルールの自動評価と、その記録。 */
export type CurrentRulesEvaluation = {
  result: EvaluationResult;
  application: CurrentRulesApplication;
};

/** 次の判断の重みの入力。報酬や票数とは別。 */
export type DecisionWeightInput = {
  participantId: string;
  asOf: AsOfMonth;
  actionId: string;
  outcomeId: string;
  outcomePoints: number;
  appealIds: string[];
};

/** 成果と行動の関係候補。確定ではない。 */
export type LinkCandidate = {
  id: string;
  outcomeId: string;
  actionId: string;
  participantId: string;
  /** 成果が見えた月 */
  recordedMonth: AsOfMonth;
  status: LinkCandidateStatus;
  basis: LinkCandidateBasis;
};

export type TimelineEvent =
  | TimelineActionEvent
  | TimelineExitEvent
  | TimelineOutcomeEvent
  | TimelineLinkEvent;