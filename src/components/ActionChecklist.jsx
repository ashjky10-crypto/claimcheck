"use client";

import { useState } from "react";
import { CheckCircle2, Circle, Plus, Trash2 } from "lucide-react";
import { useDocuments } from "@/context/DocumentsContext";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import Button from "@/components/ui/Button";

export default function ActionChecklist({ docId, checklist = [] }) {
  const { toggleChecklistItem, addChecklistItem, removeChecklistItem } =
    useDocuments();
  const [newTask, setNewTask] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const completedCount = checklist.filter((item) => item.completed).length;
  const pct =
    checklist.length > 0
      ? Math.round((completedCount / checklist.length) * 100)
      : 0;

  async function handleAdd(e) {
    e.preventDefault();
    if (newTask.trim().length < 3) {
      setError("Enter at least 3 characters for a checklist item.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await addChecklistItem(docId, newTask);
      setNewTask("");
    } catch (err) {
      setError(err.message || "Could not add item.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Pre-Signing Action Checklist
          </h3>
          <p className="text-xs text-slate-500">
            Track items to negotiate or verify before signing
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
          {completedCount}/{checklist.length} ({pct}%)
        </span>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Progress Bar */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Checklist Items */}
        {checklist.length === 0 ? (
          <p className="py-3 text-sm text-slate-500">
            No action items yet. Add your first negotiation step below.
          </p>
        ) : (
          <ul className="space-y-2">
            {checklist.map((item) => (
              <li
                key={item.id}
                className="group flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5"
              >
                <button
                  type="button"
                  onClick={() => toggleChecklistItem(docId, item.id)}
                  className="flex flex-1 items-start gap-2.5 text-left cursor-pointer"
                >
                  {item.completed ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <span
                    className={`text-sm leading-snug ${
                      item.completed
                        ? "line-through text-slate-400"
                        : "text-slate-800"
                    }`}
                  >
                    {item.text}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => removeChecklistItem(docId, item.id)}
                  className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Remove checklist item"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Add Item Form */}
        <form onSubmit={handleAdd} className="space-y-2 pt-2 border-t border-slate-100">
          <div className="flex gap-2">
            <input
              type="text"
              value={newTask}
              onChange={(e) => {
                setNewTask(e.target.value);
                if (error) setError("");
              }}
              placeholder="Add custom follow-up action..."
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
            />
            <Button type="submit" size="md" variant="primary" loading={saving}>
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>
          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
        </form>
      </CardContent>
    </Card>
  );
}
