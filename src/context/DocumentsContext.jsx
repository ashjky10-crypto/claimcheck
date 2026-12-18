"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const DocumentsContext = createContext(null);

export function DocumentsProvider({ children }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [filters, setFilters] = useState({
    search: "",
    category: "All",
    riskLevel: "All",
  });
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = "info") => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  const refreshDocuments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/documents", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to fetch documents");
      }
      setDocuments(Array.isArray(data.documents) ? data.documents : []);
      setGeminiConfigured(Boolean(data.geminiConfigured));
    } catch (err) {
      setError(err.message || "Failed to load saved documents");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    fetch("/api/documents", { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Unable to fetch documents");
        }
        return data;
      })
      .then((data) => {
        if (ignore) return;
        setDocuments(Array.isArray(data.documents) ? data.documents : []);
        setGeminiConfigured(Boolean(data.geminiConfigured));
        setError(null);
      })
      .catch((err) => {
        if (ignore) return;
        setError(err.message || "Failed to load saved documents");
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const analyzeAndSaveDocument = useCallback(
    async (payload) => {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, save: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Analysis failed");
      }
      setDocuments((prev) => [data.document, ...prev]);
      showToast(
        data.document.analysisEngine === "gemini"
          ? "Analyzed with Google Gemini AI and saved."
          : "Analyzed in Heuristic Preview mode and saved.",
        "success"
      );
      return data.document;
    },
    [showToast]
  );

  const updateDocumentById = useCallback(
    async (id, updates, silent = false) => {
      const res = await fetch(`/api/documents/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update document");
      }
      setDocuments((prev) =>
        prev.map((doc) => (doc.id === id ? data.document : doc))
      );
      if (!silent) {
        showToast("Document changes saved.", "success");
      }
      return data.document;
    },
    [showToast]
  );

  const deleteDocumentById = useCallback(
    async (id) => {
      const res = await fetch(`/api/documents/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete document");
      }
      setDocuments((prev) => prev.filter((doc) => doc.id !== id));
      showToast("Document removed from vault.", "info");
      return true;
    },
    [showToast]
  );

  const toggleChecklistItem = useCallback(
    async (docId, itemId) => {
      const target = documents.find((d) => d.id === docId);
      if (!target) return null;
      const nextChecklist = (target.checklist || []).map((item) =>
        item.id === itemId ? { ...item, completed: !item.completed } : item
      );
      return updateDocumentById(docId, { checklist: nextChecklist }, true);
    },
    [documents, updateDocumentById]
  );

  const addChecklistItem = useCallback(
    async (docId, text) => {
      const target = documents.find((d) => d.id === docId);
      if (!target || !text.trim()) return null;
      const nextChecklist = [
        ...(target.checklist || []),
        {
          id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          text: text.trim(),
          completed: false,
        },
      ];
      const updated = await updateDocumentById(docId, { checklist: nextChecklist }, true);
      showToast("Action item added to checklist.", "success");
      return updated;
    },
    [documents, showToast, updateDocumentById]
  );

  const removeChecklistItem = useCallback(
    async (docId, itemId) => {
      const target = documents.find((d) => d.id === docId);
      if (!target) return null;
      const nextChecklist = (target.checklist || []).filter((item) => item.id !== itemId);
      return updateDocumentById(docId, { checklist: nextChecklist }, true);
    },
    [documents, updateDocumentById]
  );

  const filteredDocuments = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return documents.filter((doc) => {
      if (filters.category !== "All" && doc.category !== filters.category) {
        return false;
      }
      if (filters.riskLevel !== "All" && doc.riskLevel !== filters.riskLevel) {
        return false;
      }
      if (q) {
        const text = [
          doc.title,
          doc.counterparty,
          doc.category,
          doc.summary,
          doc.notes,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [documents, filters]);

  const stats = useMemo(() => {
    const totalDocs = documents.length;
    const highRiskCount = documents.filter((d) => d.riskLevel === "High").length;
    const totalFlags = documents.reduce(
      (sum, d) => sum + (Array.isArray(d.redFlags) ? d.redFlags.length : 0),
      0
    );
    const totalActions = documents.reduce(
      (sum, d) => sum + (Array.isArray(d.checklist) ? d.checklist.length : 0),
      0
    );
    const completedActions = documents.reduce(
      (sum, d) =>
        sum +
        (Array.isArray(d.checklist)
          ? d.checklist.filter((c) => c.completed).length
          : 0),
      0
    );
    const avgRiskScore =
      totalDocs > 0
        ? Math.round(
            documents.reduce((sum, d) => sum + Number(d.riskScore || 0), 0) /
              totalDocs
          )
        : 0;

    return {
      totalDocs,
      highRiskCount,
      totalFlags,
      totalActions,
      completedActions,
      avgRiskScore,
    };
  }, [documents]);

  const value = useMemo(
    () => ({
      documents,
      filteredDocuments,
      loading,
      error,
      geminiConfigured,
      filters,
      setFilters,
      stats,
      toasts,
      showToast,
      dismissToast,
      refreshDocuments,
      analyzeAndSaveDocument,
      updateDocumentById,
      deleteDocumentById,
      toggleChecklistItem,
      addChecklistItem,
      removeChecklistItem,
    }),
    [
      documents,
      filteredDocuments,
      loading,
      error,
      geminiConfigured,
      filters,
      stats,
      toasts,
      showToast,
      dismissToast,
      refreshDocuments,
      analyzeAndSaveDocument,
      updateDocumentById,
      deleteDocumentById,
      toggleChecklistItem,
      addChecklistItem,
      removeChecklistItem,
    ]
  );

  return (
    <DocumentsContext.Provider value={value}>
      {children}
    </DocumentsContext.Provider>
  );
}

export function useDocuments() {
  const ctx = useContext(DocumentsContext);
  if (!ctx) {
    throw new Error("useDocuments must be used inside a DocumentsProvider");
  }
  return ctx;
}
