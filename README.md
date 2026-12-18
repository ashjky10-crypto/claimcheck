# ClaimCheck — AI Contract & Fine-Print Clarity Analyzer

**ClaimCheck** is a full-stack Next.js & AI-powered web application that helps renters, freelancers, and everyday consumers spot hidden contract traps, understand obligations in plain English, and prepare polite negotiation counter-asks before signing.

---

## Real-World Problem & Target Users

### Problem Statement
Renters, independent contractors, and consumers routinely sign residential leases, freelance agreements, and SaaS vendor terms without legal counsel. Critical traps—such as 90-day certified-mail auto-renewals, uncapped indemnification, overbroad IP grabs, and non-refundable deposit deductions—are buried inside dense legal jargon.

### Target Users
- **Renters** reviewing residential leases and deposit clauses
- **Freelancers & Consultants** evaluating client MSAs, Net-90 terms, and IP assignment language
- **Small Teams & Consumers** auditing annual SaaS subscriptions and vendor terms

---

## Key Features

- **Document Vault Dashboard (`/`)**: Live KPI summary, search by keyword, filter by contract category (`Lease`, `Freelance`, `SaaS / Terms`, `Employment`, `Other`) and risk level (`High`, `Moderate`, `Low`).
- **Contract & Fine-Print Analyzer (`/analyze`)**: Controlled React form with inline validation, `.txt`/`.md` file upload, 1-click realistic test samples, and AI-powered structured risk extraction.
- **Interactive Risk Report (`/documents/[id]`)**:
  - Risk Score gauge (`0–100`), plain-English executive summary, and extracted key terms (`Notice Window`, `Financial Exposure`, `Liability Cap`, `Dispute Resolution`)
  - Flagged clauses with severity badges, contract excerpts, plain-English explanations, and copyable counter-suggestions
  - **CRUD Pre-Signing Action Checklist** (toggle completion, add custom items, remove items)
  - **Document-Grounded AI Clause Q&A & Negotiation Email Drafter** powered by Google Gemini
  - Inline document metadata editor (`PATCH`) and deletion (`DELETE`)
- **Trap Playbook (`/playbook`)**: Searchable guide to the 6 most common fine-print traps with one-click testing in the Analyzer.

---

## Technical Architecture

- **Framework**: Next.js (App Router), React 19 functional components & JSX
- **State Management**: React Hooks (`useState`, `useEffect`, `useCallback`, `useMemo`) + React Context API (`DocumentsContext` using `createContext` and `useContext`)
- **Styling**: Tailwind CSS responsive layouts (Flexbox & CSS Grid) + `lucide-react` icons
- **REST API Endpoints**:
  - `GET /api/documents` & `POST /api/documents`
  - `GET /api/documents/[id]`, `PATCH /api/documents/[id]`, `DELETE /api/documents/[id]`
  - `POST /api/analyze` — Google Gemini structured JSON risk extraction (with deterministic heuristic preview fallback when `GEMINI_API_KEY` is unset)
  - `POST /api/qa` — Document-grounded clause Q&A & negotiation email drafting
- **Security**: `GEMINI_API_KEY` is read exclusively server-side via `process.env.GEMINI_API_KEY` and never exposed to client bundles.

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables:
   Copy `.env.example` to `.env.local` and add your Google Gemini API key:
   ```bash
   GEMINI_API_KEY=your_google_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```
   > **Note:** If `GEMINI_API_KEY` is omitted, ClaimCheck automatically runs in **Heuristic Preview Mode** so all analysis, Q&A, and CRUD flows remain testable offline.

3. Run the development server:
   ```bash
   npm run dev
   ```
   > **Windows Note:** If Windows Application Control blocks the native `@next/swc` binary, use the included WASM fallback scripts instead:
   > ```bash
   > npm run dev:wasm
   > ```
   Open `http://localhost:3000`.

---

## Production Build & Deployment

```bash
npm run build
npm start
```
*(Or `npm run build:wasm` / `npm run start:wasm` on Windows hosts blocking native `.node` addons.)*

### Deploying to Vercel
1. Push the `claimcheck` project to a GitHub repository (`.env.local` is ignored via `.gitignore`).
2. Import the repository into [Vercel](https://vercel.com/).
3. Add `GEMINI_API_KEY` under **Project Settings → Environment Variables**.
4. Deploy!
