"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { MarkRow } from "./MarkRow";
import { STORY_PEOPLE, getStoryPerson } from "./people";
import { useStory } from "./StoryProvider";
import { WorkIcon } from "./WorkIcon";

const subscribe = () => () => {};
export function PeopleView() {
  const interactive = useSyncExternalStore(subscribe, () => true, () => false);
  const { scenario, selectedIds, toggleSelected } = useStory();
  const [focusId, setFocusId] = useState(STORY_PEOPLE[0]!.id);

  const focus = getStoryPerson(focusId)!;
  const focusParticipant = scenario.participants.find((p) => p.id === focusId);

  const selectedPeople = useMemo(
    () =>
      selectedIds
        .map((id) => getStoryPerson(id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [selectedIds],
  );

  const canProceed = selectedIds.length > 0;

  return (
    <div className="flex flex-1 flex-col pb-28">
      <header className="mb-6">
        <h1 className="max-w-[28rem] text-[28px] font-bold leading-[1.38] tracking-tight text-text sm:text-[34px]">
          報酬を渡したい人の選択
        </h1>
        <p className="mt-5 max-w-[40rem] text-[15px] leading-[1.75] text-text">
          名前を選ぶと、当日の活動を確認できます。候補は複数人選べます。
        </p>
      </header>

      <div className="grid flex-1 gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)]">
        <ul
          className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible"
          aria-label="参加者"
        >
          {STORY_PEOPLE.map((p) => {
            const active = p.id === focusId;
            const selected = selectedIds.includes(p.id);
            return (
              <li key={p.id} className="shrink-0 lg:shrink">
                <button
                  type="button"
                  disabled={!interactive}
                  onClick={() => setFocusId(p.id)}
                  className={`min-h-12 w-full rounded-md border px-3 py-3 text-left ${
                    active
                      ? "border-dark bg-select-bg"
                      : "border-line bg-card hover:bg-band"
                  }`}
                >
                  <span className="block text-[14px] font-bold text-text">
                    {p.displayName}（{p.id}）
                  </span>
                  <span className="mt-0.5 block text-[12px] font-semibold text-text">
                    {p.roleLabel}
                    {selected ? " · 選択中" : ""}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <section
          className="rounded-md border border-line bg-card p-4 sm:p-6"
          aria-labelledby="focus-person-heading"
        >
          <div className="flex items-start gap-4">
            <WorkIcon kind={focus.workKind} />
            <div className="min-w-0">
              <h2
                id="focus-person-heading"
                className="text-[20px] font-bold text-text"
              >
                {focus.displayName}（{focus.id}）
              </h2>
              <p className="mt-1 text-[14px] font-semibold text-text">
                {focus.roleLabel}
              </p>
            </div>
          </div>
          <p className="mt-5 text-[15px] leading-[1.75] text-text">
            {focus.workSummary}
          </p>
          <div className="mt-5 border-t border-line pt-4">
            {focusParticipant ? (
              <MarkRow
                points={focusParticipant.proxyPoints}
                label="活動の点数の目安"
              />
            ) : null}
          </div>
          <button
            type="button"
            disabled={!interactive}
            onClick={() => toggleSelected(focus.id)}
            className={`mt-6 inline-flex min-h-[52px] w-full items-center justify-center rounded-md border px-6 text-[14px] font-bold sm:w-auto ${
              selectedIds.includes(focus.id)
                ? "border-dark bg-select-bg text-text"
                : "border-line bg-card text-text hover:bg-band"
            }`}
          >
            {selectedIds.includes(focus.id)
              ? "候補から外す"
              : "候補に加える"}
          </button>
        </section>
      </div>

      <section
        className="mt-8 rounded-md border border-line bg-band p-4"
        aria-labelledby="selected-heading"
      >
        <h2 id="selected-heading" className="text-[14px] font-bold text-text">
          あなたが選んだ人
        </h2>
        {selectedPeople.length === 0 ? (
          <p className="mt-2 text-[14px] font-semibold text-text">
            まだ選んでいません。1人以上選んでください。
          </p>
        ) : (
          <ul className="mt-3 flex flex-wrap gap-2">
            {selectedPeople.map((p) => (
              <li
                key={p.id}
                className="rounded-md border border-dark bg-card px-3 py-2 text-[13px] font-bold text-text"
              >
                {p.displayName}（{p.id}）
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-[13px] font-semibold leading-relaxed text-text">
          次の画面で候補と成果を見比べられます。選択は報酬額に影響しません。
        </p>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card px-4 py-3 md:static md:mt-10 md:border-0 md:bg-transparent md:p-0">
        {canProceed ? (
          <Link
            href="/story/time"
            className="inline-flex min-h-[52px] w-full items-center justify-center rounded-md bg-dark px-8 text-[14px] font-bold text-on-dark md:w-auto"
          >
            成果の確認に進む
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="inline-flex min-h-[52px] w-full cursor-not-allowed items-center justify-center rounded-md border border-line bg-band px-8 text-[14px] font-bold text-text md:w-auto"
          >
            候補を1人以上選んでください
          </button>
        )}
      </div>
    </div>
  );
}
