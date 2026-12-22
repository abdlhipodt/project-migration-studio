/**
 * Brand composition: career pathways leave the talent bank, converge into one deck,
 * cross under the span and fan out to the opportunities bank. Drawn from numbers so the
 * same system renders a wide (desktop) and a compact (mobile) plate.
 */
type Spec = {
  w: number;
  h: number;
  lanes: number;
  top: number;
  bottom: number;
  deckY: number;
  deckRight: number;
  deckLeft: number;
  gap: number;
  pad: number;
  bend: number;
  apex: number;
  hangers: number;
  pier: number;
};

const WIDE: Spec = {
  w: 1200,
  h: 440,
  lanes: 9,
  top: 28,
  bottom: 412,
  deckY: 262,
  deckRight: 800,
  deckLeft: 400,
  gap: 5,
  pad: 14,
  bend: 190,
  apex: 64,
  hangers: 14,
  pier: 352,
};

const COMPACT: Spec = {
  w: 390,
  h: 290,
  lanes: 7,
  top: 14,
  bottom: 276,
  deckY: 170,
  deckRight: 268,
  deckLeft: 122,
  gap: 4,
  pad: 8,
  bend: 62,
  apex: 44,
  hangers: 8,
  pier: 226,
};

const r = (value: number) => Math.round(value * 10) / 10;

function Plate({ spec, className }: { spec: Spec; className: string }) {
  const mid = (spec.lanes - 1) / 2;
  const right = spec.w - spec.pad;
  const left = spec.pad;

  const lanes = Array.from({ length: spec.lanes }, (_, i) => {
    const y = r(spec.top + ((spec.bottom - spec.top) * i) / (spec.lanes - 1));
    const d = r(spec.deckY + (i - mid) * spec.gap);
    const path = `M${right} ${y}C${right - spec.bend} ${y} ${spec.deckRight + spec.bend} ${d} ${spec.deckRight} ${d}L${spec.deckLeft} ${d}C${spec.deckLeft - spec.bend} ${d} ${left + spec.bend} ${y} ${left} ${y}`;
    return { y, path, main: i === mid };
  });
  const mainPath = lanes.find((lane) => lane.main)?.path ?? "";

  const deckTop = spec.deckY - mid * spec.gap;
  const deckBottom = spec.deckY + mid * spec.gap;
  const archBase = deckTop - 10;
  const controlY = 2 * spec.apex - archBase;
  const centerX = (spec.deckRight + spec.deckLeft) / 2;
  const arch = `M${spec.deckRight} ${archBase}Q${centerX} ${controlY} ${spec.deckLeft} ${archBase}`;

  const hangers = Array.from({ length: spec.hangers - 1 }, (_, j) => {
    const t = (j + 1) / spec.hangers;
    const x = r(spec.deckRight + (spec.deckLeft - spec.deckRight) * t);
    const y = r(archBase * (1 - t) ** 2 + 2 * controlY * t * (1 - t) + archBase * t ** 2);
    return `M${x} ${y}V${deckTop}`;
  }).join("");

  const dimY = spec.pier + 16;

  return (
    <svg viewBox={`0 0 ${spec.w} ${spec.h}`} className={className} aria-hidden="true">
      <g fill="none" strokeLinecap="round">
        {/* pathways */}
        {lanes.map((lane, i) => (
          <path
            key={lane.y}
            pathLength={1}
            d={lane.path}
            style={{ animationDelay: `${i * 90}ms` }}
            className={
              lane.main ? "animate-jisr-draw stroke-teal" : "animate-jisr-draw stroke-navy/30"
            }
            strokeWidth={lane.main ? 2 : 1}
          />
        ))}

        {/* the span */}
        <path
          pathLength={1}
          d={arch}
          style={{ animationDelay: "500ms" }}
          className="animate-jisr-draw stroke-navy"
          strokeWidth="2"
        />
        <path d={hangers} className="stroke-navy/40" strokeWidth="1" />
        <path
          d={`M${spec.deckRight} ${archBase}V${spec.pier}M${spec.deckLeft} ${archBase}V${spec.pier}`}
          className="stroke-navy"
          strokeWidth="2"
        />
        <path
          d={`M${spec.deckRight - 14} ${spec.pier}H${spec.deckRight + 14}M${spec.deckLeft - 14} ${spec.pier}H${spec.deckLeft + 14}`}
          className="stroke-navy"
          strokeWidth="2"
        />
        <path
          d={`M${spec.deckRight - 30} ${deckBottom + 26}H${spec.deckLeft + 30}`}
          className="stroke-navy/20"
          strokeWidth="1"
          strokeDasharray="2 7"
        />

        {/* dimension line, as on an elevation drawing */}
        <path
          d={`M${spec.deckRight} ${dimY}H${spec.deckLeft}M${spec.deckRight} ${dimY - 5}V${dimY + 5}M${spec.deckLeft} ${dimY - 5}V${dimY + 5}`}
          className="stroke-navy/35"
          strokeWidth="1"
        />
      </g>

      {/* talent bank: people as points. opportunities bank: roles as squares. */}
      {lanes.map((lane) => (
        <g key={lane.y} className={lane.main ? "fill-teal" : "fill-navy"}>
          <circle cx={right} cy={lane.y} r={lane.main ? 5 : 3.2} />
          <rect
            x={left - (lane.main ? 5 : 3.2)}
            y={lane.y - (lane.main ? 5 : 3.2)}
            width={lane.main ? 10 : 6.4}
            height={lane.main ? 10 : 6.4}
          />
        </g>
      ))}

      {/* one connection crossing */}
      <circle
        r="5"
        className="animate-jisr-travel fill-teal"
        style={{ offsetPath: `path("${mainPath}")` }}
      />
    </svg>
  );
}

export function HeroVisual() {
  return (
    <div>
      <div className="flex items-end justify-between gap-6">
        <p>
          <span className="block font-display text-lg text-navy sm:text-2xl">الكفاءات</span>
          <span className="block text-xs text-muted-foreground sm:text-sm">الباحثون عن عمل</span>
        </p>
        <p className="text-end">
          <span className="block font-display text-lg text-navy sm:text-2xl">الفرص</span>
          <span className="block text-xs text-muted-foreground sm:text-sm">أصحاب الأعمال</span>
        </p>
      </div>
      <div role="img" aria-label="مسارات مهنية تلتقي فوق جسر يصل الكفاءات بالفرص" className="mt-3">
        <Plate spec={COMPACT} className="block h-auto w-full md:hidden" />
        <Plate spec={WIDE} className="hidden h-auto w-full md:block" />
      </div>
    </div>
  );
}
