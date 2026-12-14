import type { EvaluationInput, EvaluationResult } from "@/domain";
import { evaluate } from "@/engine/evaluate";
import { counterEvidenceForOption } from "./counterEvidence";
import { observationLine, openingLineFromCompareBA } from "./opening";
import { buildSideEffects } from "./sideEffects";
import type {
  ProposalMockInput,
  ProposalMockOutput,
  ProposalOptionId,
  ProposalOptionResult,
} from "./types";

type Evaluator = (input: EvaluationInput) => EvaluationResult;

const OPTION_DEFS: {
  id: ProposalOptionId;
  title: string;
  earlyPermille: (current: number) => number;
  cap: (current: number | null) => number | null;
}[] = [
  {
    id: "maintain",
    title: "現状維持",
    earlyPermille: (c) => c,
    cap: (c) => c,
  },
  {
    id: "early-30",
    title: "活動30%・成果70%",
    earlyPermille: () => 300,
    cap: (c) => c,
  },
  {
    id: "early-50",
    title: "活動50%・成果50%",
    earlyPermille: () => 500,
    cap: (c) => c,
  },
  {
    id: "cap-60",
    title: "活動の点数を60点までに制限",
    earlyPermille: (c) => c,
    cap: () => 60,
  },
];

function buildOption(
  def: (typeof OPTION_DEFS)[number],
  input: ProposalMockInput,
  maintain: EvaluationResult,
  run: Evaluator,
  baseInput: EvaluationInput,
): ProposalOptionResult {
  const earlyPermille = def.earlyPermille(input.currentEarlyPermille);
  const proxyPointsCap = def.cap(input.currentProxyPointsCap);
  const evaluation = run({
    participants: baseInput.participants,
    observations: baseInput.observations,
    asOf: baseInput.asOf,
    policy: {
      ratePerPoint: input.ratePerPoint,
      poolBudget: input.poolBudget,
      earlyPermille,
      outcomeObservationMonth: baseInput.policy.outcomeObservationMonth,
      proxyPointsCap,
    },
  });

  const compareBA = evaluation.compareNetUtilityBA;

  return {
    id: def.id,
    title: def.title,
    earlyPermille,
    proxyPointsCap,
    evaluation,
    compareBA,
    deltaVsMaintainBA: compareBA - maintain.compareNetUtilityBA,
    sideEffects: buildSideEffects(maintain, evaluation),
    counterEvidence: counterEvidenceForOption(def.id, compareBA),
  };
}

export function generateProposals(
  mockInput: ProposalMockInput,
  baseInput: EvaluationInput,
  run: Evaluator = evaluate,
): ProposalMockOutput {
  const maintainEval = run({
    ...baseInput,
    policy: {
      ratePerPoint: mockInput.ratePerPoint,
      poolBudget: mockInput.poolBudget,
      earlyPermille: mockInput.currentEarlyPermille,
      outcomeObservationMonth: baseInput.policy.outcomeObservationMonth,
      proxyPointsCap: mockInput.currentProxyPointsCap,
    },
  });

  const maintainOption = buildOption(
    OPTION_DEFS[0]!,
    mockInput,
    maintainEval,
    run,
    baseInput,
  );

  const others = OPTION_DEFS.slice(1).map((def) =>
    buildOption(def, mockInput, maintainEval, run, baseInput),
  );

  return {
    openingLine: openingLineFromCompareBA(mockInput.currentCompareBA),
    observationLine: observationLine(
      mockInput.currentCompareBA,
      mockInput.currentEarlyPermille,
    ),
    maintain: maintainOption,
    options: [maintainOption, ...others],
  };
}