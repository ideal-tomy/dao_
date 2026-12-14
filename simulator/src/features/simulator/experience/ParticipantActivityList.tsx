"use client";

import { PARTICIPANT_ACTIVITY, PARTICIPANT_ORDER } from "./copy";
import { formatYen } from "./format";
import { useExperience } from "./ExperienceProvider";

export function ParticipantActivityList() {
  const { scenario } = useExperience();

  return (
    <ul className="grid gap-3 lg:grid-cols-5 lg:gap-2">
      {PARTICIPANT_ORDER.map((id) => {
        const p = scenario.participants.find((x) => x.id === id);
        const copy = PARTICIPANT_ACTIVITY[id];
        if (!p || !copy) {
          return null;
        }
        return (
          <li
            key={id}
            className="rounded-md border border-line bg-card p-3 lg:flex lg:flex-col lg:justify-between"
          >
            <div>
              <p className="text-[14px] font-bold text-text">
                {id}さん（{p.role}）
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-text">
                {copy.action}
              </p>
              {copy.exitNote ? (
                <p className="mt-2 text-[12px] font-semibold text-text">
                  {copy.exitNote}
                </p>
              ) : null}
            </div>
            <dl className="mt-3 space-y-1 border-t border-line pt-3 text-[12px]">
              <div className="flex justify-between gap-2">
                <dt className="font-semibold text-text">活動の点数</dt>
                <dd className="font-bold tabular-nums text-text">{p.proxyPoints}点</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="font-semibold text-text">活動費</dt>
                <dd className="font-bold tabular-nums text-text">
                  {formatYen(p.actionCost)}
                </dd>
              </div>
            </dl>
          </li>
        );
      })}
    </ul>
  );
}