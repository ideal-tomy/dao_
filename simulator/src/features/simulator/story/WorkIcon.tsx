import type { StoryWorkKind } from "./people";

/** 仕事の様子を示す単純な線画。色は text トークンのみ。 */
export function WorkIcon({
  kind,
  className = "h-16 w-16",
}: {
  kind: StoryWorkKind;
  className?: string;
}) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg
      viewBox="0 0 64 64"
      className={`text-text ${className}`}
      aria-hidden
    >
      {kind === "guide" ? (
        <>
          <circle cx="22" cy="20" r="8" {...common} />
          <circle cx="44" cy="24" r="6" {...common} />
          <path d="M14 48c2-10 12-14 16-14s12 2 14 8" {...common} />
          <path d="M36 40l8 4 4-10" {...common} />
        </>
      ) : null}
      {kind === "records" ? (
        <>
          <rect x="14" y="10" width="28" height="36" rx="2" {...common} />
          <path d="M22 20h12M22 28h12M22 36h8" {...common} />
          <path d="M40 18l8 4v28l-8-4z" {...common} />
        </>
      ) : null}
      {kind === "maintain" ? (
        <>
          <rect x="12" y="28" width="40" height="20" rx="2" {...common} />
          <path d="M20 28v-8h24v8" {...common} />
          <circle cx="32" cy="38" r="4" {...common} />
          <path d="M48 18l6 6M52 16v10" {...common} />
        </>
      ) : null}
      {kind === "mutual" ? (
        <>
          <circle cx="20" cy="24" r="8" {...common} />
          <circle cx="44" cy="24" r="8" {...common} />
          <path d="M28 28l8 4 8-4" {...common} />
          <path d="M16 44h12M36 44h12" {...common} />
        </>
      ) : null}
      {kind === "together" ? (
        <>
          <circle cx="20" cy="22" r="7" {...common} />
          <circle cx="44" cy="22" r="7" {...common} />
          <circle cx="32" cy="36" r="7" {...common} />
          <path d="M14 48c2-6 8-8 12-8M38 40c4 0 10 2 12 8" {...common} />
        </>
      ) : null}
    </svg>
  );
}
