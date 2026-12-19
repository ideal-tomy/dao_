"use client";
import { useSyncExternalStore } from "react";
import type { EvaluationResult } from "@/domain";
import { STORY_PEOPLE } from "../story/people";
import { formatYen } from "./format";

const subscribe = () => () => {};
export function SelectedPeople({
  result,
  baseline,
}: {
  result: EvaluationResult;
  baseline?: EvaluationResult;
}) {
  const ids = useSyncExternalStore(
    subscribe,
    () => sessionStorage.getItem("skill-comparison-people") ?? "",
    () => "",
  ).split(",");
  const people = STORY_PEOPLE.filter((person) => ids.includes(person.id));
  if (!people.length) return null;
  return (
    <section
      className="mb-6 rounded-md border border-line bg-settled-bg p-4"
      aria-label="あなたが選んだ人"
    >
      <h2 className="text-[18px] font-bold">あなたが選んだ人</h2>
      {people.map((person) => {
        const row = result.participants.find(
          (p) => p.participantId === person.id,
        );
        const before = baseline?.participants.find(
          (p) => p.participantId === person.id,
        );
        if (!row) return null;
        return (
          <div className="mt-3" key={person.id}>
            <b>
              {person.displayName}　{person.roleLabel}
            </b>
            <p>
              {before ? "受取額（活動だけ → 選択中の配分）" : "受取額"}　
              {before && formatYen(before.settledTotal) + " → "}
              {formatYen(row.settledTotal)}
            </p>
            <p>
              活動費 {formatYen(row.actionCost)} を引くと{" "}
              {formatYen(row.netUtility)}
            </p>
          </div>
        );
      })}
      <p className="mt-3 text-[14px]">
        以下は全体の参考比較です。選択によって配分は変わりません。
      </p>
    </section>
  );
}
