import type { EvaluationResult } from "@/domain";
import { verificationRequiredCount } from "@/features/simulator/research/evidence";
import type { ProposalMockInput } from "./types";

export function buildProposalMockInput(params: {
  asOf: number;
  earlyPermille: number;
  proxyPointsCap: number | null;
  ratePerPoint: number;
  poolBudget: number;
  currentResult: EvaluationResult;
}): ProposalMockInput {
  return {
    asOf: params.asOf,
    currentEarlyPermille: params.earlyPermille,
    currentProxyPointsCap: params.proxyPointsCap,
    ratePerPoint: params.ratePerPoint,
    poolBudget: params.poolBudget,
    currentCompareBA: params.currentResult.compareNetUtilityBA,
    evidenceFlags: {
      verificationRequired: verificationRequiredCount() > 0,
      cooperationNote: true,
      preventionNote: true,
    },
  };
}