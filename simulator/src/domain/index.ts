export type {
  AsOfMonth,
  EvaluationInput,
  EvaluationResult,
  LedgerLine,
  LedgerStatus,
  AppealAuthor,
  AppealStatus,
  AppealTargetKind,
  CurrentRulesApplication,
  CurrentRulesEvaluation,
  CurrentRulesSource,
  ValidityAppeal,
  DecisionWeightInput,
  LateOutcomeAttribution,
  LinkCandidate,
  LinkCandidateBasis,
  LinkCandidateStatus,
  MembershipStatus,
  ParticipantEvaluation,
  PaymentPhase,
  PolicyParams,
  ScenarioObservation,
  ScenarioParticipant,
  TimelineActionEvent,
  TimelineEvent,
  TimelineEventKind,
  TimelineExitEvent,
  TimelineLinkEvent,
  TimelineOutcomeEvent,
  TrancheSummary,
} from "./types";

export const PERMILLE_FULL = 1000;

export function earlyPermilleFromShare(share: number): number {
  return Math.round(share * PERMILLE_FULL);
}

export type { PolicyRuleParams, PolicyVersion } from "./policyVersion";
export {
  diffPolicyVersions,
  nextPolicyVersionId,
} from "./policyVersion";