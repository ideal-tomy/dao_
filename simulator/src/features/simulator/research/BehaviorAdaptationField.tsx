"use client";

export function BehaviorAdaptationField() {
  return (
    <div className="rounded-md border border-line bg-band p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="behavior-adaptation"
          className="text-[13px] font-bold text-text"
        >
          評価ルールに応じた行動の変化
        </label>
        <input
          id="behavior-adaptation"
          type="checkbox"
          checked={false}
          disabled
          className="h-5 w-5 accent-dark"
          aria-describedby="behavior-adaptation-note"
        />
      </div>
      <p
        id="behavior-adaptation-note"
        className="mt-2 text-[12px] font-semibold leading-relaxed text-text"
      >
        この試算では、評価ルールを変えても参加者の活動内容は変わりません。
      </p>
    </div>
  );
}