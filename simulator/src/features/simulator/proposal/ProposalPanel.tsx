"use client";

import { useMemo, useState } from "react";
import type { PolicyRuleParams, PolicyVersion } from "@/domain";
import { diffPolicyVersions } from "@/domain";
import type { SkillTransferScenario } from "@/scenarios/types";
import { scenarioToEvaluationInput } from "@/scenarios/toEvaluationInput";
import {
  buildProposalMockInput,
  generateProposals,
  type ProposalOptionResult,
} from "@/assistant";
import { evaluate } from "@/engine/evaluate";
import { formatSignedYen } from "../experience/format";
import { asOfToDateLabel } from "../experience/dates";
import { ConfirmSaveDialog } from "./ConfirmSaveDialog";

type ProposalPanelProps = {
  scenario: SkillTransferScenario;
  asOf: number;
  ruleParams: PolicyRuleParams;
  policyVersions: PolicyVersion[];
  activeVersionId: string;
  onSavePolicy: (
    option: ProposalOptionResult,
    appliedAtLabel: string,
  ) => void;
  onRevertToVersion: (versionId: string) => void;
};

export function ProposalPanel({
  scenario,
  asOf,
  ruleParams,
  policyVersions,
  activeVersionId,
  onSavePolicy,
  onRevertToVersion,
}: ProposalPanelProps) {
  const [pendingSave, setPendingSave] = useState<ProposalOptionResult | null>(
    null,
  );

  const baseInput = useMemo(
    () =>
      scenarioToEvaluationInput(scenario, {
        asOf,
        earlyPermille: ruleParams.earlyPermille,
        ratePerPoint: ruleParams.ratePerPoint,
        poolBudget: ruleParams.poolBudget,
        proxyPointsCap: ruleParams.proxyPointsCap,
      }),
    [scenario, asOf, ruleParams],
  );

  const currentResult = useMemo(() => evaluate(baseInput), [baseInput]);

  const mock = useMemo(
    () =>
      buildProposalMockInput({
        asOf,
        earlyPermille: ruleParams.earlyPermille,
        proxyPointsCap: ruleParams.proxyPointsCap,
        ratePerPoint: ruleParams.ratePerPoint,
        poolBudget: ruleParams.poolBudget,
        currentResult,
      }),
    [asOf, ruleParams, currentResult],
  );

  const proposals = useMemo(
    () => generateProposals(mock, baseInput),
    [mock, baseInput],
  );

  const activeVersion = policyVersions.find((v) => v.id === activeVersionId);
  const parentVersion =
    activeVersion?.parentId != null
      ? policyVersions.find((v) => v.id === activeVersion.parentId)
      : undefined;

  return (
    <div className="space-y-4">
      <ConfirmSaveDialog
        open={pendingSave !== null}
        title={pendingSave?.title ?? ""}
        onCancel={() => setPendingSave(null)}
        onConfirm={() => {
          if (pendingSave) {
            onSavePolicy(pendingSave, asOfToDateLabel(asOf));
            setPendingSave(null);
          }
        }}
      />

      <header>
        <p className="text-[12px] font-bold text-text">あらかじめ用意した4案の試算です。AIによる分析ではありません。</p>
        <h1 className="font-mincho text-[24px] font-bold leading-[1.35] text-text sm:text-[28px]">
          評価ルールの変更案
        </h1>
        <p className="mt-2 text-[13px] font-semibold text-text">
          {proposals.openingLine} 差引額は支払済みの報酬から活動費を引いた金額です。現在の差（Bさん − Aさん）は{formatSignedYen(proposals.maintain.compareBA)}です。
        </p>
        <p className="mt-1 text-[13px] leading-relaxed text-text">
          {proposals.observationLine}
        </p>
      </header>

      {activeVersion && parentVersion ? (
        <section className="rounded-md border border-line bg-band p-3 text-[13px]">
          <p className="font-bold text-text">保存したルールの変更内容</p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-text">
            {diffPolicyVersions(
              {
                earlyPermille: parentVersion.earlyPermille,
                proxyPointsCap: parentVersion.proxyPointsCap,
                ratePerPoint: parentVersion.ratePerPoint,
                poolBudget: parentVersion.poolBudget,
              },
              {
                earlyPermille: activeVersion.earlyPermille,
                proxyPointsCap: activeVersion.proxyPointsCap,
                ratePerPoint: activeVersion.ratePerPoint,
                poolBudget: activeVersion.poolBudget,
              },
            ).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="mt-2 text-[12px] font-semibold text-text">
            適用日 {activeVersion.appliedAtLabel} · ルール番号 {activeVersion.id}
          </p>
          {activeVersion.parentId ? (
            <button
              type="button"
              onClick={() => onRevertToVersion(activeVersion.parentId!)}
              className="mt-3 min-h-11 rounded-md border border-line bg-card px-4 text-[12px] font-bold text-text"
            >
              変更前のルール（{activeVersion.parentId}）に戻す
            </button>
          ) : null}
        </section>
      ) : null}

      <ul className="space-y-3">
        {proposals.options.map((option) => (
          <li
            key={option.id}
            className="rounded-md border border-line bg-card p-4"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[15px] font-bold text-text">
                {option.title}
              </h2>
              <span className="text-[18px] font-bold tabular-nums text-text">
                試算結果（Bさん − Aさん） {formatSignedYen(option.compareBA)}
              </span>
            </div>
            <p className="mt-1 text-[12px] font-semibold tabular-nums text-text">
              変更前 {formatSignedYen(proposals.maintain.compareBA)} ／ 増減 {formatSignedYen(option.deltaVsMaintainBA)}
            </p>
            <ul className="mt-3 space-y-1 text-[12px] font-semibold text-text">
              {option.sideEffects.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="mt-2 text-[12px] font-semibold text-text">
              注意点　{option.counterEvidence}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              
              <button
                type="button"
                aria-label={`${option.title}の保存内容を確認する`}
                onClick={() => setPendingSave(option)}
                className="min-h-11 rounded-md bg-dark px-4 text-[12px] font-bold text-on-dark"
              >
                保存内容を確認する
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}