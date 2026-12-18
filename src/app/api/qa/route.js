import { NextResponse } from "next/server";
import { answerClauseQuestion } from "@/lib/analyzer";
import { getDocumentById } from "@/lib/storage";

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      documentId,
      document: inlineDoc,
      question = "",
      clauseTitle = "",
      clauseExcerpt = "",
      counterSuggestion = "",
      mode = "qa",
    } = body || {};

    const doc = inlineDoc || (documentId ? await getDocumentById(documentId) : null);
    if (!doc) {
      return NextResponse.json({ error: "Document not found for Q&A." }, { status: 404 });
    }

    if (mode === "qa" && !question.trim()) {
      return NextResponse.json(
        { error: "Please enter a question about this contract." },
        { status: 400 }
      );
    }

    const result = await answerClauseQuestion({
      document: doc,
      question: question.trim(),
      clauseTitle,
      clauseExcerpt,
      counterSuggestion,
      mode,
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to generate clause guidance" },
      { status: 500 }
    );
  }
}
