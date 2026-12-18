import { NextResponse } from "next/server";
import { createDocument, listDocuments } from "@/lib/storage";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "All";
    const riskLevel = searchParams.get("riskLevel") || "All";

    const documents = await listDocuments({ search, category, riskLevel });
    return NextResponse.json({
      documents,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to load documents" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body?.title || !body?.rawText) {
      return NextResponse.json(
        { error: "Title and contract text are required." },
        { status: 400 }
      );
    }

    const document = await createDocument(body);
    return NextResponse.json({ document }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to save document" },
      { status: 500 }
    );
  }
}
