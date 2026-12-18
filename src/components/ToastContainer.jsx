"use client";

import { CheckCircle2, Info, X, AlertCircle } from "lucide-react";
import { useDocuments } from "@/context/DocumentsContext";

export default function ToastContainer() {
  const { toasts, dismissToast } = useDocuments();

  if (!toasts.length) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      {toasts.map(({ id, message, type }) => {
        const Icon =
          type === "success"
            ? CheckCircle2
            : type === "error"
            ? AlertCircle
            : Info;
        const colors =
          type === "success"
            ? "border-emerald-200 bg-emerald-950 text-emerald-50"
            : type === "error"
            ? "border-rose-200 bg-rose-950 text-rose-50"
            : "border-slate-700 bg-slate-900 text-slate-50";

        return (
          <div
            key={id}
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg ${colors}`}
          >
            <div className="flex items-center gap-2.5">
              <Icon className="h-4 w-4 shrink-0" />
              <span>{message}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(id)}
              className="rounded p-1 opacity-75 hover:opacity-100"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
