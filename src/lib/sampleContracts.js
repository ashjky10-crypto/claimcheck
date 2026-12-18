/**
 * Realistic sample contracts and initial seed documents for ClaimCheck.
 * Helps users test the analyzer immediately without hunting for a PDF.
 */

export const DOCUMENT_CATEGORIES = [
  "Lease",
  "Freelance",
  "SaaS / Terms",
  "Employment",
  "Other",
];

export const SAMPLE_CONTRACTS = [
  {
    id: "sample-lease",
    label: "Apartment Lease (Trap-Heavy)",
    title: "Oakridge Residential Lease Agreement",
    category: "Lease",
    counterparty: "Oakridge Property Management LLC",
    text: `RESIDENTIAL LEASE AGREEMENT
Landlord: Oakridge Property Management LLC ("Landlord")
Tenant: Prospective Resident ("Tenant")
Premises: Unit 4B, 210 Oakridge Avenue
Term: 12 months commencing on the Move-In Date at $2,150/month.

1. AUTOMATIC RENEWAL: Unless Tenant delivers written notice via certified mail at least ninety (90) days prior to the expiration of the Initial Term, this Lease shall automatically renew for an additional twelve (12) month term at a rental rate increased by up to 12% at Landlord's sole discretion.
2. SECURITY DEPOSIT & NON-REFUNDABLE FEES: Upon signing, Tenant shall pay a Security Deposit of $4,300 plus a mandatory non-refundable "Turnover & Administrative Fee" of $450. Landlord may deduct general wear-and-tear painting and carpet steam cleaning from the Security Deposit regardless of condition.
3. EARLY TERMINATION: In the event Tenant vacates early for any reason, Tenant remains liable for all remaining rent through the end of the term plus a $1,500 re-letting penalty, with no obligation on Landlord to mitigate damages.
4. LANDLORD ENTRY & LIABILITY WAIVER: Landlord or its agents may enter the Premises at any time without prior notice for inspection or showings. Tenant waives all claims against Landlord for property damage, water leaks, mold, or personal injury, even if caused by Landlord's negligence.
5. DISPUTE RESOLUTION: All disputes shall be resolved exclusively by binding individual arbitration in a forum selected by Landlord, and Tenant waives the right to participate in any class action or recover attorney's fees even if Tenant prevails.`,
  },
  {
    id: "sample-freelance",
    label: "Freelance MSA (IP & Payment Risk)",
    title: "Apex Digital Independent Contractor Agreement",
    category: "Freelance",
    counterparty: "Apex Digital Ventures Inc.",
    text: `INDEPENDENT CONTRACTOR SERVICES AGREEMENT
Client: Apex Digital Ventures Inc. ("Client")
Contractor: Independent Designer/Developer ("Contractor")

1. PAYMENT TERMS: Client shall pay Contractor undisputed invoices within ninety (90) days of receipt (Net-90). Client may withhold any payment indefinitely if Client subjectively deems deliverables unsatisfactory, without a defined cure period.
2. INTELLECTUAL PROPERTY & BACKGROUND TOOLS: All work product, concepts, reusable code libraries, design systems, and pre-existing tools conceived or utilized by Contractor during the engagement shall be deemed "work made for hire" and irrevocably assigned to Client worldwide in perpetuity.
3. UNLIMITED INDEMNIFICATION: Contractor agrees to indemnify, defend, and hold harmless Client from any and all claims, damages, lost profits, and legal fees arising out of Contractor's services, with no cap on Contractor's total liability.
4. NON-COMPETE & EXCLUSIVITY: During the term and for twenty-four (24) months thereafter, Contractor shall not provide design, software, or consulting services to any business in the SaaS, fintech, or e-commerce sectors globally.
5. TERMINATION FOR CONVENIENCE: Client may terminate this Agreement immediately without notice or kill fee, and shall owe payment only for milestones formally accepted in writing prior to termination.`,
  },
  {
    id: "sample-saas",
    label: "SaaS Subscription & Vendor Terms",
    title: "CloudPulse Annual Team Subscription Terms",
    category: "SaaS / Terms",
    counterparty: "CloudPulse Analytics Corp.",
    text: `MASTER SUBSCRIPTION AGREEMENT
Provider: CloudPulse Analytics Corp. ("Provider")
Customer: Team Account Holder ("Customer")

1. SUBSCRIPTION & AUTO-RENEWAL: Subscriptions bill annually upfront at $3,600/year and automatically renew for successive 12-month periods unless cancelled at least sixty (60) days before the renewal date via a live phone call with an account representative.
2. PRICE INCREASES & MODIFICATIONS: Provider may modify these Terms or increase subscription pricing at any time upon 15 days email notice, and continued use constitutes binding acceptance without right to a prorated refund.
3. CUSTOMER DATA & AI TRAINING LICENSE: Customer grants Provider a perpetual, royalty-free, worldwide license to host, analyze, and use Customer Data and uploaded workspace files to train and improve Provider's machine learning models.
4. LIMITATION OF LIABILITY: Provider provides the service "AS IS" with no uptime SLA. Provider's aggregate liability is capped at $100, while Customer's indemnification obligations are uncapped.
5. DATA EXPORT ON CANCELLATION: Upon termination or non-payment, Customer data may be permanently deleted within 48 hours without guaranteed export.`,
  },
];

