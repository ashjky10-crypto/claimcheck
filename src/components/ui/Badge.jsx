const RISK_STYLES = {
  High: "bg-rose-50 text-rose-700 border-rose-200",
  high: "bg-rose-50 text-rose-700 border-rose-200",
  Moderate: "bg-amber-50 text-amber-800 border-amber-200",
  medium: "bg-amber-50 text-amber-800 border-amber-200",
  Low: "bg-emerald-50 text-emerald-700 border-emerald-200",
  low: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export function RiskBadge({ level = "Moderate", label, className = "" }) {
  const style = RISK_STYLES[level] || RISK_STYLES.Moderate;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style} ${className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          level === "High" || level === "high"
            ? "bg-rose-500"
            : level === "Low" || level === "low"
            ? "bg-emerald-500"
            : "bg-amber-500"
        }`}
      />
      {label || level}
    </span>
  );
}

export function CategoryBadge({ category = "Other", className = "" }) {
  return (
    <span
      className={`inline-flex items-center rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 ${className}`}
    >
      {category}
    </span>
  );
}
