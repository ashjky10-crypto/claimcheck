"use client";

import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  FileSearch,
  FileText,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { useDocuments } from "@/context/DocumentsContext";
import { DOCUMENT_CATEGORIES } from "@/lib/sampleContracts";
import { Card, CardContent } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import AlertBanner from "@/components/ui/AlertBanner";
import DocumentCard from "@/components/DocumentCard";

const RISK_FILTERS = ["All", "High", "Moderate", "Low"];

export default function DashboardPage() {
  const {
    filteredDocuments,
    documents,
    loading,
    error,
    filters,
    setFilters,
    stats,
    refreshDocuments,
    deleteDocumentById,
  } = useDocuments();

  const categoryOptions = ["All", ...DOCUMENT_CATEGORIES];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-8 text-white shadow-sm sm:px-10 sm:py-10">
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 border border-emerald-400/25">
              <Sparkles className="h-3.5 w-3.5" />
              Plain-English Fine-Print Protection
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
              Understand hidden contract traps before you sign.
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Built for renters, freelancers, and everyday consumers. Scan leases,
              client agreements, and SaaS terms to surface risky clauses, get
              fair counter-wording, and track pre-signing negotiation tasks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/analyze"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400 transition-colors shadow-sm"
            >
              <FileSearch className="h-4 w-4" />
              Analyze New Contract
            </Link>
            <Link
              href="/playbook"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-3 text-sm font-semibold text-slate-100 hover:bg-slate-800 transition-colors"
            >
              <BookOpen className="h-4 w-4" />
              Trap Playbook
            </Link>
          </div>
        </div>
      </section>

      {/* KPI Metrics Grid */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-3.5 p-4 sm:p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 shrink-0">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-slate-500">Documents Saved</p>
              <p className="text-xl font-extrabold text-slate-900">{stats.totalDocs}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-3.5 p-4 sm:p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 shrink-0">
              <ShieldAlert className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-slate-500">High-Risk Docs</p>
              <p className="text-xl font-extrabold text-slate-900">{stats.highRiskCount}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-3.5 p-4 sm:p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 shrink-0">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-slate-500">Clauses Flagged</p>
              <p className="text-xl font-extrabold text-slate-900">{stats.totalFlags}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-3.5 p-4 sm:p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-slate-500">Actions Done</p>
              <p className="text-xl font-extrabold text-slate-900">
                {stats.completedActions}/{stats.totalActions}
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Search & Filter Toolbar */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Your Document Vault</h2>
            <p className="text-sm text-slate-500">
              Inspect AI risk breakdowns, track checklist items, or filter by contract type.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
              placeholder="Search title, landlord, client..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200 bg-white p-3.5">
          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-500 mr-1">Type:</span>
            {categoryOptions.map((cat) => {
              const active = filters.category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, category: cat }))}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Risk Level Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-500 mr-1">Risk:</span>
            {RISK_FILTERS.map((level) => {
              const active = filters.riskLevel === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, riskLevel: level }))}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Error State */}
      {error && (
        <AlertBanner
          tone="error"
          title="Could not load documents"
          message={error}
          action={
            <Button size="sm" variant="secondary" onClick={refreshDocuments}>
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </Button>
          }
        />
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="h-4 w-1/3 rounded bg-slate-200 mb-4" />
              <div className="h-5 w-3/4 rounded bg-slate-200 mb-2" />
              <div className="h-3 w-1/2 rounded bg-slate-100 mb-6" />
              <div className="space-y-2">
                <div className="h-3 w-full rounded bg-slate-100" />
                <div className="h-3 w-5/6 rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Document Grid or Empty State */}
      {!loading && !error && filteredDocuments.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
              <FileSearch className="h-6 w-6" />
            </span>
            <h3 className="text-base font-bold text-slate-900">
              {documents.length === 0
                ? "No contracts analyzed yet"
                : "No documents match your active filters"}
            </h3>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              {documents.length === 0
                ? "Paste a lease, freelance MSA, or SaaS terms to get an instant plain-English risk breakdown."
                : "Try clearing your search query or switching category/risk filters."}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {documents.length > 0 && (
                <Button
                  variant="secondary"
                  onClick={() =>
                    setFilters({ search: "", category: "All", riskLevel: "All" })
                  }
                >
                  Reset Filters
                </Button>
              )}
              <Link
                href="/analyze"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <FileSearch className="h-4 w-4" />
                Analyze a Contract
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {!loading && filteredDocuments.length > 0 && (
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredDocuments.map((doc) => (
            <DocumentCard
              key={doc.id}
              document={doc}
              onDelete={deleteDocumentById}
            />
          ))}
        </section>
      )}
    </div>
  );
}
