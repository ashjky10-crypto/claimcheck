/**
 * AI Contract Analysis & Clause Negotiation Engine.
 * Calls Google Gemini API server-side using process.env.GEMINI_API_KEY.
 * Falls back cleanly to a deterministic domain-specific analyzer if no API key is configured.
 */

const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

function getGeminiEndpoint(model = DEFAULT_MODEL) {
  return `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;
}

function clampRiskScore(score) {
  const num = Number(score);
  if (Number.isNaN(num)) return 50;
  return Math.max(5, Math.min(98, Math.round(num)));
}

function deriveRiskLevel(score) {
  if (score >= 70) return "High";
  if (score >= 40) return "Moderate";
  return "Low";
}

function extractJsonBlock(rawText) {
  if (!rawText) return null;
  const trimmed = rawText.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced?.[1]) {
      try {
        return JSON.parse(fenced[1].trim());
      } catch {
        return null;
      }
    }
    const firstBrace = trimmed.indexOf("{");
    const lastBrace = trimmed.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

/**
 * Deterministic rule-based contract analyzer used when GEMINI_API_KEY is unset
 * or as a resilient fallback if the upstream AI request fails.
 */
function analyzeContractHeuristic({ title, category, counterparty, contractText }) {
  const text = contractText || "";
  const lower = text.toLowerCase();

  const rules = [
    {
      id: "auto-renewal",
      pattern: /(auto(?:matic(?:ally)?)?[\s-]?renew|certified mail|90\s*days?\s*prior|60\s*days?\s*before)/i,
      title: "Restrictive Auto-Renewal or Long Cancellation Window",
      severity: "high",
      weight: 22,
      explanation:
        "This clause locks you into an automatic renewal unless you cancel far in advance or via a high-friction method.",
      counterSuggestion:
        "Request a 30-day email cancellation window and switch renewal to month-to-month or require a 45-day written reminder.",
    },
    {
      id: "liability-waiver",
      pattern: /(waives?\s+all\s+claims|unlimited\s+indemnif|no\s+cap\s+on|indemnify,\s*defend|even\s+if\s+caused\s+by.*negligence|capped\s+at\s+\$?100)/i,
      title: "Asymmetric Liability Waiver or Uncapped Indemnification",
      severity: "high",
      weight: 24,
      explanation:
        "Shifts disproportionate financial risk onto you—either waiving the other party's negligence or exposing you to unlimited damages.",
      counterSuggestion:
        "Cap liability mutually at total fees paid under the contract and strike any waiver for the other party's negligence.",
    },
    {
      id: "ip-overreach",
      pattern: /(work\s+made\s+for\s+hire|pre-existing\s+tools|reusable\s+code|irrevocably\s+assigned|train\s+and\s+improve.*models)/i,
      title: "Overbroad Intellectual Property or Data Rights Grab",
      severity: "high",
      weight: 20,
      explanation:
        "Captures rights to your pre-existing reusable tools/templates or grants perpetual rights to train AI models on your private files.",
      counterSuggestion:
        "Add a Background IP carve-out protecting pre-existing assets, or add an explicit opt-out from AI model training.",
    },
    {
      id: "non-compete",
      pattern: /(non-compete|shall\s+not\s+provide.*services|exclusivity|twenty-four\s*\(24\)\s*months)/i,
      title: "Broad Non-Compete or Post-Contract Restriction",
      severity: "high",
      weight: 18,
      explanation:
        "Restricts your ability to earn a living or take future clients in your primary industry after the engagement ends.",
      counterSuggestion:
        "Remove the non-compete entirely and replace with a narrow confidentiality clause.",
    },
    {
      id: "arbitration",
      pattern: /(binding\s+(?:individual\s+)?arbitration|waives?\s+the\s+right\s+to.*class\s+action|recover\s+attorney)/i,
      title: "Mandatory Arbitration & Class-Action Waiver",
      severity: "medium",
      weight: 12,
      explanation:
        "Prevents you from taking disputes to small claims or public court and waives fee recovery even if you win.",
      counterSuggestion:
        "Preserve small-claims court eligibility and allow the prevailing party to recover reasonable legal costs.",
    },
    {
      id: "payment-trap",
      pattern: /(net-?90|ninety\s*\(90\)\s*days|withhold\s+any\s+payment|non-refundable|wear-and-tear|early\s+termination|re-letting\s+penalty)/i,
      title: "Delayed Payment Terms, Non-Refundable Fees, or Heavy Penalties",
      severity: "medium",
      weight: 14,
      explanation:
        "Creates cash-flow exposure, turns deposits into sunk fees, or imposes steep penalties if circumstances change.",
      counterSuggestion:
        "Ask for Net-15/Net-30 payment, objective acceptance criteria, and removal of non-refundable or wear-and-tear fees.",
    },
    {
      id: "entry-or-deletion",
      pattern: /(enter\s+the\s+premises.*without\s+prior\s+notice|deleted\s+within\s+48\s*hours|without\s+guaranteed\s+export|modify\s+these\s+terms.*at\s+any\s+time)/i,
      title: "Unilateral Changes, Unannounced Entry, or Short Data Retention",
      severity: "medium",
      weight: 11,
      explanation:
        "Gives the counterparty unilateral power to enter premises, change terms mid-contract, or purge your data rapidly.",
      counterSuggestion:
        "Require at least 24–48 hours advance notice for entry, 30 days notice for term updates, or a 30-day data export window.",
    },
  ];

  const redFlags = [];
  let score = 18;

  for (const rule of rules) {
    const match = text.match(rule.pattern);
    if (match) {
      score += rule.weight;
      const matchIndex = match.index ?? 0;
      const start = Math.max(0, matchIndex - 55);
      const end = Math.min(text.length, matchIndex + match[0].length + 115);
      const excerpt = text.slice(start, end).replace(/\s+/g, " ").trim();

      redFlags.push({
        id: `rf-${rule.id}`,
        title: rule.title,
        severity: rule.severity,
        excerpt: `${start > 0 ? "..." : ""}${excerpt}${end < text.length ? "..." : ""}`,
        explanation: rule.explanation,
        counterSuggestion: rule.counterSuggestion,
      });
    }
  }

  if (redFlags.length === 0) {
    redFlags.push({
      id: "rf-baseline-review",
      title: "Standard Terms Baseline Check",
      severity: "low",
      excerpt: text.slice(0, 180).replace(/\s+/g, " ").trim() + (text.length > 180 ? "..." : ""),
      explanation:
        "No severe trap patterns were detected in the pasted text, though you should always verify cancellation deadlines, total fees, and dispute venue.",
      counterSuggestion:
        "Confirm in writing how renewal notice works and keep a signed copy of all exhibits.",
    });
  }

  const finalScore = clampRiskScore(score);
  const riskLevel = deriveRiskLevel(finalScore);

  const noticeMatch = text.match(/(\d{1,3}\s*(?:days?|hours?|months?)\s*(?:prior|before|notice))/i);
  const moneyMatch = text.match(/\$[\d,]+(?:\.\d{2})?(?:\s*\/\s*(?:month|year))?/i);

  const keyTerms = {
    noticeWindow: noticeMatch ? noticeMatch[1] : lower.includes("immediate") ? "Immediate / no notice" : "Not explicitly stated",
    financialExposure: moneyMatch ? `Mentions ${moneyMatch[0]} (verify caps & fees)` : "Check payment & penalty schedule",
    liabilityCap: lower.includes("unlimited") || lower.includes("no cap")
      ? "Uncapped exposure detected"
      : lower.includes("capped at")
      ? "Vendor liability capped"
      : "Not clearly capped",
    disputeMethod: lower.includes("arbitration")
      ? "Binding arbitration clause present"
      : lower.includes("governing law")
      ? "Governing law specified"
      : "Dispute venue unclear",
  };

  const checklist = redFlags.slice(0, 4).map((flag, idx) => ({
    id: `chk-${Date.now()}-${idx}`,
    text: `Address "${flag.title}": ${flag.counterSuggestion}`,
    completed: false,
  }));

  checklist.push({
    id: `chk-${Date.now()}-final`,
    text: `Save signed copy and archive correspondence with ${counterparty || "counterparty"}`,
    completed: false,
  });

  const highCount = redFlags.filter((f) => f.severity === "high").length;
  const summary = `Reviewed "${title || "Document"}" (${category || "Agreement"}) from ${
    counterparty || "the counterparty"
  }. Detected ${redFlags.length} notable clause${redFlags.length === 1 ? "" : "s"} (${highCount} high-severity) resulting in a ${riskLevel.toLowerCase()} overall risk score of ${finalScore}/100.`;

  return {
    riskScore: finalScore,
    riskLevel,
    summary,
    keyTerms,
    redFlags,
    checklist,
    analysisEngine: "heuristic-preview",
  };
}

/**
 * Analyze a contract using Google Gemini API when GEMINI_API_KEY is available,
 * otherwise fall back cleanly to the deterministic heuristic analyzer.
 */
export async function analyzeContract({ title, category, counterparty, contractText }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return analyzeContractHeuristic({ title, category, counterparty, contractText });
  }

  const prompt = `You are ClaimCheck, a consumer & freelancer contract clarity analyst (not giving formal legal advice, but explaining fine-print risks clearly in plain English).

Analyze the following ${category || "contract"} document titled "${title || "Untitled"}" from "${
    counterparty || "Counterparty"
  }".

