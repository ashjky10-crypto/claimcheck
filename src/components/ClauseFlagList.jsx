"use client";

import { useState } from "react";
import { Check, Copy, Mail, Quote, ShieldAlert } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { RiskBadge } from "@/components/ui/Badge";
import Button from "@/components/ui/Button";

export default function ClauseFlagList({ redFlags = [], onDraftEmail }) {
  const [copiedId, setCopiedId] = useState(null);

  async function handleCopySuggestion(flag) {
    try {
      await navigator.clipboard.writeText(flag.counterSuggestion);
      setCopiedId(flag.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard unsupported in some contexts
    }
  }

  if (!redFlags.length) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-slate-500">
          No flagged clauses recorded for this document.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {redFlags.map((flag) => (
        <Card key={flag.id} className="overflow-hidden">
          <CardContent className="space-y-3.5 p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <ShieldAlert
                  className={`h-5 w-5 shrink-0 mt-0.5 ${
                    flag.severity === "high"
                      ? "text-rose-600"
                      : flag.severity === "low"
                      ? "text-emerald-600"
                      : "text-amber-600"
                  }`}
                />
                <h3 className="text-base font-bold text-slate-900">
                  {flag.title}
                </h3>
              </div>
              <RiskBadge
                level={flag.severity}
                label={`${flag.severity.toUpperCase()} RISK`}
              />
            </div>

            {flag.excerpt && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm text-slate-700">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1">
                  <Quote className="h-3 w-3" />
                  Contract Excerpt
                </div>
                <p className="italic leading-relaxed">“{flag.excerpt}”</p>
              </div>
            )}

            <p className="text-sm text-slate-700 leading-relaxed">
              <span className="font-semibold text-slate-900">Why it matters: </span>
              {flag.explanation}
            </p>

            {flag.counterSuggestion && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-2.5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                    Suggested Counter-Ask
                  </p>
                  <p className="mt-1 text-sm text-emerald-950 leading-relaxed">
                    {flag.counterSuggestion}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleCopySuggestion(flag)}
                  >
                    {copiedId === flag.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Copied Counter-Ask
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Counter-Ask
                      </>
                    )}
                  </Button>

                  {onDraftEmail && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => onDraftEmail(flag)}
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Draft Negotiation Email
                    </Button>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
