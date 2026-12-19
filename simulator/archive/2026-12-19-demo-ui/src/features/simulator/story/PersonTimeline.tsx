import {
  confirmationLabel,
  markCountFromPoints,
  type PersonStoryState,
} from "./confirmation";
import type { StoryPerson } from "./people";

export function PersonTimeline({
  person,
  state,
  selected,
}: {
  person: StoryPerson;
  state: PersonStoryState;
  selected: boolean;
}) {
  const recordCount = markCountFromPoints(state.recordMarks);
  const hasEndpoint = state.confirmation !== "unconfirmed";
  const confirmCount =
    state.confirmMarks === null
      ? 0
      : markCountFromPoints(state.confirmMarks);

  return (
    <article className="rounded-md border border-line bg-card p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[16px] font-bold text-text">{person.displayName}（{person.id}）</h3>
        <div className="flex flex-wrap gap-2">
          {selected ? (
            <span className="rounded-md border border-dark bg-select-bg px-2 py-1 text-[12px] font-bold text-text">
              あなたが最初に選んだ人
            </span>
          ) : null}
          {state.membership === "exited" ? (
            <span className="rounded-md border border-line bg-pending-bg px-2 py-1 text-[12px] font-bold text-text">
              退会
            </span>
          ) : null}
          <span
            className={`rounded-md border px-2 py-1 text-[12px] font-bold text-text ${
              state.confirmation === "confirmed"
                ? "border-link bg-settled-bg"
                : state.confirmation === "observed_zero"
                  ? "border-line bg-pending-bg"
                  : "border-line bg-band"
            }`}
          >
            {confirmationLabel(state.confirmation)}
          </span>
        </div>
      </div>

      <div className="mt-4" aria-hidden>
        <svg viewBox="0 0 320 48" className="h-12 w-full text-text">
          <line
            x1="24"
            y1="24"
            x2={hasEndpoint ? "296" : "160"}
            y2="24"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle
            cx="24"
            cy="24"
            r="8"
            fill="var(--card)"
            stroke="currentColor"
            strokeWidth="2"
          />
          {hasEndpoint ? (
            <circle
              cx="296"
              cy="24"
              r="8"
              fill={
                state.confirmation === "confirmed"
                  ? "var(--select-bg)"
                  : "var(--pending-bg)"
              }
              stroke="currentColor"
              strokeWidth="2"
            />
          ) : (
            <line
              x1="160"
              y1="16"
              x2="160"
              y2="32"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          )}
        </svg>
      </div>

      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        <div>
          <p className="text-[12px] font-bold text-text">当日の活動</p>
          {recordCount === 0 ? (
            <p className="mt-1 text-[13px] font-semibold text-text">記録なし</p>
          ) : (
            <ul className="mt-1 flex flex-wrap gap-1.5" aria-label={`活動 ${state.recordMarks}点`}>
              {Array.from({ length: recordCount }, (_, i) => (
                <li
                  key={i}
                  className="h-3 w-3 rounded-full border-2 border-dark bg-select-bg"
                  aria-hidden
                />
              ))}
            </ul>
          )}
        </div>
        <div>
          <p className="text-[12px] font-bold text-text">成果の確認</p>
          {!hasEndpoint ? (
            <p className="mt-1 text-[13px] font-semibold text-text">未確認</p>
          ) : state.confirmation === "observed_zero" ? (
            <p className="mt-1 text-[13px] font-semibold text-text">
              確認済み（0点）
            </p>
          ) : (
            <>
              <ul className="mt-1 flex flex-wrap gap-1.5" aria-hidden>
                {Array.from({ length: confirmCount }, (_, i) => (
                  <li
                    key={i}
                    className="h-3 w-3 rounded-full border-2 border-dark bg-settled-bg"
                  />
                ))}
              </ul>
              <p className="sr-only">成果 {state.confirmMarks}点</p>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