Return ONLY valid JSON matching this exact schema:
{
  "riskScore": <integer 0-100 where higher means riskier for the signer>,
  "riskLevel": "<Low | Moderate | High>",
  "summary": "<2-3 sentence plain-English executive summary>",
  "keyTerms": {
    "noticeWindow": "<short phrase>",
    "financialExposure": "<short phrase>",
    "liabilityCap": "<short phrase>",
    "disputeMethod": "<short phrase>"
  },
  "redFlags": [
    {
      "id": "<short-id>",
      "title": "<concise clause risk title>",
      "severity": "<high | medium | low>",
      "excerpt": "<exact short quote from the contract>",
      "explanation": "<1-2 sentence plain-English explanation of why this harms the signer>",
      "counterSuggestion": "<specific, practical edit or clause to ask for>"
    }
  ],
  "checklist": [
    {
      "id": "<short-id>",
      "text": "<concrete pre-signing action item>",
      "completed": false
    }
  ]
}

Limit redFlags to the 2-6 most impactful clauses and checklist to 3-5 concrete actions.

CONTRACT TEXT:
"""
${contractText.slice(0, 18000)}
"""`;

  try {
    const response = await fetch(getGeminiEndpoint(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API returned status ${response.status}`);
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    const parsed = extractJsonBlock(rawText);

    if (!parsed || !Array.isArray(parsed.redFlags)) {
      throw new Error("Invalid structured JSON from Gemini");
    }

    const riskScore = clampRiskScore(parsed.riskScore);
    const riskLevel = ["Low", "Moderate", "High"].includes(parsed.riskLevel)
      ? parsed.riskLevel
      : deriveRiskLevel(riskScore);

    return {
      riskScore,
      riskLevel,
      summary: parsed.summary || "Analysis completed.",
      keyTerms: {
        noticeWindow: parsed.keyTerms?.noticeWindow || "Not specified",
        financialExposure: parsed.keyTerms?.financialExposure || "Not specified",
        liabilityCap: parsed.keyTerms?.liabilityCap || "Not specified",
        disputeMethod: parsed.keyTerms?.disputeMethod || "Not specified",
      },
      redFlags: parsed.redFlags.map((flag, i) => ({
        id: flag.id || `rf-${Date.now()}-${i}`,
        title: flag.title || "Flagged Clause",
        severity: ["high", "medium", "low"].includes(flag.severity) ? flag.severity : "medium",
        excerpt: flag.excerpt || "",
        explanation: flag.explanation || "",
        counterSuggestion: flag.counterSuggestion || "",
      })),
      checklist: Array.isArray(parsed.checklist)
        ? parsed.checklist.map((item, i) => ({
            id: item.id || `chk-${Date.now()}-${i}`,
            text: item.text || "Verify clause before signing",
            completed: Boolean(item.completed),
          }))
        : [],
      analysisEngine: "gemini",
    };
  } catch (err) {
    console.warn("Gemini analysis fallback triggered:", err.message);
    return analyzeContractHeuristic({ title, category, counterparty, contractText });
  }
}

