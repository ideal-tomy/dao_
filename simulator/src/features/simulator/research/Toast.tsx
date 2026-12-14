"use client";

export function Toast({ message }: { message: string | null }) {
  if (!message) {
    return null;
  }
  return (
    <div
      role="status"
      className="fixed bottom-4 right-4 z-50 max-w-[18rem] rounded-md bg-dark px-4 py-3 text-[12px] font-semibold text-on-dark"
    >
      {message}
    </div>
  );
}