"use client";

import { useState } from "react";
import { Check, Copy, Mail, Send, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import AlertBanner from "@/components/ui/AlertBanner";

const PRESET_QUESTIONS = [
  "What is the single worst hidden trap if I sign this as-is?",
  "How much notice do I need to cancel without getting charged?",
  "What happens if there is a dispute or early termination?",
];

export default function ClauseAssistant({
  document,
  externalLoading = false,
  externalError = "",
  externalResult = null,
}) {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [localResult, setLocalResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const activeResult = localResult || externalResult;
  const isLoading = loading || externalLoading;
  const activeError = error || externalError;

  async function runAssistant({ mode = "qa", customQuestion = "", flag = null }) {
    setLoading(true);
    setError("");
    setCopied(false);

    try {
      const res = await fetch("/api/qa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: document.id,
          document,
          mode,
          question: customQuestion || question,
          clauseTitle: flag?.title || "",
          clauseExcerpt: flag?.excerpt || "",
          counterSuggestion: flag?.counterSuggestion || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not generate guidance");
      }
      setLocalResult({
        mode,
        heading:
          mode === "negotiation-email"
            ? `Negotiation Email Draft: ${flag?.title || "Contract Revision"}`
            : `Answer: ${customQuestion || question}`,
        answer: data.answer,
        engine: data.engine,
      });
    } catch (err) {
      setError(err.message || "AI assistant request failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopyAnswer() {
    if (!activeResult?.answer) return;
    try {
      await navigator.clipboard.writeText(activeResult.answer);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  }

  function handleAskSubmit(e) {
    e.preventDefault();
    if (question.trim().length < 5) {
      setError("Please enter a clear question (at least 5 characters).");
      return;
    }
    runAssistant({ mode: "qa", customQuestion: question });
  }

  return (
    <Card>
      <CardHeader className="bg-slate-900 text-white rounded-t-2xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-400" />
            <h3 className="text-base font-bold">
              Clause Q&A & Negotiation Drafter
            </h3>
          </div>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200">
            Document-Grounded AI
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-300">
          Ask about any obligation in this contract or draft a polite revision email.
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Preset Question Pills */}
        <div className="flex flex-wrap gap-1.5">
          {PRESET_QUESTIONS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setQuestion(preset);
                runAssistant({ mode: "qa", customQuestion: preset });
              }}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer text-left"
            >
              {preset}
            </button>
          ))}
        </div>

        {/* Question Form */}
        <form onSubmit={handleAskSubmit} className="space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                if (error) setError("");
              }}
              placeholder="Ask about deposits, termination fees, IP rights..."
              className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
            />
            <Button type="submit" variant="accent" loading={isLoading}>
              <Send className="h-4 w-4" />
              Ask AI
            </Button>
          </div>

          {document.redFlags?.length > 0 && (
            <Button
              size="sm"
              variant="secondary"
              loading={isLoading}
              onClick={() =>
                runAssistant({
                  mode: "negotiation-email",
                  flag: document.redFlags[0],
                })
              }
            >
              <Mail className="h-3.5 w-3.5" />
              Draft Email for Top Risk ({document.redFlags[0].title})
            </Button>
          )}
        </form>

        {activeError && <AlertBanner tone="error" message={activeError} />}

        {activeResult && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-slate-800">{activeResult.heading}</p>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium text-slate-500">
                  {activeResult.engine === "gemini" ? "Gemini AI" : "Preview Engine"}
                </span>
                <Button size="sm" variant="secondary" onClick={handleCopyAnswer}>
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </Button>
              </div>
            </div>
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800">
              {activeResult.answer}
            </pre>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
