import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>
            <strong className="text-slate-700">ClaimCheck</strong> provides plain-English
            contract clarity and negotiation prep — not formal legal representation.
          </span>
        </div>
        <div className="flex items-center gap-4 font-medium text-slate-600">
          <Link href="/" className="hover:text-slate-900">
            Vault
          </Link>
          <Link href="/analyze" className="hover:text-slate-900">
            Analyze
          </Link>
          <Link href="/playbook" className="hover:text-slate-900">
            Playbook
          </Link>
        </div>
      </div>
    </footer>
  );
}
