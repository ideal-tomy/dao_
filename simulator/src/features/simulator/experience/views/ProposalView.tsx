"use client";

import { useLayoutEffect } from "react";
import { ProposalPanel } from "../../proposal/ProposalPanel";
import { useExperience } from "../ExperienceProvider";

export function ProposalView() {
  const {
    scenario,
    asOf,
    setAsOf,
    ruleParams,
    policyVersions,
    activeVersionId,
    saveProposalPolicy,
    revertPolicyTo,
  } = useExperience();

  useLayoutEffect(() => {
    setAsOf(6);
  }, [setAsOf]);

  return (
    <ProposalPanel
      scenario={scenario}
      asOf={asOf}
      ruleParams={ruleParams}
      policyVersions={policyVersions}
      activeVersionId={activeVersionId}
      onSavePolicy={saveProposalPolicy}
      onRevertToVersion={revertPolicyTo}
    />
  );
}