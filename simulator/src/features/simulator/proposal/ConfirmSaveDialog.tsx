"use client";

export function ConfirmSaveDialog({
  open,
  title,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#10242C]/70 p-4"
      role="presentation"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-save-title"
        className="w-full max-w-md rounded-md border border-line bg-card p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="confirm-save-title"
          className="text-[15px] font-bold text-text"
        >
          評価ルールを保存しますか？
        </h2>
        <p className="mt-3 text-[13px] leading-relaxed text-text">
          「{title}」を保存して試算に適用します。
        </p>
        <p className="mt-2 text-[12px] font-semibold text-text">
          保存しても実際の送金は行われません。
        </p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-11 rounded-md border border-line bg-card px-4 text-[13px] font-bold text-text"
          >
            キャンセル
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-11 rounded-md bg-dark px-4 text-[13px] font-bold text-on-dark"
          >
            このルールを保存する
          </button>
        </div>
      </div>
    </div>
  );
}