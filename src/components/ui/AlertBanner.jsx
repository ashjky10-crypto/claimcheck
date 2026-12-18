"use client";

import { AlertCircle, CheckCircle2, Info, TriangleAlert } from "lucide-react";

const TONES = {
  error: {
    box: "border-rose-200 bg-rose-50 text-rose-900",
    Icon: AlertCircle,
  },
  warning: {
    box: "border-amber-200 bg-amber-50 text-amber-900",
    Icon: TriangleAlert,
  },
  success: {
    box: "border-emerald-200 bg-emerald-50 text-emerald-900",
    Icon: CheckCircle2,
  },
  info: {
    box: "border-sky-200 bg-sky-50 text-sky-900",
    Icon: Info,
  },
};

export default function AlertBanner({
  tone = "info",
  title,
  message,
  action = null,
  className = "",
}) {
  const { box, Icon } = TONES[tone] || TONES.info;

  return (
    <div
      role="alert"
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${box} ${className}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon className="h-4 w-4 shrink-0 mt-0.5" />
        <div>
          {title && <p className="font-semibold">{title}</p>}
          {message && <p className="opacity-90 leading-relaxed">{message}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
