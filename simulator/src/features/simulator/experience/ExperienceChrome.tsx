"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { asOfToDateLabel } from "./dates";
import { useExperience } from "./ExperienceProvider";

const NAV = [
  { href: "/experience/activity", label: "活動記録" },
  { href: "/experience/compare", label: "報酬比較" },
  { href: "/experience/adjust", label: "配分設定" },
  { href: "/experience/proposal", label: "変更案" },
] as const;

export function ExperienceChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { asOf } = useExperience();

  return (
    <div className="flex min-h-full flex-col pb-[calc(56px+env(safe-area-inset-bottom,0px))] md:pb-0">
      <header className="sim-header sticky top-0 z-20 flex shrink-0 items-center justify-between border-b border-line bg-card px-4">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-dark text-[14px] font-bold text-on-dark"
            aria-hidden
          >
            報
          </div>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[14px] font-bold tracking-tight text-text">
              報酬の試算
            </div>
            <div className="truncate text-[12px] font-semibold text-text">
              架空の事例・技能継承
            </div>
          </div>
        </div>
        <div className="hidden shrink-0 text-[12px] font-semibold tabular-nums text-text sm:block">
          基準日 {asOfToDateLabel(asOf)}
        </div>
        <Link href="/" className="font-bold">最初の画面へ</Link>
      </header>

      <div className="mx-auto w-full max-w-[1180px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card md:hidden"
        aria-label="体験モード"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <ul className="grid h-14 grid-cols-4">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex h-full min-h-11 items-center justify-center text-[12px] font-bold ${
                    active
                      ? "bg-select-bg text-text"
                      : "text-text hover:bg-band"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
