import "./globals.css";
import { DocumentsProvider } from "@/context/DocumentsContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ToastContainer from "@/components/ToastContainer";

export const metadata = {
  title: "ClaimCheck — AI Contract & Fine-Print Clarity Analyzer",
  description:
    "Spot hidden auto-renewals, uncapped liability, and unfair contract traps in plain English before you sign.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <DocumentsProvider>
          <Navbar />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
            {children}
          </main>
          <Footer />
          <ToastContainer />
        </DocumentsProvider>
      </body>
    </html>
  );
}
