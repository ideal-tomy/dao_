"use client";

import { useCallback, useEffect, useState } from "react";
import type { PolicyRuleParams } from "@/domain";
import type { ProposalOptionResult } from "@/assistant";
import {
  activatePolicyVersion,
  appendPolicyVersion,
  defaultPolicyVersion,
  paramsFromVersion,
  readPolicyStore,
  writePolicyStore,
  type PolicyStoreState,
} from "./policyStore";

export function usePolicyStoreState(
  initialParams: PolicyRuleParams,
  appliedAtLabel: string,
) {
  const [ready, setReady] = useState(false);
  const [policyStore, setPolicyStore] = useState<PolicyStoreState | null>(null);

  useEffect(() => {
    const saved = readPolicyStore();
    /* eslint-disable react-hooks/set-state-in-effect -- hydrate policy store once */
    if (saved && saved.versions.length > 0) {
      setPolicyStore(saved);
    } else {
      const boot: PolicyStoreState = {
        versions: [defaultPolicyVersion(initialParams, appliedAtLabel)],
        activeVersionId: "rule-v1",
      };
      writePolicyStore(boot);
      setPolicyStore(boot);
    }
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    // 初回のみ localStorage を読む
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appliedAtLabel]);

  const activeVersion = policyStore?.versions.find(
    (v) => v.id === policyStore.activeVersionId,
  );

  const saveProposalOption = useCallback(
    (
      option: ProposalOptionResult,
      label: string,
      rateAndPool?: Pick<PolicyRuleParams, "ratePerPoint" | "poolBudget">,
    ) => {
      if (!policyStore) {
        return null;
      }
      const params: PolicyRuleParams = {
        earlyPermille: option.earlyPermille,
        proxyPointsCap: option.proxyPointsCap,
        ratePerPoint:
          rateAndPool?.ratePerPoint ?? initialParams.ratePerPoint,
        poolBudget: rateAndPool?.poolBudget ?? initialParams.poolBudget,
      };
      const next = appendPolicyVersion(
        policyStore,
        params,
        label,
        option.title,
      );
      writePolicyStore(next);
      setPolicyStore(next);
      return params;
    },
    [policyStore, initialParams.ratePerPoint, initialParams.poolBudget],
  );

  const revertToVersion = useCallback(
    (versionId: string) => {
      if (!policyStore) {
        return null;
      }
      const next = activatePolicyVersion(policyStore, versionId);
      writePolicyStore(next);
      setPolicyStore(next);
      const version = next.versions.find((v) => v.id === versionId);
      return version ? paramsFromVersion(version) : null;
    },
    [policyStore],
  );

  return {
    ready,
    policyVersions: policyStore?.versions ?? [],
    activeVersionId: policyStore?.activeVersionId ?? "rule-v1",
    activeVersion,
    saveProposalOption,
    revertToVersion,
  };
}