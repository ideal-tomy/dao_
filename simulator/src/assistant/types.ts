import type { EvaluationResult } from "@/domain";

export type ProposalOptionId =
  | "maintain"
  | "early-30"
  | "early-50"
  | "cap-60";

export type ProposalMockInput = {
  asOf: number;
  currentEarlyPermille: number;
  currentProxyPointsCap: number | null;
  ratePerPoint: number;
  poolBudget: number;
  /** 現在適用中ルールの B−A */
  currentCompareBA: number;
  evidenceFlags: {
    verificationRequired?: boolean;
    cooperationNote?: boolean;
    preventionNote?: boolean;
  };
};

export type ProposalOptionResult = {
  id: ProposalOptionId;
  title: string;
  earlyPermille: number;
  proxyPointsCap: number | null;
  evaluation: EvaluationResult;
  compareBA: number;
  deltaVsMaintainBA: number;
  sideEffects: string[];
  counterEvidence: string;
};

export type ProposalMockOutput = {
  openingLine: string;
  observationLine: string;
  maintain: ProposalOptionResult;
  options: ProposalOptionResult[];
};