function answerQuestionHeuristic({ document, question, clauseTitle, counterSuggestion, mode }) {
  if (mode === "negotiation-email") {
    const targetTitle = clauseTitle || document?.redFlags?.[0]?.title || "Key Contract Terms";
    const ask =
      counterSuggestion ||
      document?.redFlags?.[0]?.counterSuggestion ||
      "clarify the notice window and cap mutual liability.";

    return {
      answer: `Subject: Quick Question on ${document?.title || "Agreement"} — ${targetTitle}

Hi ${document?.counterparty || "Team"},

Thank you for sending over the ${document?.title || "agreement"}. I'm excited to move forward!

While reviewing the terms, I noticed the section regarding "${targetTitle}". Before I sign, would you be open to a small adjustment so we both have clear, balanced expectations? Specifically, I'd like to propose:

• ${ask}

Please let me know if that works on your end, or if you'd prefer I send over the exact redline wording.

Best regards,
[Your Name]`,
      engine: "heuristic-preview",
    };
  }

  const q = (question || "").toLowerCase();
  const matchingFlags = (document?.redFlags || []).filter(
    (flag) =>
      flag.title.toLowerCase().includes(q) ||
      flag.explanation.toLowerCase().includes(q) ||
      q.split(/\s+/).some((word) => word.length > 3 && (flag.excerpt + " " + flag.title).toLowerCase().includes(word))
  );

  if (matchingFlags.length > 0) {
    const top = matchingFlags[0];
    return {
      answer: `Based on "${document?.title}", the most relevant section is "${top.title}" (${top.severity} severity).\n\nWhat it means: ${top.explanation}\n\nWhat to request instead: ${top.counterSuggestion}`,
      engine: "heuristic-preview",
    };
  }

  return {
    answer: `For "${document?.title}" (Risk Score: ${document?.riskScore}/100): ${document?.summary}\n\nKey terms snapshot — Notice: ${document?.keyTerms?.noticeWindow}; Liability: ${document?.keyTerms?.liabilityCap}; Exposure: ${document?.keyTerms?.financialExposure}. Note: Add GEMINI_API_KEY in .env.local for deep custom clause Q&A.`,
    engine: "heuristic-preview",
  };
}

