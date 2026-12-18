export default function RiskMeter({ score = 0, level = "Moderate", compact = false }) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));

  const barColor =
    clamped >= 70
      ? "bg-rose-500"
      : clamped >= 40
      ? "bg-amber-500"
      : "bg-emerald-500";

  const textColor =
    clamped >= 70
      ? "text-rose-700"
      : clamped >= 40
      ? "text-amber-700"
      : "text-emerald-700";

  return (
    <div className="w-full">
      <div className="flex items-baseline justify-between mb-1.5">
        <span className={`font-bold ${compact ? "text-xs" : "text-sm"} ${textColor}`}>
          Risk Score: {clamped}/100 ({level})
        </span>
      </div>
      <div
        className={`w-full overflow-hidden rounded-full bg-slate-100 ${
          compact ? "h-2" : "h-2.5"
        }`}
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