export const PLAYBOOK_PATTERNS = [
  {
    id: "auto-renewal",
    title: "Stealth Auto-Renewal & Long Notice Windows",
    severity: "high",
    category: "Lease / SaaS",
    trapExample:
      "Automatically renews for another 12 months unless cancelled via certified mail 60–90 days before expiration.",
    whyItHurts:
      "Easy to miss the narrow cancellation window, locking you into another full year—often at a higher price.",
    counterAsk:
      "Request 30-day email cancellation notice and month-to-month renewal (or written reminder 45 days prior).",
  },
  {
    id: "uncapped-liability",
    title: "Asymmetric / Uncapped Indemnification",
    severity: "high",
    category: "Freelance / SaaS",
    trapExample:
      "Contractor indemnifies Client for all damages and lost profits with no liability cap, while Client's liability is capped at $100.",
    whyItHurts:
      "A single dispute could expose your personal savings to unlimited legal claims far exceeding what you were paid.",
    counterAsk:
      "Cap liability mutually at the total fees paid under the agreement in the preceding 12 months.",
  },
  {
    id: "ip-overreach",
    title: "Overbroad IP & Background Tool Assignment",
    severity: "high",
    category: "Freelance / Employment",
    trapExample:
      "Assigns all work product AND pre-existing reusable libraries, tools, or side projects created during the term.",
    whyItHurts:
      "You could lose ownership of your own boilerplate code, design kits, or unrelated personal projects.",
    counterAsk:
      "Explicitly carve out 'Background IP' and pre-existing tools, granting only a non-exclusive license to use them inside the deliverable.",
  },
  {
    id: "subjective-payment",
    title: "Subjective Acceptance & Net-90 Payment",
    severity: "medium",
    category: "Freelance",
    trapExample:
      "Invoices paid Net-90 only upon Client's sole subjective satisfaction, with no kill fee on termination.",
    whyItHurts:
      "Shifts business risk onto you; the client can cancel late in the project and refuse payment for completed work.",
    counterAsk:
      "Ask for Net-15 or Net-30 terms, a 5-day objective review window, and a pro-rata payment/kill fee for work completed.",
  },
  {
    id: "data-ai-training",
    title: "Perpetual Data & AI Model Training License",
    severity: "medium",
    category: "SaaS / Terms",
    trapExample:
      "Grants vendor a perpetual, royalty-free license to use your uploaded documents to train AI models.",
    whyItHurts:
      "Confidential client files, pricing, or proprietary drafts may be retained and absorbed into shared AI systems.",
    counterAsk:
      "Request an enterprise AI training opt-out clause and guaranteed 30-day data export window after termination.",
  },
  {
    id: "non-refundable-waiver",
    title: "Negligence Waiver & Unlawful Deposit Deductions",
    severity: "high",
    category: "Lease",
    trapExample:
      "Landlord may enter without notice, waives liability for Landlord negligence, and deducts normal wear and tear from deposit.",
    whyItHurts:
      "Erodes basic habitability rights and virtually guarantees you lose part of your security deposit.",
    counterAsk:
      "Require 24-48 hours advance notice for entry, exclude normal wear and tear from deductions, and remove negligence waivers.",
  },
];

