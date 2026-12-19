import type { EvaluationResult, LedgerLine, TrancheSummary } from "@/domain";
import type { SkillTransferDataVariant } from "@/scenarios/variants";
import type {
  SkillTransferObservation,
  SkillTransferParticipant,
  SkillTransferScenario,
} from "@/scenarios/types";

export const RESEARCH_STORAGE_KEY = "dao-simulator-research-v1";

export type ResearchPersistedState = {
  dataVariant: SkillTransferDataVariant;
  asOf: number;
  earlyPermille: number;
  ratePerPoint: number;
  poolBudget: number;
  proxyPointsCap: number | null;
  ruleVersionId: string;
  parentRuleVersionId: string | null;
  scenarioOverrides: {
    participants: SkillTransferParticipant[];
    observations: SkillTransferObservation[];
  } | null;
};

export type SimulatorExportSnapshot = {
  schemaVersion: "0.1";
  scenarioId: string;
  dataVariant: SkillTransferDataVariant;
  asOf: number;
  ruleVersionId: string;
  parentRuleVersionId: string | null;
  earlyPermille: number;
  ratePerPoint: number;
  poolBudget: number;
  proxyPointsCap: number | null;
  seed: null;
  participants: SkillTransferParticipant[];
  observations: SkillTransferObservation[];
  evaluation: {
    poolRemaining: number;
    compareNetUtilityBA: number;
    compareNetUtilityDA: number;
    tranches: TrancheSummary[];
    participants: Array<{
      participantId: string;
      settledTotal: number;
      netUtility: number;
      lines: LedgerLine[];
    }>;
  };
};

const FORBIDDEN_EXPORT_KEYS = [
  "strategyLabels",
  "researchOnly",
  "ξ",
  "xi",
] as const;

export function buildExportSnapshot(
  scenario: SkillTransferScenario,
  dataVariant: SkillTransferDataVariant,
  result: EvaluationResult,
  meta: {
    ruleVersionId: string;
    parentRuleVersionId: string | null;
    proxyPointsCap: number | null;
  },
): SimulatorExportSnapshot {
  return {
    schemaVersion: "0.1",
    scenarioId: scenario.scenarioId,
    dataVariant,
    asOf: result.asOf,
    ruleVersionId: meta.ruleVersionId,
    parentRuleVersionId: meta.parentRuleVersionId,
    earlyPermille: result.policy.earlyPermille,
    ratePerPoint: result.policy.ratePerPoint,
    poolBudget: result.policy.poolBudget,
    proxyPointsCap: meta.proxyPointsCap,
    seed: null,
    participants: scenario.participants.map((p) => ({ ...p })),
    observations: scenario.observations.map((o) => ({ ...o })),
    evaluation: {
      poolRemaining: result.poolRemaining,
      compareNetUtilityBA: result.compareNetUtilityBA,
      compareNetUtilityDA: result.compareNetUtilityDA,
      tranches: result.tranches,
      participants: result.participants.map((p) => ({
        participantId: p.participantId,
        settledTotal: p.settledTotal,
        netUtility: p.netUtility,
        lines: p.lines,
      })),
    },
  };
}

export function assertExportSnapshotClean(json: string): void {
  for (const key of FORBIDDEN_EXPORT_KEYS) {
    if (json.includes(`"${key}"`)) {
      throw new Error(`export must not contain ${key}`);
    }
  }
}

export function parseImportSnapshot(raw: string): SimulatorExportSnapshot {
  const data = JSON.parse(raw) as unknown;
  if (typeof data !== "object" || data === null) {
    throw new Error("JSON must be an object");
  }
  const snap = data as SimulatorExportSnapshot;
  if (snap.schemaVersion !== "0.1") {
    throw new Error("unsupported schemaVersion");
  }
  if (!Array.isArray(snap.participants) || !Array.isArray(snap.observations)) {
    throw new Error("participants and observations are required");
  }
  return snap;
}

export function snapshotToScenarioOverrides(
  snap: SimulatorExportSnapshot,
): ResearchPersistedState["scenarioOverrides"] {
  return {
    participants: snap.participants,
    observations: snap.observations,
  };
}

export function readPersistedState(): ResearchPersistedState | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(RESEARCH_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as ResearchPersistedState;
  } catch {
    return null;
  }
}

export function writePersistedState(state: ResearchPersistedState): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(RESEARCH_STORAGE_KEY, JSON.stringify(state));
}

export function clearPersistedState(): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.removeItem(RESEARCH_STORAGE_KEY);
}

export function defaultResearchState(
  scenario: SkillTransferScenario,
): ResearchPersistedState {
  return {
    dataVariant: "baseline",
    asOf: 6,
    earlyPermille: 300,
    ratePerPoint: scenario.ratePerPoint,
    poolBudget: scenario.poolBudget,
    proxyPointsCap: null,
    ruleVersionId: "rule-v1",
    parentRuleVersionId: null,
    scenarioOverrides: null,
  };
}