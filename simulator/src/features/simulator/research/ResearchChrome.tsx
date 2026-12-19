"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { asOfToDateLabel } from "../experience/dates";
import { dataVariantLabel } from "./variants";
import { useResearch } from "./ResearchProvider";

const NAV = [
  { href: "/research/compare", label: "報酬比較" },
  { href: "/research/ledger", label: "支払い状況" },
  { href: "/research/failure", label: "シナリオ" },
  { href: "/research/rules", label: "評価ルール" },
  { href: "/research/proposal", label: "変更案" },
  { href: "/research/export", label: "データ管理" },
] as const;

export function ResearchChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { asOf, dataVariant } = useResearch();

  return (
    <div className="flex min-h-full flex-col">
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
              架空の事例・技能継承 · {dataVariantLabel(dataVariant)}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden text-[12px] font-semibold tabular-nums text-text sm:inline">
            {asOfToDateLabel(asOf)}
          </span>
          <Link
            href="/"
            className="min-h-11 rounded-md border border-line bg-card px-3 py-2 text-[12px] font-bold text-text hover:bg-band"
          >
            最初の画面へ
          </Link>
        </div>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">
        <nav
          className="border-b border-line bg-card px-4 py-3 md:w-[208px] md:shrink-0 md:border-b-0 md:border-r md:py-4"
          aria-label="研究モード"
        >
          <ul className="flex flex-wrap gap-1 md:flex-col md:gap-0.5">
            {NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`flex min-h-11 items-center rounded-md px-3 text-[13px] font-bold md:py-2 ${
                      active
                        ? "border-l-[3px] border-dark bg-select-bg text-text md:border-l-[3px]"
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

        <main className="min-w-0 flex-1 px-4 py-4 md:px-4 md:py-4 lg:px-5">
          {children}
        </main>
      </div>
    </div>
  );
}
