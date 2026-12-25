import type { ActionFeedback } from "./screenFormat";

export function ActionFeedbackPanel({
  feedback,
}: {
  feedback: ActionFeedback | null;
}) {
  if (feedback === null) {
    return null;
  }
  return (
    <div
      className="flex flex-col gap-1.5 border border-line bg-select-bg p-3"
      role="status"
      aria-label="操作の結果"
      data-testid="action-feedback"
    >
      <p className="text-[14px] leading-6 [word-break:keep-all]">
        <span className="block text-[12px] font-semibold">いま押したこと</span>
        {feedback.action}
      </p>
      <p className="text-[14px] leading-6 [word-break:keep-all]">
        <span className="block text-[12px] font-semibold">すぐ変わったこと</span>
        {feedback.changed}
      </p>
      <p className="text-[14px] leading-6 [word-break:keep-all]">
        <span className="block text-[12px] font-semibold">まだ変わらないこと</span>
        {feedback.pending}
      </p>
    </div>
  );
}
