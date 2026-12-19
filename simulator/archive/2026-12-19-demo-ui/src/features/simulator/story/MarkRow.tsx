import { markCountFromPoints } from "./confirmation";

export function MarkRow({
  points,
  label,
  emptyLabel,
}: {
  points: number;
  label: string;
  emptyLabel?: string;
}) {
  const count = markCountFromPoints(points);
  if (count === 0) {
    return (
      <p className="text-[13px] font-semibold text-text">
        {emptyLabel ?? `${label}なし`}
      </p>
    );
  }

  return (
    <div>
      <p className="text-[12px] font-bold text-text">{label}</p>
      <ul className="mt-1 flex flex-wrap gap-1.5" aria-label={`${label} ${count}`}>
        {Array.from({ length: count }, (_, i) => (
          <li
            key={i}
            className="h-3 w-3 rounded-full border-2 border-dark bg-select-bg"
            aria-hidden
          />
        ))}
      </ul>
    </div>
  );
}
