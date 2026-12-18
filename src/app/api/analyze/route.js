import { NextResponse } from "next/server";
import { analyzeContract } from "@/lib/analyzer";
import { createDocument } from "@/lib/storage";

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      title = "",
      category = "Other",
      counterparty = "",
      contractText = "",
      notes = "",
      save = true,
    } = body || {};

    if (!title.trim()) {
      return NextResponse.json(
        { error: "Please provide a document title." },
        { status: 400 }
      );
    }

    if (contractText.trim().length < 40) {
      return NextResponse.json(
        { error: "Please paste at least 40 characters of contract text to analyze." },
        { status: 400 }
      );
    }

    const analysis = await analyzeContract({
      title: title.trim(),
      category,
      counterparty: counterparty.trim(),
      contractText,
    });

    if (!save) {
      return NextResponse.json({ analysis });
    }

    const document = await createDocument({
      title: title.trim(),
      category,
      counterparty: counterparty.trim() || "Not specified",
      notes,
      rawText: contractText,
      status: analysis.riskLevel === "High" ? "Needs Negotiation" : "In Review",
      ...analysis,
    });

    return NextResponse.json({ document, analysis }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Contract analysis failed" },
      { status: 500 }
    );
  }
}
