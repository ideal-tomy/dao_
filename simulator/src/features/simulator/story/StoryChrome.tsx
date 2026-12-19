"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const BEAT_LABEL: Record<string, string> = {
  "/story/people": "候補の選択",
  "/story/time": "成果の確認",
};

export function StoryChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const beat = BEAT_LABEL[pathname] ?? "体験";

  return (
    <div className="flex min-h-full flex-col">
      <header className="sim-header sticky top-0 z-20 flex shrink-0 items-center justify-between border-b border-line bg-card px-4">
        <div className="min-w-0 leading-tight">
          <p className="text-[12px] font-bold text-text">架空の事例</p>
          <p className="truncate text-[14px] font-bold text-text">{beat}</p>
        </div>
        <Link
          href="/"
          className="text-[13px] font-bold text-link underline-offset-2 hover:underline"
        >
          最初の画面へ
        </Link>
      </header>
      <div className="mx-auto flex w-full max-w-[1180px] flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </div>
    </div>
  );
}
