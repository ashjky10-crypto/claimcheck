"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  Sparkles,
  Upload,
  Wand2,
} from "lucide-react";
import { DOCUMENT_CATEGORIES, SAMPLE_CONTRACTS } from "@/lib/sampleContracts";
import { useDocuments } from "@/context/DocumentsContext";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import AlertBanner from "@/components/ui/AlertBanner";

const INITIAL_FORM = {
  title: "",
  category: "Lease",
  counterparty: "",
  notes: "",
  contractText: "",
};

export default function AnalyzeForm({ prefillClause = "" }) {
  const router = useRouter();
  const { analyzeAndSaveDocument, geminiConfigured } = useDocuments();

  const [form, setForm] = useState({
    ...INITIAL_FORM,
    contractText: prefillClause,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function handleLoadSample(sample) {
    setForm({
      title: sample.title,
      category: sample.category,
      counterparty: sample.counterparty,
      notes: "Loaded sample contract for risk inspection.",
      contractText: sample.text,
    });
    setUploadedFileName("");
    setErrors({});
    setApiError("");
  }

  function handleFileUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const maxBytes = 250 * 1024;
    if (file.size > maxBytes) {
      setApiError("Please upload a text/markdown contract file under 250 KB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      setUploadedFileName(file.name);
      setForm((prev) => ({
        ...prev,
        title: prev.title || file.name.replace(/\.[^/.]+$/, ""),
        contractText: content,
      }));
      setErrors((prev) => ({ ...prev, contractText: undefined }));
      setApiError("");
    };
    reader.onerror = () => {
      setApiError("Could not read the selected file.");
    };
    reader.readAsText(file);
  }

  function validateForm() {
    const nextErrors = {};
    if (!form.title.trim()) {
      nextErrors.title = "Document title is required.";
    } else if (form.title.trim().length < 3) {
      nextErrors.title = "Title should be at least 3 characters.";
    }

    if (!form.counterparty.trim()) {
      nextErrors.counterparty = "Enter the landlord, client, or vendor name.";
    }

    if (form.contractText.trim().length < 40) {
      nextErrors.contractText =
        "Paste at least 40 characters of contract text so the analyzer has enough context.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setApiError("");
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const created = await analyzeAndSaveDocument(form);
      router.push(`/documents/${created.id}`);
    } catch (err) {
      setApiError(err.message || "Failed to analyze contract.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {!geminiConfigured && (
        <AlertBanner
          tone="warning"
          title="Heuristic Preview Engine Active"
          message="No GEMINI_API_KEY is set in .env.local yet, so ClaimCheck will use its built-in rule-based contract scanner. Add your Gemini key anytime to enable live LLM clause extraction."
        />
      )}

      {/* Quick Sample Loader */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/70 rounded-t-2xl">
          <div className="flex items-center gap-2">
            <Wand2 className="h-4 w-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Instant Test Samples
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Load a realistic trap-heavy agreement in one click
          </span>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2.5">
          {SAMPLE_CONTRACTS.map((sample) => (
            <Button
              key={sample.id}
              variant="secondary"
              size="sm"
              onClick={() => handleLoadSample(sample)}
            >
              <FileText className="h-3.5 w-3.5 text-slate-500" />
              {sample.label}
            </Button>
          ))}
        </CardContent>
      </Card>

      {/* Main Controlled Form */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-bold text-slate-900">
            Contract Details & Fine Print
          </h2>
          <p className="text-sm text-slate-500">
            Paste clauses or upload a <code>.txt</code> / <code>.md</code> agreement to scan for hidden risks.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {apiError && <AlertBanner tone="error" message={apiError} />}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="doc-title"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Document Title <span className="text-rose-500">*</span>
                </label>
                <input
                  id="doc-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="e.g., Sunset Ridge Apartment Lease 2027"
                  className={`w-full rounded-lg border px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                    errors.title
                      ? "border-rose-400 focus:ring-rose-200"
                      : "border-slate-300 focus:border-slate-900 focus:ring-slate-200"
                  }`}
                />
                {errors.title && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.title}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="doc-category"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Category
                </label>
                <select
                  id="doc-category"
                  value={form.category}
                  onChange={(e) => updateField("category", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
                >
                  {DOCUMENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="doc-counterparty"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Counterparty / Company <span className="text-rose-500">*</span>
                </label>
                <input
                  id="doc-counterparty"
                  type="text"
                  value={form.counterparty}
                  onChange={(e) => updateField("counterparty", e.target.value)}
                  placeholder="e.g., Oakridge Property Management LLC"
                  className={`w-full rounded-lg border px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                    errors.counterparty
                      ? "border-rose-400 focus:ring-rose-200"
                      : "border-slate-300 focus:border-slate-900 focus:ring-slate-200"
                  }`}
                />
                {errors.counterparty && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.counterparty}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="doc-notes"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Personal Context / Goal (Optional)
                </label>
                <input
                  id="doc-notes"
                  type="text"
                  value={form.notes}
                  onChange={(e) => updateField("notes", e.target.value)}
                  placeholder="e.g., Want to protect my reusable React starter code"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
                />
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="doc-text"
                  className="text-sm font-semibold text-slate-800"
                >
                  Contract or Fine-Print Text <span className="text-rose-500">*</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadedFileName || "Upload .txt / .md"}</span>
                  <input
                    type="file"
                    accept=".txt,.md,.csv,text/plain"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              <textarea
                id="doc-text"
                rows={11}
                value={form.contractText}
                onChange={(e) => updateField("contractText", e.target.value)}
                placeholder="Paste the lease clauses, freelance agreement, SaaS terms, or offer letter here..."
                className={`w-full rounded-xl border p-3.5 font-mono text-xs sm:text-sm leading-relaxed text-slate-900 focus:outline-none focus:ring-2 ${
                  errors.contractText
                    ? "border-rose-400 focus:ring-rose-200"
                    : "border-slate-300 focus:border-slate-900 focus:ring-slate-200"
                }`}
              />

              <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                {errors.contractText ? (
                  <span className="font-medium text-rose-600">
                    {errors.contractText}
                  </span>
                ) : (
                  <span>Minimum 40 characters required</span>
                )}
                <span>{form.contractText.length.toLocaleString()} characters</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <Button
                variant="ghost"
                onClick={() => {
                  setForm(INITIAL_FORM);
                  setErrors({});
                  setApiError("");
                  setUploadedFileName("");
                }}
              >
                Clear Form
              </Button>
              <Button type="submit" variant="accent" size="lg" loading={submitting}>
                <Sparkles className="h-4 w-4" />
                {submitting ? "Analyzing Risks..." : "Run AI Risk Scan & Save"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
