"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import AnalyzeForm from "@/components/AnalyzeForm";

function AnalyzeContent() {
  const searchParams = useSearchParams();
  const prefill = searchParams.get("prefill") || "";

  return <AnalyzeForm prefillClause={prefill} />;
}

export default function AnalyzePage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Document Vault
          </Link>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Analyze Contract & Fine Print
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Scan any lease, contractor agreement, or subscription terms for hidden obligations and negotiation points.
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-600">
          <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>API keys stay server-side only</span>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white p-6" />
        }
      >
        <AnalyzeContent />
      </Suspense>
    </div>
  );
}