export const SEED_DOCUMENTS = [
  {
    id: "doc-oakridge-lease",
    title: "Oakridge Residential Lease Agreement",
    category: "Lease",
    counterparty: "Oakridge Property Management LLC",
    status: "Needs Negotiation",
    notes: "Reviewing before Friday move-in. Need to ask about the 90-day certified mail clause and deposit deductions.",
    rawText: SAMPLE_CONTRACTS[0].text,
    riskScore: 84,
    riskLevel: "High",
    analysisEngine: "gemini",
    summary:
      "This 12-month apartment lease contains several landlord-favorable traps: a steep 90-day certified-mail auto-renewal window with up to 12% unilateral rent hikes, deductions for normal wear and tear, unannounced landlord entry, and a blanket liability waiver even for landlord negligence.",
    keyTerms: {
      noticeWindow: "90 days (certified mail only)",
      financialExposure: "$4,300 deposit + $450 non-refundable fee + up to full remaining rent",
      liabilityCap: "Landlord liability waived entirely",
      disputeMethod: "Binding individual arbitration (no class action)",
    },
    redFlags: [
      {
        id: "rf-1",
        title: "90-Day Certified Mail Auto-Renewal & 12% Rent Hike",
        severity: "high",
        excerpt:
          "Unless Tenant delivers written notice via certified mail at least ninety (90) days prior... automatically renew for an additional twelve (12) month term at a rental rate increased by up to 12%.",
        explanation:
          "If you forget to send a physical certified letter 3 months before lease end, you are locked into another full year at a higher rent.",
        counterSuggestion:
          "Change notice period to 30 days via email, require landlord written renewal notice 45 days in advance, and default to month-to-month after year one.",
      },
      {
        id: "rf-2",
        title: "Normal Wear & Tear Deposit Deductions",
        severity: "high",
        excerpt:
          "Landlord may deduct general wear-and-tear painting and carpet steam cleaning from the Security Deposit regardless of condition.",
        explanation:
          "In most jurisdictions, landlords cannot charge tenants for ordinary wear and tear. This turns your refundable deposit into an automatic fee.",
        counterSuggestion:
          "Strike 'general wear-and-tear' and specify deductions apply only to documented damage beyond normal wear and tear.",
      },
      {
        id: "rf-3",
        title: "Unannounced Entry & Negligence Waiver",
        severity: "high",
        excerpt:
          "Landlord... may enter the Premises at any time without prior notice... Tenant waives all claims against Landlord... even if caused by Landlord's negligence.",
        explanation:
          "Eliminates basic privacy notice and attempts to shield the landlord even if their own faulty repairs damage your belongings.",
        counterSuggestion:
          "Require at least 24 hours written notice before non-emergency entry and remove the waiver for landlord negligence.",
      },
      {
        id: "rf-4",
        title: "Early Termination Penalty Without Mitigation",
        severity: "medium",
        excerpt:
          "Tenant remains liable for all remaining rent through the end of the term plus a $1,500 re-letting penalty, with no obligation on Landlord to mitigate damages.",
        explanation:
          "You could be billed for months of rent even after moving out, plus a $1,500 penalty, with no incentive for the landlord to re-rent the unit.",
        counterSuggestion:
          "Cap early termination at a fixed 1–2 month buyout fee and require landlord good-faith effort to re-let.",
      },
    ],
    checklist: [
      {
        id: "chk-1",
        text: "Ask landlord to reduce renewal notice from 90 days certified mail to 30 days by email",
        completed: false,
      },
      {
        id: "chk-2",
        text: "Request removal of 'general wear-and-tear' from security deposit deductions",
        completed: false,
      },
      {
        id: "chk-3",
        text: "Add 24-hour advance notice requirement for non-emergency landlord entry",
        completed: true,
      },
      {
        id: "chk-4",
        text: "Take timestamped move-in photos before paying the $4,300 deposit",
        completed: false,
      },
    ],
    createdAt: "2026-12-16T10:15:00.000Z",
    updatedAt: "2026-12-17T14:20:00.000Z",
  },
  {
    id: "doc-apex-freelance",
    title: "Apex Digital Independent Contractor Agreement",
    category: "Freelance",
    counterparty: "Apex Digital Ventures Inc.",
    status: "In Review",
    notes: "Client sent standard MSA. Need to carve out my React UI starter kit before signing.",
    rawText: SAMPLE_CONTRACTS[1].text,
    riskScore: 76,
    riskLevel: "High",
    analysisEngine: "gemini",
    summary:
      "This contractor agreement creates severe financial and career risk: Net-90 payment terms paired with subjective rejection rights, assignment of your pre-existing reusable code libraries, uncapped indemnification, and a sweeping 24-month global industry non-compete.",
    keyTerms: {
      noticeWindow: "Immediate termination by Client (0 notice)",
      financialExposure: "Uncapped indemnity + Net-90 payment delay",
      liabilityCap: "None (unlimited contractor liability)",
      disputeMethod: "Not specified (needs governing law)",
    },
    redFlags: [
      {
        id: "rf-f1",
        title: "24-Month Global Industry Non-Compete",
        severity: "high",
        excerpt:
          "For twenty-four (24) months thereafter, Contractor shall not provide design, software, or consulting services to any business in the SaaS, fintech, or e-commerce sectors globally.",
        explanation:
          "This would effectively bar you from working for most tech clients worldwide for two full years after a single freelance project.",
        counterSuggestion:
          "Delete the non-compete entirely or narrow strictly to direct non-solicitation of Client's named end-customers for 6 months.",
      },
      {
        id: "rf-f2",
        title: "Captures Pre-Existing Tools & Reusable Libraries",
        severity: "high",
        excerpt:
          "reusable code libraries, design systems, and pre-existing tools conceived or utilized by Contractor during the engagement shall be... irrevocably assigned to Client.",
        explanation:
          "Using your own starter templates or component kits would legally transfer ownership of them to this client.",
        counterSuggestion:
          "Add a Background IP clause keeping ownership of pre-existing tools with you, granting Client a non-exclusive license to use them within the final deliverable.",
      },
      {
        id: "rf-f3",
        title: "Net-90 Payment + Subjective Withholding",
        severity: "medium",
        excerpt:
          "Client shall pay Contractor undisputed invoices within ninety (90) days... Client may withhold any payment indefinitely if Client subjectively deems deliverables unsatisfactory.",
        explanation:
          "Waiting 3 months for payment with no objective acceptance criteria leaves you vulnerable to non-payment.",
        counterSuggestion:
          "Change to Net-15 or Net-30, add a 5-business-day review window against written specs, and require payment for completed hours on termination.",
      },
    ],
    checklist: [
      {
        id: "chk-f1",
        text: "Send Background IP carve-out clause protecting personal component libraries",
        completed: true,
      },
      {
        id: "chk-f2",
        text: "Request removal of the 24-month SaaS/fintech/e-commerce non-compete",
        completed: false,
      },
      {
        id: "chk-f3",
        text: "Negotiate Net-30 payment terms and mutual liability cap equal to fees paid",
        completed: false,
      },
    ],
    createdAt: "2026-12-15T09:30:00.000Z",
    updatedAt: "2026-12-16T18:05:00.000Z",
  },
  {
    id: "doc-cloudpulse-saas",
    title: "CloudPulse Annual Team Subscription Terms",
    category: "SaaS / Terms",
    counterparty: "CloudPulse Analytics Corp.",
    status: "Reviewed",
    notes: "Evaluated for team analytics tool. Checking whether they offer an AI-training opt-out.",
    rawText: SAMPLE_CONTRACTS[2].text,
    riskScore: 58,
    riskLevel: "Moderate",
    analysisEngine: "gemini",
    summary:
      "Standard annual SaaS terms with moderate vendor lock-in: requires cancelling 60 days ahead by live phone call, grants a perpetual license to train AI models on uploaded workspace files, and allows only 48 hours to export data upon cancellation.",
    keyTerms: {
      noticeWindow: "60 days prior (phone call required)",
      financialExposure: "$3,600/year upfront, no prorated refunds",
      liabilityCap: "Provider capped at $100; Customer uncapped",
      disputeMethod: "Unilateral 15-day term changes",
    },
    redFlags: [
      {
        id: "rf-s1",
        title: "AI Model Training License on Workspace Files",
        severity: "high",
        excerpt:
          "Customer grants Provider a perpetual, royalty-free, worldwide license to... use Customer Data and uploaded workspace files to train and improve Provider's machine learning models.",
        explanation:
          "Your uploaded reports and internal data could be used permanently to train AI models shared across other customers.",
        counterSuggestion:
          "Request written opt-out from model training or limit license strictly to hosting and rendering the service for your team.",
      },
      {
        id: "rf-s2",
        title: "Phone-Only Cancellation 60 Days Before Renewal",
        severity: "medium",
        excerpt:
          "automatically renew for successive 12-month periods unless cancelled at least sixty (60) days before the renewal date via a live phone call.",
        explanation:
          "Phone-only cancellation creates friction and makes it difficult to retain proof of timely cancellation.",
        counterSuggestion:
          "Request self-serve dashboard or email cancellation up to 30 days before renewal.",
      },
      {
        id: "rf-s3",
        title: "48-Hour Data Deletion Window",
        severity: "low",
        excerpt:
          "Upon termination or non-payment, Customer data may be permanently deleted within 48 hours without guaranteed export.",
        explanation:
          "A billing card failure or missed renewal could wipe historical analytics before your team has time to back it up.",
        counterSuggestion:
          "Ensure a 30-day read-only grace period for CSV/JSON export after termination.",
      },
    ],
    checklist: [
      {
        id: "chk-s1",
        text: "Confirm written AI-training opt-out with CloudPulse support before uploading client data",
        completed: true,
      },
      {
        id: "chk-s2",
        text: "Set calendar reminder 75 days before renewal date",
        completed: true,
      },
      {
        id: "chk-s3",
        text: "Verify automated CSV/JSON backup export exists in workspace settings",
        completed: false,
      },
    ],
    createdAt: "2026-12-14T16:45:00.000Z",
    updatedAt: "2026-12-15T11:10:00.000Z",
  },
];
