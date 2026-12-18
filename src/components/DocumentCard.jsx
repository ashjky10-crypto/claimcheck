"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckSquare,
  Trash2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { CategoryBadge, RiskBadge } from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import RiskMeter from "@/components/RiskMeter";

export default function DocumentCard({ document, onDelete }) {
  const {
    id,
    title,
    category,
    counterparty,
    status,
    riskScore,
    riskLevel,
    summary,
    redFlags = [],
    checklist = [],
    updatedAt,
  } = document;

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const completedCount = checklist.filter((item) => item.completed).length;
  const formattedDate = updatedAt
    ? new Date(updatedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : "";

  async function handleConfirmDelete() {
    setDeleting(true);
    try {
      await onDelete(id);
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  return (
    <Card className="flex flex-col justify-between transition-shadow hover:shadow-md">
      <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
        <div className="space-y-3">
          {/* Top badges */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <CategoryBadge category={category} />
              <span className="rounded-md bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-500 border border-slate-200">
                {status}
              </span>
            </div>
            <RiskBadge level={riskLevel} />
          </div>

          {/* Title & Counterparty */}
          <div>
            <Link
              href={`/documents/${id}`}
              className="group inline-flex items-start gap-1 text-base font-bold text-slate-900 hover:text-emerald-700"
            >
              <span className="line-clamp-2">{title}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0 mt-1 opacity-40 group-hover:opacity-100 transition-opacity" />
            </Link>
            <p className="mt-0.5 text-xs font-medium text-slate-500">
              Counterparty: {counterparty} {formattedDate && `• Updated ${formattedDate}`}
            </p>
          </div>

          {/* Summary */}
          <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
            {summary}
          </p>
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-100">
          <RiskMeter score={riskScore} level={riskLevel} compact />

          <div className="flex items-center justify-between text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
              {redFlags.length} clause{redFlags.length === 1 ? "" : "s"} flagged
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <CheckSquare className="h-3.5 w-3.5 text-emerald-600" />
              {completedCount}/{checklist.length} actions done
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <Link
              href={`/documents/${id}`}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
            >
              Open Risk Report
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            {confirmDelete ? (
              <div className="flex items-center gap-1">
                <Button
                  size="sm"
                  variant="danger"
                  loading={deleting}
                  onClick={handleConfirmDelete}
                >
                  Confirm
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setConfirmDelete(true)}
                aria-label={`Delete ${title}`}
              >
                <Trash2 className="h-3.5 w-3.5 text-slate-500" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
