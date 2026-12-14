"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const STEPS = [
  { href: "/experience/activity", label: "活動記録" },
  { href: "/experience/initial", label: "当日" },
  { href: "/experience/compare", label: "報酬比較" },
  { href: "/experience/adjust", label: "配分設定" },
] as const;

export function FlowNav() {
  const pathname = usePathname();

  return (
    <nav
      className="mb-4 hidden flex-wrap gap-2 md:flex"
      aria-label="体験の流れ"
    >
      {STEPS.map((step) => {
        const active = pathname === step.href;
        return (
          <Link
            key={step.href}
            href={step.href}
            className={`rounded-md border px-3 py-1.5 text-[12px] font-bold ${
              active
                ? "border-dark bg-select-bg text-text"
                : "border-line bg-card text-text hover:bg-band"
            }`}
          >
            {step.label}
          </Link>
        );
      })}
    </nav>
  );
}