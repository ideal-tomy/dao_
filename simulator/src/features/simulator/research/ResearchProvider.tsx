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
import { asOfToDateLabel } from "../experience/dates";
import { paramsFromVersion } from "../policy/policyStore";
import { usePolicyStoreState } from "../policy/usePolicyStoreState";
import { scenarioToEvaluationInput } from "@/scenarios/toEvaluationInput";
import type { SkillTransferScenario } from "@/scenarios/types";
import {
  applyDataVariant,
  type SkillTransferDataVariant,
} from "@/scenarios/variants";
import type { ResearchPersistedState } from "./storage";
import {
  clearPersistedState,
  defaultResearchState,
  readPersistedState,
  writePersistedState,
} from "./storage";

type ResearchContextValue = {
  baseScenario: SkillTransferScenario;
  scenario: SkillTransferScenario;
  dataVariant: SkillTransferDataVariant;
  setDataVariant: (variant: SkillTransferDataVariant) => void;
  asOf: AsOfMonth;
  setAsOf: (month: AsOfMonth) => void;
  earlyPermille: number;
  setEarlyPermille: (permille: number) => void;
  ratePerPoint: number;
  setRatePerPoint: (rate: number) => void;
  poolBudget: number;
  setPoolBudget: (pool: number) => void;
  proxyPointsCap: number | null;
  setProxyPointsCap: (cap: number | null) => void;
  ruleVersionId: string;
  parentRuleVersionId: string | null;
  evaluateAt: (earlyPermille: number) => EvaluationResult;
  baselineResult: EvaluationResult;
  stagedResult: EvaluationResult;
  resetToInitial: () => void;
  applyImportedOverrides: (
    overrides: ResearchPersistedState["scenarioOverrides"],
    snapshot?: {
      dataVariant?: SkillTransferDataVariant;
      asOf?: number;
      earlyPermille?: number;
      ratePerPoint?: number;
      poolBudget?: number;
      proxyPointsCap?: number | null;
      ruleVersionId?: string;
      parentRuleVersionId?: string | null;
    },
  ) => void;
  ruleParams: PolicyRuleParams;
  policyVersions: ReturnType<typeof usePolicyStoreState>["policyVersions"];
  activeVersionId: string;
  saveProposalPolicy: (
    option: ProposalOptionResult,
    appliedAtLabel: string,
  ) => void;
  revertPolicyTo: (versionId: string) => void;
};

const ResearchContext = createContext<ResearchContextValue | null>(null);

function mergeScenario(
  base: SkillTransferScenario,
  overrides: ResearchPersistedState["scenarioOverrides"],
): SkillTransferScenario {
  if (!overrides) {
    return base;
  }
  return {
    ...base,
    participants: overrides.participants,
    observations: overrides.observations,
  };
}

