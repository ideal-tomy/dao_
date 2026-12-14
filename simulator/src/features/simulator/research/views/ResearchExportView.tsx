"use client";

import { useRef, useState } from "react";
import { Toast } from "../Toast";
import {
  assertExportSnapshotClean,
  buildExportSnapshot,
  parseImportSnapshot,
  snapshotToScenarioOverrides,
} from "../storage";
import { useResearch } from "../ResearchProvider";

function downloadJson(filename: string, payload: unknown) {
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function ResearchExportView() {
  const {
    scenario,
    dataVariant,
    stagedResult,
    proxyPointsCap,
    ruleVersionId,
    parentRuleVersionId,
    resetToInitial,
    applyImportedOverrides,
  } = useResearch();
  const inputRef = useRef<HTMLInputElement>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 3200);
  };

  const handleExport = () => {
    const snapshot = buildExportSnapshot(scenario, dataVariant, stagedResult, {
      ruleVersionId,
      parentRuleVersionId,
      proxyPointsCap,
    });
    const json = JSON.stringify(snapshot, null, 2);
    assertExportSnapshotClean(json);
    downloadJson(`dao-simulator-${scenario.scenarioId}.json`, snapshot);
    showToast("検証データのダウンロードを開始しました。");
  };

  const handleImport = async (file: File) => {
    try {
      const raw = await file.text();
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (parsed.schemaVersion === "0.1" && parsed.evaluation) {
        const snap = parseImportSnapshot(raw);
        applyImportedOverrides(snapshotToScenarioOverrides(snap), {
          dataVariant: snap.dataVariant,
          asOf: snap.asOf,
          earlyPermille: snap.earlyPermille,
          ratePerPoint: snap.ratePerPoint,
          poolBudget: snap.poolBudget,
          proxyPointsCap: snap.proxyPointsCap,
          ruleVersionId: snap.ruleVersionId,
          parentRuleVersionId: snap.parentRuleVersionId,
        });
        showToast("保存した設定を読み込みました。");
        return;
      }
      if (Array.isArray(parsed.participants) && Array.isArray(parsed.observations)) {
        applyImportedOverrides({
          participants: parsed.participants as typeof scenario.participants,
          observations: parsed.observations as typeof scenario.observations,
        });
        showToast("検証シナリオを読み込みました。");
        return;
      }
      showToast("形式が違います。保存した検証データかシナリオを選んでください。");
    } catch {
      showToast("読み込めませんでした。保存した検証データかシナリオのJSONファイルを選んでください。");
    }
  };

  return (
    <div className="space-y-4">
      <Toast message={toast} />
      <header>
        <p className="text-[12px] font-bold text-text">研究モード</p>
        <h1 className="text-[18px] font-bold leading-[1.35] text-text">
          データ管理
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-text">
          検証データはこのブラウザに保存されます。保存するファイルに研究用の分類は含まれません。
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <button
          type="button"
          onClick={handleExport}
          className="min-h-11 rounded-md bg-dark px-6 text-[13px] font-bold text-on-dark"
        >
          検証データを保存する（JSON）
        </button>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="min-h-11 rounded-md border border-line bg-card px-6 text-[13px] font-bold text-text"
        >
          ファイルを読み込む（JSON）
        </button>
        <button
          type="button"
          onClick={() => {
            resetToInitial();
            showToast("初期設定に戻しました。");
          }}
          className="min-h-11 rounded-md border border-line bg-band px-6 text-[13px] font-bold text-text"
        >
          初期設定に戻す
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        aria-label="検証データのファイル"
        accept="application/json,.json"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            void handleImport(file);
          }
          e.target.value = "";
        }}
      />

      <p className="text-[12px] font-semibold text-text">
        ファイルの読み込みや初期化で現在の設定が変わります。必要なデータは先に保存してください。
      </p>
    </div>
  );
}