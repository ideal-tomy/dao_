"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AsOfMonth, EvaluationResult, PolicyRuleParams } from "@/domain";
import { PERMILLE_FULL } from "@/domain";
import type { ProposalOptionResult } from "@/assistant";
import { evaluate } from "@/engine/evaluate";
import { scenarioToEvaluationInput } from "@/scenarios/toEvaluationInput";
import type { SkillTransferScenario } from "@/scenarios/types";
import { asOfToDateLabel } from "./dates";
import { usePolicyStoreState } from "../policy/usePolicyStoreState";
import { paramsFromVersion } from "../policy/policyStore";

type ExperienceContextValue = {
  scenario: SkillTransferScenario;
  asOf: AsOfMonth;
  setAsOf: (month: AsOfMonth) => void;
  adjustPermille: number;
  setAdjustPermille: (permille: number) => void;
  proxyPointsCap: number | null;
  setProxyPointsCap: (cap: number | null) => void;
  ruleParams: PolicyRuleParams;
  policyVersions: ReturnType<typeof usePolicyStoreState>["policyVersions"];
  activeVersionId: string;
  saveProposalPolicy: (
    option: ProposalOptionResult,
    appliedAtLabel: string,
  ) => void;
  revertPolicyTo: (versionId: string) => void;
  evaluateAt: (earlyPermille: number, asOf?: AsOfMonth) => EvaluationResult;
};

const ExperienceContext = createContext<ExperienceContextValue | null>(null);

export function ExperienceProvider({
  scenario,
  children,
}: {
  scenario: SkillTransferScenario;
  children: ReactNode;
}) {
  const [asOf, setAsOfState] = useState<AsOfMonth>(0);
  const [adjustPermille, setAdjustPermille] = useState(300);
  const [proxyPointsCap, setProxyPointsCap] = useState<number | null>(null);

  const baseRuleParams: PolicyRuleParams = useMemo(
    () => ({
      earlyPermille: 300,
      proxyPointsCap: null,
      ratePerPoint: scenario.ratePerPoint,
      poolBudget: scenario.poolBudget,
    }),
    [scenario],
  );

  const {
    ready: policyReady,
    policyVersions,
    activeVersionId,
    saveProposalOption,
    revertToVersion,
  } = usePolicyStoreState(baseRuleParams, asOfToDateLabel(0));

  useEffect(() => {
    if (!policyReady) {
      return;
    }
    const version = policyVersions.find((v) => v.id === activeVersionId);
    if (!version) {
      return;
    }
    const params = paramsFromVersion(version);
    /* eslint-disable react-hooks/set-state-in-effect -- apply saved policy version */
    setAdjustPermille(params.earlyPermille);
    setProxyPointsCap(params.proxyPointsCap);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [policyReady, activeVersionId, policyVersions]);

  const setAsOf = useCallback((month: AsOfMonth) => {
    setAsOfState(month);
  }, []);

  const ruleParams: PolicyRuleParams = useMemo(
    () => ({
      earlyPermille: adjustPermille,
      proxyPointsCap,
      ratePerPoint: scenario.ratePerPoint,
      poolBudget: scenario.poolBudget,
    }),
    [adjustPermille, proxyPointsCap, scenario],
  );

  const evaluateAt = useCallback(
    (earlyPermille: number, asOfOverride?: AsOfMonth) => {
      return evaluate(
        scenarioToEvaluationInput(scenario, {
          asOf: asOfOverride ?? asOf,
          earlyPermille,
          proxyPointsCap,
        }),
      );
    },
    [scenario, asOf, proxyPointsCap],
  );

  const saveProposalPolicy = useCallback(
    (option: ProposalOptionResult, appliedAtLabel: string) => {
      const params = saveProposalOption(option, appliedAtLabel);
      if (params) {
        setAdjustPermille(params.earlyPermille);
        setProxyPointsCap(params.proxyPointsCap);
      }
    },
    [saveProposalOption],
  );

  const revertPolicyTo = useCallback(
    (versionId: string) => {
      const params = revertToVersion(versionId);
      if (params) {
        setAdjustPermille(params.earlyPermille);
        setProxyPointsCap(params.proxyPointsCap);
      }
    },
    [revertToVersion],
  );

  const value = useMemo(
    () => ({
      scenario,
      asOf,
      setAsOf,
      adjustPermille,
      setAdjustPermille,
      proxyPointsCap,
      setProxyPointsCap,
      ruleParams,
      policyVersions,
      activeVersionId,
      saveProposalPolicy,
      revertPolicyTo,
      evaluateAt,
    }),
    [
      scenario,
      asOf,
      setAsOf,
      adjustPermille,
      proxyPointsCap,
      ruleParams,
      policyVersions,
      activeVersionId,
      saveProposalPolicy,
      revertPolicyTo,
      evaluateAt,
    ],
  );

  if (!policyReady) {
    return (
      <p className="p-4 text-[13px] font-semibold text-text">体験モードを読み込み中…</p>
    );
  }

  return (
    <ExperienceContext.Provider value={value}>
      {children}
    </ExperienceContext.Provider>
  );
}

export function useExperience() {
  const ctx = useContext(ExperienceContext);
  if (!ctx) {
    throw new Error("useExperience must be used within ExperienceProvider");
  }
  return ctx;
}

export { PERMILLE_FULL };