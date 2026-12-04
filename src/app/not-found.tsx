import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, FolderKanban } from "lucide-react";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The requested page could not be found on Sk Jasir's portfolio.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#050608] px-6 py-24 text-[#F4F5F7]">
      <div className="spatial-glass w-full max-w-lg rounded-3xl border p-8 text-center sm:p-10">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#C8FF2E]">
          404 · Signal Lost
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-[-0.04em] sm:text-5xl">
          Page not found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#98A0AD]">
          The route you requested doesn&apos;t exist or may have moved. Head
          back to the main portfolio or browse all engineering case studies.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="hardware-accent-3d inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Portfolio</span>
          </Link>
          <Link
            href="/projects"
            className="hardware-bezel-3d hardware-bezel-3d-btn inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-medium text-[#F4F5F7]"
          >
            <FolderKanban className="h-3.5 w-3.5 text-[#C8FF2E]" />
            <span>View All Projects</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
