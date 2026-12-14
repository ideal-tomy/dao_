import { STORY_PEOPLE } from "./people";

/** あなたと5人の配置。 */
export function YouAndPeopleDiagram() {
  return (
    <figure
      className="rounded-md border border-line bg-card p-4"
      aria-label="運営者と参加者5人"
    >
      <figcaption className="text-[12px] font-bold text-text">
        参加者の役割
      </figcaption>
      <div className="mt-4 flex flex-col items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-dark bg-dark text-[13px] font-bold text-on-dark">
          あなた
        </div>
        <ul className="grid w-full grid-cols-2 gap-2 sm:grid-cols-5">
          {STORY_PEOPLE.map((p) => (
            <li
              key={p.id}
              className="rounded-md border border-line bg-band px-2 py-3 text-center"
            >
              <span className="block text-[13px] font-bold text-text">
                {p.displayName}（{p.id}）
              </span>
              <span className="mt-1 block text-[12px] font-semibold text-text">
                {p.roleLabel}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}

/** 今日見える記録と、半年後はまだ空欄。 */
export function TodayVsLaterDiagram() {
  return (
    <figure
      className="rounded-md border border-line bg-card p-4"
      aria-label="活動と成果の確認時期"
    >
      <figcaption className="text-[12px] font-bold text-text">
        評価の流れ
      </figcaption>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-md border border-line bg-settled-bg p-3">
          <p className="text-[13px] font-bold text-text">今日</p>
          <p className="mt-2 text-[14px] font-semibold leading-relaxed text-text">
            活動の記録
          </p>
          <ul className="mt-3 flex gap-1.5" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <li
                key={i}
                className="h-3 w-3 rounded-full border-2 border-dark bg-card"
              />
            ))}
          </ul>
        </div>
        <div className="rounded-md border border-dashed border-line bg-pending-bg p-3">
          <p className="text-[13px] font-bold text-text">半年後</p>
          <p className="mt-2 text-[14px] font-semibold leading-relaxed text-text">
            成果の確認
          </p>
          <p className="mt-3 text-[13px] font-bold text-text">成果は未確認</p>
        </div>
      </div>
    </figure>
  );
}
