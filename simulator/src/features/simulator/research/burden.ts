import type { EvaluationResult } from "@/domain";
import { verificationRequiredCount } from "./evidence";

export type EvaluatorBurden = {
  pendingCount: number;
  verificationRequiredCount: number;
  poolRemaining: number;
};

export function computeEvaluatorBurden(
  result: EvaluationResult,
): EvaluatorBurden {
  let pendingCount = 0;
  for (const p of result.participants) {
    for (const line of p.lines) {
      if (line.status === "pending") {
        pendingCount += 1;
      }
    }
  }

  return {
    pendingCount,
    verificationRequiredCount: verificationRequiredCount(),
    poolRemaining: result.poolRemaining,
  };
}