"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Edit3,
  FileText,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useDocuments } from "@/context/DocumentsContext";
import { DOCUMENT_CATEGORIES } from "@/lib/sampleContracts";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { CategoryBadge, RiskBadge } from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import AlertBanner from "@/components/ui/AlertBanner";
import RiskMeter from "@/components/RiskMeter";
import ClauseFlagList from "@/components/ClauseFlagList";
import ActionChecklist from "@/components/ActionChecklist";
import ClauseAssistant from "@/components/ClauseAssistant";

const STATUS_OPTIONS = [
  "Needs Negotiation",
  "In Review",
  "Reviewed",
  "Signed",
];

export default function DocumentDetailPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const {
    documents,
    updateDocumentById,
    deleteDocumentById,
  } = useDocuments();

  const contextDoc = documents.find((d) => d.id === id) || null;
  const [fetchedDoc, setFetchedDoc] = useState(null);
  const [fetchDone, setFetchDone] = useState(false);
  const [error, setError] = useState("");

  const doc = contextDoc || fetchedDoc;
  const loading = !doc && !error && !fetchDone;

  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: "",
    category: "Lease",
    counterparty: "",
    status: "Needs Negotiation",
    notes: "",
  });
  const [savingEdit, setSavingEdit] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showRawText, setShowRawText] = useState(false);
  const [emailDraftLoading, setEmailDraftLoading] = useState(false);
  const [emailDraftError, setEmailDraftError] = useState("");
  const [emailDraftResult, setEmailDraftResult] = useState(null);

  useEffect(() => {
    if (contextDoc) return;
    let ignore = false;

    fetch(`/api/documents/${encodeURIComponent(id)}`, { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Document not found");
        }
        return data;
      })
      .then((data) => {
        if (!ignore) {
          setFetchedDoc(data.document);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message || "Could not load document");
        }
      })
      .finally(() => {
        if (!ignore) {
          setFetchDone(true);
        }
      });

    return () => {
      ignore = true;
    };
  }, [id, contextDoc]);

  function startEditing() {
    if (!doc) return;
    setEditForm({
      title: doc.title || "",
      category: doc.category || "Other",
      counterparty: doc.counterparty || "",
      status: doc.status || "Needs Negotiation",
      notes: doc.notes || "",
    });
    setEditing(true);
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editForm.title.trim()) return;
    setSavingEdit(true);
    try {
      const updated = await updateDocumentById(id, editForm);
      setFetchedDoc(updated);
      setEditing(false);
    } catch (err) {
      setError(err.message || "Failed to save changes");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDraftEmail(flag) {
    if (!doc) return;
    setEmailDraftLoading(true);
    setEmailDraftError("");
    try {
      const res = await fetch("/api/qa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: doc.id,
          document: doc,
          mode: "negotiation-email",
          clauseTitle: flag.title,
          clauseExcerpt: flag.excerpt,
          counterSuggestion: flag.counterSuggestion,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not draft negotiation email");
      }
      setEmailDraftResult({
        mode: "negotiation-email",
        heading: `Negotiation Email Draft: ${flag.title}`,
        answer: data.answer,
        engine: data.engine,
      });
    } catch (err) {
      setEmailDraftError(err.message || "Email drafting failed");
    } finally {
      setEmailDraftLoading(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteDocumentById(id);
      router.push("/");
    } catch (err) {
      setError(err.message || "Failed to delete document");
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (error || !doc) {
    return (
      <div className="space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Document Vault
        </Link>
        <AlertBanner
          tone="error"
          title="Document Unavailable"
          message={error || "This contract report could not be found."}
        />
      </div>
    );
  }

  const keyTermsList = [
    { label: "Notice / Renewal Window", value: doc.keyTerms?.noticeWindow },
    { label: "Financial Exposure", value: doc.keyTerms?.financialExposure },
    { label: "Liability Cap", value: doc.keyTerms?.liabilityCap },
    { label: "Dispute Resolution", value: doc.keyTerms?.disputeMethod },
  ];

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Document Vault
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={startEditing}>
            <Edit3 className="h-3.5 w-3.5" />
            Edit Details & Status
          </Button>

          {confirmDelete ? (
            <div className="flex items-center gap-1.5">
              <Button
                size="sm"
                variant="danger"
                loading={deleting}
                onClick={handleDelete}
              >
                Confirm Delete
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
            >
              <Trash2 className="h-3.5 w-3.5 text-rose-600" />
              Delete
            </Button>
          )}
        </div>
      </div>

      {/* Inline Metadata Editor */}
      {editing && (
        <Card className="border-slate-300">
          <CardHeader className="bg-slate-50 rounded-t-2xl">
            <h2 className="text-sm font-bold text-slate-900">
              Update Document Metadata & Review Status
            </h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.title}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, title: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={editForm.category}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, category: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {DOCUMENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Review Status
                  </label>
                  <select
                    value={editForm.status}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, status: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Counterparty
                  </label>
                  <input
                    type="text"
                    value={editForm.counterparty}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        counterparty: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Personal Notes
                  </label>
                  <input
                    type="text"
                    value={editForm.notes}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, notes: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="ghost" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="accent" loading={savingEdit}>
                  <Save className="h-4 w-4" />
                  Save Changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Executive Summary & Risk Header */}
      <Card>
        <CardContent className="p-6 space-y-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <CategoryBadge category={doc.category} />
                <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  {doc.status}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  <Sparkles className="h-3 w-3 text-emerald-600" />
                  {doc.analysisEngine === "gemini"
                    ? "Google Gemini AI"
                    : "ClaimCheck AI Engine"}
                </span>
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                {doc.title}
              </h1>
              <p className="text-sm text-slate-500">
                Counterparty:{" "}
                <strong className="text-slate-700">{doc.counterparty}</strong>
              </p>
            </div>

            <div className="w-full md:w-64 shrink-0 rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Overall Verdict
                </span>
                <RiskBadge level={doc.riskLevel} />
              </div>
              <RiskMeter score={doc.riskScore} level={doc.riskLevel} />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">
              Plain-English Executive Summary
            </p>
            <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
              {doc.summary}
            </p>
            {doc.notes && (
              <p className="mt-2.5 pt-2.5 border-t border-slate-200 text-xs text-slate-600">
                <strong className="text-slate-800">Your Note:</strong> {doc.notes}
              </p>
            )}
          </div>

          {/* Key Terms Extracted */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {keyTermsList.map((term) => (
              <div
                key={term.label}
                className="rounded-xl border border-slate-200 bg-white p-3.5"
              >
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                  {term.label}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {term.value || "Not specified"}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Flagged Clauses & Raw Text */}
        <div className="space-y-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Flagged Clauses & Red Flags ({doc.redFlags?.length || 0})
            </h2>
            <span className="text-xs text-slate-500">
              Click “Draft Negotiation Email” on any clause
            </span>
          </div>

          <ClauseFlagList
            redFlags={doc.redFlags}
            onDraftEmail={handleDraftEmail}
          />

          {/* Collapsible Source Text */}
          <Card>
            <button
              type="button"
              onClick={() => setShowRawText((prev) => !prev)}
              className="flex w-full items-center justify-between px-5 py-4 text-left cursor-pointer hover:bg-slate-50 rounded-2xl"
            >
              <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-800">
                <FileText className="h-4 w-4 text-slate-500" />
                View Original Agreement Text
              </span>
              {showRawText ? (
                <ChevronUp className="h-4 w-4 text-slate-500" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-500" />
              )}
            </button>
            {showRawText && (
              <CardContent className="border-t border-slate-100">
                <pre className="max-h-96 overflow-y-auto whitespace-pre-wrap rounded-xl bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-700">
                  {doc.rawText}
                </pre>
              </CardContent>
            )}
          </Card>
        </div>

        {/* Right: Action Checklist & Document-Grounded AI Assistant */}
        <div className="space-y-6 lg:col-span-5">
          <ActionChecklist docId={doc.id} checklist={doc.checklist} />
          <ClauseAssistant
            document={doc}
            externalLoading={emailDraftLoading}
            externalError={emailDraftError}
            externalResult={emailDraftResult}
          />
        </div>
      </div>
    </div>
  );
}
