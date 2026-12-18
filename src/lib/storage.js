import { promises as fs } from "fs";
import path from "path";
import os from "os";
import { SEED_DOCUMENTS } from "./sampleContracts";

const LOCAL_DATA_DIR = path.join(process.cwd(), "data");
const LOCAL_DATA_FILE = path.join(LOCAL_DATA_DIR, "documents.json");
const TMP_DATA_FILE = path.join(os.tmpdir(), "claimcheck-documents.json");

/**
 * Resolve a writable storage file path.
 * Uses ./data/documents.json locally and falls back to os.tmpdir() on read-only serverless environments.
 */
async function resolveStoragePath() {
  try {
    await fs.mkdir(LOCAL_DATA_DIR, { recursive: true });
    // Probe write access when file does not yet exist
    try {
      await fs.access(LOCAL_DATA_FILE);
    } catch {
      await fs.writeFile(LOCAL_DATA_FILE, JSON.stringify(SEED_DOCUMENTS, null, 2), "utf8");
    }
    return LOCAL_DATA_FILE;
  } catch {
    try {
      await fs.access(TMP_DATA_FILE);
    } catch {
      await fs.writeFile(TMP_DATA_FILE, JSON.stringify(SEED_DOCUMENTS, null, 2), "utf8");
    }
    return TMP_DATA_FILE;
  }
}

async function readAll() {
  const filePath = await resolveStoragePath();
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Re-seed if corrupted
  }
  await writeAll(SEED_DOCUMENTS);
  return SEED_DOCUMENTS;
}

async function writeAll(documents) {
  const filePath = await resolveStoragePath();
  await fs.writeFile(filePath, JSON.stringify(documents, null, 2), "utf8");
}

export async function listDocuments({ search = "", category = "All", riskLevel = "All" } = {}) {
  const docs = await readAll();
  const q = search.trim().toLowerCase();

  return docs
    .filter((doc) => {
      if (category && category !== "All" && doc.category !== category) {
        return false;
      }
      if (riskLevel && riskLevel !== "All" && doc.riskLevel !== riskLevel) {
        return false;
      }
      if (q) {
        const haystack = [
          doc.title,
          doc.counterparty,
          doc.category,
          doc.summary,
          doc.notes,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

export async function getDocumentById(id) {
  const docs = await readAll();
  return docs.find((doc) => doc.id === id) || null;
}

export async function createDocument(payload) {
  const docs = await readAll();
  const now = new Date().toISOString();
  const newDoc = {
    id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: payload.title?.trim() || "Untitled Agreement",
    category: payload.category || "Other",
    counterparty: payload.counterparty?.trim() || "Not specified",
    status: payload.status || "Needs Negotiation",
    notes: payload.notes || "",
    rawText: payload.rawText || "",
    riskScore: Number(payload.riskScore ?? 45),
    riskLevel: payload.riskLevel || "Moderate",
    analysisEngine: payload.analysisEngine || "heuristic-preview",
    summary: payload.summary || "",
    keyTerms: payload.keyTerms || {
      noticeWindow: "Not specified",
      financialExposure: "Not specified",
      liabilityCap: "Not specified",
      disputeMethod: "Not specified",
    },
    redFlags: Array.isArray(payload.redFlags) ? payload.redFlags : [],
    checklist: Array.isArray(payload.checklist) ? payload.checklist : [],
    createdAt: now,
    updatedAt: now,
  };

  docs.unshift(newDoc);
  await writeAll(docs);
  return newDoc;
}

export async function updateDocument(id, updates) {
  const docs = await readAll();
  const index = docs.findIndex((doc) => doc.id === id);
  if (index === -1) return null;

  const current = docs[index];
  const updated = {
    ...current,
    ...(updates.title !== undefined ? { title: String(updates.title).trim() || current.title } : {}),
    ...(updates.category !== undefined ? { category: updates.category } : {}),
    ...(updates.counterparty !== undefined ? { counterparty: String(updates.counterparty).trim() } : {}),
    ...(updates.status !== undefined ? { status: updates.status } : {}),
    ...(updates.notes !== undefined ? { notes: String(updates.notes) } : {}),
    ...(updates.checklist !== undefined && Array.isArray(updates.checklist)
      ? { checklist: updates.checklist }
      : {}),
    updatedAt: new Date().toISOString(),
  };

  docs[index] = updated;
  await writeAll(docs);
  return updated;
}

export async function deleteDocument(id) {
  const docs = await readAll();
  const exists = docs.some((doc) => doc.id === id);
  if (!exists) return false;
  const filtered = docs.filter((doc) => doc.id !== id);
  await writeAll(filtered);
  return true;
}