export function ResearchProvider({
  children,
  initialScenario,
}: {
  children: ReactNode;
  initialScenario: SkillTransferScenario;
}) {
  const baseScenario = initialScenario;

  const [hydrated, setHydrated] = useState(false);
  const [dataVariant, setDataVariantState] =
    useState<SkillTransferDataVariant>("baseline");
  const [asOf, setAsOfState] = useState<AsOfMonth>(6);
  const [earlyPermille, setEarlyPermilleState] = useState(300);
  const [ratePerPoint, setRatePerPointState] = useState(
    baseScenario.ratePerPoint,
  );
  const [poolBudget, setPoolBudgetState] = useState(baseScenario.poolBudget);
  const [proxyPointsCap, setProxyPointsCapState] = useState<number | null>(
    null,
  );
  const [ruleVersionId, setRuleVersionId] = useState("rule-v1");
  const [parentRuleVersionId, setParentRuleVersionId] = useState<string | null>(
    null,
  );
  const [scenarioOverrides, setScenarioOverrides] =
    useState<ResearchPersistedState["scenarioOverrides"]>(null);

  const baseRuleParams: PolicyRuleParams = useMemo(
    () => ({
      earlyPermille: 300,
      proxyPointsCap: null,
      ratePerPoint: baseScenario.ratePerPoint,
      poolBudget: baseScenario.poolBudget,
    }),
    [baseScenario],
  );

  const {
    ready: policyReady,
    policyVersions,
    activeVersionId,
    saveProposalOption,
    revertToVersion,
  } = usePolicyStoreState(baseRuleParams, asOfToDateLabel(6));

  useEffect(() => {
    const saved = readPersistedState();
    const defaults = defaultResearchState(baseScenario);
    const next = saved ?? defaults;
    /* eslint-disable react-hooks/set-state-in-effect -- hydrate from localStorage once */
    setDataVariantState(next.dataVariant);
    const requested = new URLSearchParams(window.location.search).get('executive');
    setAsOfState(requested && ['0','6','12','36'].includes(requested) ? Number(requested) as AsOfMonth : next.asOf);
    setEarlyPermilleState(next.earlyPermille);
    setRatePerPointState(next.ratePerPoint);
    setPoolBudgetState(next.poolBudget);
    setProxyPointsCapState(next.proxyPointsCap);
    setRuleVersionId(next.ruleVersionId);
    setParentRuleVersionId(next.parentRuleVersionId);
    setScenarioOverrides(next.scenarioOverrides);
    setHydrated(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [baseScenario]);

  const scenario = useMemo(() => {
    const merged = mergeScenario(baseScenario, scenarioOverrides);
    return applyDataVariant(merged, dataVariant);
  }, [baseScenario, scenarioOverrides, dataVariant]);

  const evaluationOptions = useMemo(
    () => ({
      asOf,
      ratePerPoint,
      poolBudget,
      proxyPointsCap,
    }),
    [asOf, ratePerPoint, poolBudget, proxyPointsCap],
  );

  const evaluateAt = useCallback(
    (early: number) =>
      evaluate(
        scenarioToEvaluationInput(scenario, {
          ...evaluationOptions,
          earlyPermille: early,
        }),
      ),
    [scenario, evaluationOptions],
  );

  const baselineResult = useMemo(
    () => evaluateAt(PERMILLE_FULL),
    [evaluateAt],
  );
  const stagedResult = useMemo(() => evaluateAt(earlyPermille), [evaluateAt, earlyPermille]);

  const ruleParams: PolicyRuleParams = useMemo(
    () => ({
      earlyPermille,
      proxyPointsCap,
      ratePerPoint,
      poolBudget,
    }),
    [earlyPermille, proxyPointsCap, ratePerPoint, poolBudget],
  );

  useEffect(() => {
    if (!hydrated || !policyReady) {
      return;
    }
    const version = policyVersions.find((v) => v.id === activeVersionId);
    if (!version) {
      return;
    }
    const params = paramsFromVersion(version);
    /* eslint-disable react-hooks/set-state-in-effect -- apply saved policy version */
    setEarlyPermilleState(params.earlyPermille);
    setProxyPointsCapState(params.proxyPointsCap);
    setRatePerPointState(params.ratePerPoint);
    setPoolBudgetState(params.poolBudget);
    setRuleVersionId(version.id);
    setParentRuleVersionId(version.parentId);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [hydrated, policyReady, activeVersionId, policyVersions]);

  const saveProposalPolicy = useCallback(
    (option: ProposalOptionResult, appliedAtLabel: string) => {
      saveProposalOption(option, appliedAtLabel, {
        ratePerPoint,
        poolBudget,
      });
    },
    [saveProposalOption, ratePerPoint, poolBudget],
  );

  const revertPolicyTo = useCallback(
    (versionId: string) => {
      revertToVersion(versionId);
    },
    [revertToVersion],
  );

  const persist = useCallback(
    (patch: Partial<ResearchPersistedState>) => {
      const state: ResearchPersistedState = {
        dataVariant: patch.dataVariant ?? dataVariant,
        asOf: patch.asOf ?? asOf,
        earlyPermille: patch.earlyPermille ?? earlyPermille,
        ratePerPoint: patch.ratePerPoint ?? ratePerPoint,
        poolBudget: patch.poolBudget ?? poolBudget,
        proxyPointsCap:
          patch.proxyPointsCap !== undefined
            ? patch.proxyPointsCap
            : proxyPointsCap,
        ruleVersionId: patch.ruleVersionId ?? ruleVersionId,
        parentRuleVersionId:
          patch.parentRuleVersionId !== undefined
            ? patch.parentRuleVersionId
            : parentRuleVersionId,
        scenarioOverrides:
          patch.scenarioOverrides !== undefined
            ? patch.scenarioOverrides
            : scenarioOverrides,
      };
      writePersistedState(state);
    },
    [
      dataVariant,
      asOf,
      earlyPermille,
      ratePerPoint,
      poolBudget,
      proxyPointsCap,
      ruleVersionId,
      parentRuleVersionId,
      scenarioOverrides,
    ],
  );

  const setDataVariant = useCallback(
    (variant: SkillTransferDataVariant) => {
      setDataVariantState(variant);
      persist({ dataVariant: variant });
    },
    [persist],
  );

  const setAsOf = useCallback(
    (month: AsOfMonth) => {
      setAsOfState(month);
      persist({ asOf: month });
    },
    [persist],
  );

  const setEarlyPermille = useCallback(
    (permille: number) => {
      setEarlyPermilleState(permille);
      persist({ earlyPermille: permille });
    },
    [persist],
  );

  const setRatePerPoint = useCallback(
    (rate: number) => {
      setRatePerPointState(rate);
      persist({ ratePerPoint: rate });
    },
    [persist],
  );

  const setPoolBudget = useCallback(
    (pool: number) => {
      setPoolBudgetState(pool);
      persist({ poolBudget: pool });
    },
    [persist],
  );

  const setProxyPointsCap = useCallback(
    (cap: number | null) => {
      setProxyPointsCapState(cap);
      persist({ proxyPointsCap: cap });
    },
    [persist],
  );

  const resetToInitial = useCallback(() => {
    clearPersistedState();
    const defaults = defaultResearchState(baseScenario);
    setDataVariantState(defaults.dataVariant);
    setAsOfState(defaults.asOf);
    setEarlyPermilleState(defaults.earlyPermille);
    setRatePerPointState(defaults.ratePerPoint);
    setPoolBudgetState(defaults.poolBudget);
    setProxyPointsCapState(defaults.proxyPointsCap);
    setRuleVersionId(defaults.ruleVersionId);
    setParentRuleVersionId(defaults.parentRuleVersionId);
    setScenarioOverrides(null);
    writePersistedState(defaults);
  }, [baseScenario]);

  const applyImportedOverrides = useCallback(
    (
      overrides: ResearchPersistedState["scenarioOverrides"],
      snapshot?: {
        dataVariant?: SkillTransferDataVariant;
        asOf?: number;
        earlyPermille?: number;
        ratePerPoint?: number;
        poolBudget?: number;
        proxyPointsCap?: number | null;
        ruleVersionId?: string;
        parentRuleVersionId?: string | null;
      },
    ) => {
      if (snapshot?.dataVariant) {
        setDataVariantState(snapshot.dataVariant);
      }
      if (snapshot?.asOf !== undefined) {
        setAsOfState(snapshot.asOf);
      }
      if (snapshot?.earlyPermille !== undefined) {
        setEarlyPermilleState(snapshot.earlyPermille);
      }
      if (snapshot?.ratePerPoint !== undefined) {
        setRatePerPointState(snapshot.ratePerPoint);
      }
      if (snapshot?.poolBudget !== undefined) {
        setPoolBudgetState(snapshot.poolBudget);
      }
      if (snapshot?.proxyPointsCap !== undefined) {
        setProxyPointsCapState(snapshot.proxyPointsCap);
      }
      if (snapshot?.ruleVersionId) {
        setRuleVersionId(snapshot.ruleVersionId);
      }
      if (snapshot?.parentRuleVersionId !== undefined) {
        setParentRuleVersionId(snapshot.parentRuleVersionId);
      }
      setScenarioOverrides(overrides);
      persist({
        scenarioOverrides: overrides,
        dataVariant: snapshot?.dataVariant,
        asOf: snapshot?.asOf,
        earlyPermille: snapshot?.earlyPermille,
        ratePerPoint: snapshot?.ratePerPoint,
        poolBudget: snapshot?.poolBudget,
        proxyPointsCap: snapshot?.proxyPointsCap,
        ruleVersionId: snapshot?.ruleVersionId,
        parentRuleVersionId: snapshot?.parentRuleVersionId,
      });
    },
    [persist],
  );

  const value = useMemo(
    () => ({
      baseScenario,
      scenario,
      dataVariant,
      setDataVariant,
      asOf,
      setAsOf,
      earlyPermille,
      setEarlyPermille,
      ratePerPoint,
      setRatePerPoint,
      poolBudget,
      setPoolBudget,
      proxyPointsCap,
      setProxyPointsCap,
      ruleVersionId,
      parentRuleVersionId,
      evaluateAt,
      baselineResult,
      stagedResult,
      resetToInitial,
      applyImportedOverrides,
      ruleParams,
      policyVersions,
      activeVersionId,
      saveProposalPolicy,
      revertPolicyTo,
    }),
    [
      baseScenario,
      scenario,
      dataVariant,
      setDataVariant,
      asOf,
      setAsOf,
      earlyPermille,
      setEarlyPermille,
      ratePerPoint,
      setRatePerPoint,
      poolBudget,
      setPoolBudget,
      proxyPointsCap,
      setProxyPointsCap,
      ruleVersionId,
      parentRuleVersionId,
      evaluateAt,
      baselineResult,
      stagedResult,
      resetToInitial,
      applyImportedOverrides,
      ruleParams,
      policyVersions,
      activeVersionId,
      saveProposalPolicy,
      revertPolicyTo,
    ],
  );

  if (!hydrated || !policyReady) {
    return (
      <p className="p-4 text-[13px] font-semibold text-text">研究モードを読み込み中…</p>
    );
  }

  return (
    <ResearchContext.Provider value={value}>{children}</ResearchContext.Provider>
  );
}

export function useResearch() {
  const ctx = useContext(ResearchContext);
  if (!ctx) {
    throw new Error("useResearch must be used within ResearchProvider");
  }
  return ctx;
}

export { PERMILLE_FULL };