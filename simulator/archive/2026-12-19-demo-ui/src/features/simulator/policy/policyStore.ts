import type { PolicyRuleParams, PolicyVersion } from "@/domain";
import { nextPolicyVersionId } from "@/domain";

export const POLICY_STORAGE_KEY = "dao-simulator-policy-versions-v1";

export type PolicyStoreState = {
  versions: PolicyVersion[];
  activeVersionId: string;
};

export function defaultPolicyVersion(
  params: PolicyRuleParams,
  appliedAtLabel: string,
): PolicyVersion {
  return {
    id: "rule-v1",
    parentId: null,
    appliedAtLabel,
    earlyPermille: params.earlyPermille,
    proxyPointsCap: params.proxyPointsCap,
    ratePerPoint: params.ratePerPoint,
    poolBudget: params.poolBudget,
    sourceProposalTitle: "初期ルール",
  };
}

export function readPolicyStore(): PolicyStoreState | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(POLICY_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as PolicyStoreState;
  } catch {
    return null;
  }
}

export function writePolicyStore(state: PolicyStoreState): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(POLICY_STORAGE_KEY, JSON.stringify(state));
}

export function appendPolicyVersion(
  state: PolicyStoreState,
  params: PolicyRuleParams,
  appliedAtLabel: string,
  sourceProposalTitle: string,
): PolicyStoreState {
  const next: PolicyVersion = {
    id: nextPolicyVersionId(state.versions),
    parentId: state.activeVersionId,
    appliedAtLabel,
    earlyPermille: params.earlyPermille,
    proxyPointsCap: params.proxyPointsCap,
    ratePerPoint: params.ratePerPoint,
    poolBudget: params.poolBudget,
    sourceProposalTitle,
  };
  return {
    versions: [...state.versions, next],
    activeVersionId: next.id,
  };
}

export function activatePolicyVersion(
  state: PolicyStoreState,
  versionId: string,
): PolicyStoreState {
  if (!state.versions.some((v) => v.id === versionId)) {
    return state;
  }
  return { ...state, activeVersionId: versionId };
}

export function paramsFromVersion(version: PolicyVersion): PolicyRuleParams {
  return {
    earlyPermille: version.earlyPermille,
    proxyPointsCap: version.proxyPointsCap,
    ratePerPoint: version.ratePerPoint,
    poolBudget: version.poolBudget,
  };
}