/**
 * Contextual Q&A or Negotiation Email Generator grounded in a specific saved document.
 */
export async function answerClauseQuestion({
  document,
  question,
  clauseTitle = "",
  clauseExcerpt = "",
  counterSuggestion = "",
  mode = "qa",
}) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return answerQuestionHeuristic({ document, question, clauseTitle, counterSuggestion, mode });
  }

  const taskInstruction =
    mode === "negotiation-email"
      ? `Draft a polite, concise, ready-to-send negotiation email to "${
          document.counterparty || "the counterparty"
        }" asking to revise the clause "${clauseTitle}" (Excerpt: "${clauseExcerpt}"). Incorporate this suggested fix: "${counterSuggestion}".`
      : `Answer the user's question concisely in plain English based strictly on the contract text below. Highlight practical risks and what to ask for before signing. Question: "${question}"`;

  const prompt = `You are ClaimCheck, a plain-English contract clarity assistant (always include a brief note that this is informational clarity, not formal legal representation, only when appropriate—keep answers practical and concise).

DOCUMENT: ${document.title} (${document.category})
COUNTERPARTY: ${document.counterparty}
CONTRACT TEXT:
"""
${(document.rawText || document.summary || "").slice(0, 14000)}
"""

TASK:
${taskInstruction}`;

  try {
    const response = await fetch(getGeminiEndpoint(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.35 },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini Q&A returned status ${response.status}`);
    }

    const data = await response.json();
    const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!answer) {
      throw new Error("Empty Gemini response");
    }

    return { answer, engine: "gemini" };
  } catch (err) {
    console.warn("Gemini Q&A fallback triggered:", err.message);
    return answerQuestionHeuristic({ document, question, clauseTitle, counterSuggestion, mode });
  }
}
