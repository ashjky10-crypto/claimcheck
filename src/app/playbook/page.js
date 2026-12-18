"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Search, ShieldAlert } from "lucide-react";
import { PLAYBOOK_PATTERNS } from "@/lib/sampleContracts";
import { Card, CardContent } from "@/components/ui/Card";
import { CategoryBadge, RiskBadge } from "@/components/ui/Badge";

export default function PlaybookPage() {
  const [query, setQuery] = useState("");

  const filtered = PLAYBOOK_PATTERNS.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [item.title, item.category, item.trapExample, item.whyItHurts, item.counterAsk]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              <BookOpen className="h-3.5 w-3.5 text-emerald-600" />
              Consumer & Freelancer Trap Playbook
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Common Fine-Print Traps — And What To Ask For Instead
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Learn the 6 most frequent clauses hidden in leases, freelance MSAs, and SaaS terms. Click any pattern to test it directly in the ClaimCheck AI Analyzer.
            </p>
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter trap patterns..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-9 pr-3.5 text-sm text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-200"
            />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {filtered.map((pattern) => (
          <Card key={pattern.id} className="flex flex-col justify-between">
            <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <CategoryBadge category={pattern.category} />
                  <RiskBadge
                    level={pattern.severity}
                    label={`${pattern.severity.toUpperCase()} RISK`}
                  />
                </div>

                <div className="flex items-start gap-2">
                  <ShieldAlert className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                  <h2 className="text-base font-bold text-slate-900">
                    {pattern.title}
                  </h2>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                  <span className="font-bold uppercase tracking-wide text-slate-500 block mb-1">
                    What it looks like
                  </span>
                  <p className="italic">“{pattern.trapExample}”</p>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">
                  <strong className="text-slate-900">Why it hurts: </strong>
                  {pattern.whyItHurts}
                </p>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-sm text-emerald-950">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-emerald-800 block mb-0.5">
                    What to ask for instead
                  </span>
                  {pattern.counterAsk}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <Link
                  href={`/analyze?prefill=${encodeURIComponent(pattern.trapExample)}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 hover:text-emerald-700"
                >
                  Test this clause in Analyzer
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
