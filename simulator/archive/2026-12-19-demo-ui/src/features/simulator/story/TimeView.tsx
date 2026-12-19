"use client";

import Link from "next/link";
import {
  allPersonStoryStates,
  nextStoryAsOf,
  storyAsOfLabel,
} from "./confirmation";
import { STORY_PEOPLE } from "./people";
import { PersonTimeline } from "./PersonTimeline";
import { useStory } from "./StoryProvider";
import { TimeStrip } from "./TimeStrip";

export function TimeView() {
  const { scenario, asOf, setAsOf, advanceMonth, selectedIds } = useStory();
  const states = allPersonStoryStates(scenario, asOf);
  const canAdvance = nextStoryAsOf(asOf) !== asOf;

  return (
    <div className="flex flex-1 flex-col pb-28">
      <header className="mb-6">
        <h1 className="max-w-[28rem] text-[28px] font-bold leading-[1.38] tracking-tight text-text sm:text-[34px]">
          参加者ごとの活動と成果
        </h1>
        <p className="mt-5 max-w-[40rem] text-[15px] leading-[1.75] text-text">
          6か月後を選ぶと、当日の活動と確認済みの成果を見比べられます。記号の数は点数の目安です。
        </p>
      </header>

      <TimeStrip asOf={asOf} onSelect={setAsOf} />

      <ul className="mt-8 space-y-4" aria-label="参加者ごとの活動と成果">
        {STORY_PEOPLE.map((person) => {
          const state = states.find((s) => s.participantId === person.id);
          if (!state) {
            return null;
          }
          return (
            <li key={person.id}>
              <PersonTimeline
                person={person}
                state={state}
                selected={selectedIds.includes(person.id)}
              />
            </li>
          );
        })}
      </ul>

      <p className="mt-8 text-[13px] font-semibold leading-relaxed text-text">
        退会後も、それまでの活動と成果は記録に残ります。
      </p>

      <div className="mt-6">
        <Link
          href="/experience/initial"
          onClick={() =>
            sessionStorage.setItem(
              "skill-comparison-people",
              selectedIds.join(","),
            )
          }
          className="text-[14px] font-bold text-link underline-offset-2 hover:underline"
        >
          当日の報酬を見る
        </Link>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card px-4 py-3 md:static md:mt-10 md:border-0 md:bg-transparent md:p-0">
        {asOf >= 6 ? (
          <Link
            href="/experience/compare"
            onClick={() =>
              sessionStorage.setItem(
                "skill-comparison-people",
                selectedIds.join(","),
              )
            }
            className="inline-flex min-h-[52px] w-full items-center justify-center rounded-md bg-dark px-6 font-bold text-on-dark"
          >
            同じ仕事を2つの配分で比較する
          </Link>
        ) : (
          <button
            type="button"
            onClick={advanceMonth}
            disabled={!canAdvance}
            className={`inline-flex min-h-[52px] w-full items-center justify-center rounded-md px-8 text-[14px] font-bold md:w-auto ${
              canAdvance
                ? "bg-dark text-on-dark"
                : "cursor-not-allowed border border-line bg-band text-text"
            }`}
          >
            {canAdvance
              ? `${storyAsOfLabel(nextStoryAsOf(asOf))}後を見る`
              : "3年後まで確認しました"}
          </button>
        )}
      </div>
    </div>
  );
}
