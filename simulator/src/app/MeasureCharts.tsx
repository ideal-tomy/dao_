const YES_FILL = "#005445";
const NO_FILL = "#862820";
const REST_FILL = "#cbd8d1";

function conic(parts: { value: number; color: string }[]): string {
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  if (total <= 0) {
    return REST_FILL;
  }
  let cursor = 0;
  const stops = parts.map((part) => {
    const start = (cursor / total) * 100;
    cursor += part.value;
    const end = (cursor / total) * 100;
    return `${part.color} ${start}% ${end}%`;
  });
  return `conic-gradient(${stops.join(",")})`;
}

export function VotePie({
  yes,
  no,
  remaining,
  active,
}: {
  yes: number;
  no: number;
  remaining: number;
  active: boolean;
}) {
  const background = active
    ? conic([
        { value: yes, color: YES_FILL },
        { value: no, color: NO_FILL },
        { value: remaining, color: REST_FILL },
      ])
    : REST_FILL;

  return (
    <div
      className="size-40 shrink-0 rounded-full border border-line"
      style={{ background }}
      aria-hidden="true"
    />
  );
}

export function SplitMeter({
  paid,
  total,
}: {
  paid: number;
  total: number;
}) {
  const paidWidth = Math.min(100, Math.max(0, (paid / Math.max(total, 1)) * 100));
  return (
    <div className="flex h-4 overflow-hidden rounded-full border border-line" aria-hidden="true">
      <div className="h-full bg-link" style={{ width: `${paidWidth}%` }} />
      <div className="h-full flex-1 bg-band" />
    </div>
  );
}

export function NetBar({ net, max }: { net: number; max: number }) {
  const width = (Math.abs(net) / Math.max(max, 1)) * 100;
  const negative = net < 0;
  return (
    <div className="grid h-3 grid-cols-2 overflow-hidden rounded-full border border-line" aria-hidden="true">
      <div className="flex justify-end bg-band">
        {negative ? <div className="h-full bg-danger" style={{ width: `${width}%` }} /> : null}
      </div>
      <div className="bg-band">
        {negative ? null : <div className="h-full bg-link" style={{ width: `${width}%` }} />}
      </div>
    </div>
  );
}

export function CoefficientMark({ coefficientMilli }: { coefficientMilli: number }) {
  const left = Math.min(100, Math.max(0, ((coefficientMilli - 900) / 200) * 100));
  return (
    <div className="relative h-3 rounded-full border border-line bg-band" aria-hidden="true">
      <span
        className="absolute top-[-3px] h-[18px] w-[3px] bg-link"
        style={{ left: `calc(${left}% - 1px)` }}
      />
    </div>
  );
}
