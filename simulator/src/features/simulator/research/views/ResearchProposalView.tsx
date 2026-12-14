"use client";

import { ProposalPanel } from "../../proposal/ProposalPanel";
import { useResearch } from "../ResearchProvider";

export function ResearchProposalView() {
  const {
    scenario,
    asOf,
    ruleParams,
    policyVersions,
    activeVersionId,
    saveProposalPolicy,
    revertPolicyTo,
  } = useResearch();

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