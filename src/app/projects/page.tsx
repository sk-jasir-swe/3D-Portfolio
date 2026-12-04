import React from "react";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, ExternalLink, Github } from "lucide-react";
import {
  getCachedProfile,
  getCachedPublishedProjects,
} from "@/lib/public-data";
import {
  absoluteUrl,
  buildPortfolioKeywords,
  buildProjectsArchiveJsonLd,
  extractTwitterHandle,
  isValidHttpUrl,
  serializeJsonLd,
} from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const [profile, projects] = await Promise.all([
    getCachedProfile(),
    getCachedPublishedProjects(),
  ]);

  const title = "Projects & Engineering Case Studies";
  const description = `Explore ${projects.length} production software engineering case studies by ${profile.name} — spanning Next.js full-stack apps, MongoDB backends, systems APIs, and Three.js / WebGL 3D interfaces.`;
  const twitterHandle = extractTwitterHandle(profile.xUrl);

  return {
    title,
    description,
    keywords: buildPortfolioKeywords(profile, projects),
    alternates: {
      canonical: "/projects",
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: absoluteUrl("/projects"),
      siteName: `${profile.name} — ${profile.role}`,
      title: `${title} | ${profile.name}`,
      description,
      images: [
        {
          url: absoluteUrl("/opengraph-image"),
          width: 1200,
          height: 630,
          alt: `${title} — ${profile.name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${profile.name}`,
      description,
      images: [absoluteUrl("/twitter-image")],
      ...(twitterHandle ? { creator: twitterHandle } : {}),
    },
  };
}

export default async function ProjectsArchivePage() {
  const [profile, projects] = await Promise.all([
    getCachedProfile(),
    getCachedPublishedProjects(),
  ]);

  const jsonLd = buildProjectsArchiveJsonLd(profile, projects);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <div className="min-h-screen bg-[#050608] text-[#F4F5F7]">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[#050608]/85 backdrop-blur-xl px-4 py-4 sm:px-6 md:px-10">
          <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4">
            <Link
              href="/"
              className="hardware-bezel-3d hardware-bezel-3d-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-[var(--ink)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to {profile.name}</span>
            </Link>

            <nav
              aria-label="Breadcrumb"
              className="hidden sm:flex items-center gap-2 font-mono text-xs text-[var(--ink-muted)]"
            >
              <Link href="/" className="hover:text-[var(--ink)]">
                Home
              </Link>
              <span>/</span>
              <span className="text-[var(--ink)]">Projects</span>
            </nav>

            <Link
              href="/#contact"
              className="hardware-accent-3d inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
            >
              <span>Hire Me</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 md:px-10 md:py-20">
          <div className="max-w-3xl">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
              Engineering Archive · {projects.length} Published Builds
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.4rem,6vw,5rem)] font-extrabold leading-[0.94] tracking-[-0.04em] text-[var(--ink)]">
              Projects &amp; Case Studies
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg">
              Deep-dive architecture notes, technical trade-offs, and shipped
              full-stack and interactive 3D builds by {profile.name} (
              {profile.role}).
            </p>
          </div>

          {projects.length === 0 ? (
            <div className="spatial-glass mt-12 rounded-3xl border p-10 text-center">
              <p className="font-display text-2xl font-bold">
                No published projects yet.
              </p>
            </div>
          ) : (
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
              {projects.map((project, idx) => {
                const accent = project.accentColor || "#C8FF2E";
                return (
                  <article
                    key={project.id}
                    className="group spatial-glass flex flex-col overflow-hidden rounded-3xl border transition-all duration-300 hover:-translate-y-1 hover:border-[var(--line-strong)]"
                  >
                    <Link
                      href={`/projects/${project.slug}`}
                      className="block h-56 w-full overflow-hidden border-b border-[var(--line)]"
                    >
                      {project.coverImage ? (
                        <div className="relative h-full w-full">
                          <Image
                            src={project.coverImage}
                            alt={`${project.title} — ${project.subtitle || project.category} by ${profile.name}`}
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            unoptimized={
                              project.coverImage.startsWith("data:") ||
                              project.coverImage.endsWith(".svg")
                            }
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                        </div>
                      ) : (
                        <div
                          className="relative flex h-full w-full flex-col justify-between p-6"
                          style={{
                            background: `radial-gradient(circle at 82% 22%, ${accent}38 0%, transparent 56%), radial-gradient(circle at 15% 88%, ${accent}1A 0%, transparent 52%)`,
                          }}
                        >
                          <div className="flex items-center justify-between font-mono text-[11px]">
                            <span className="rounded-full border border-[var(--line)] bg-[#0b0d12]/70 px-3 py-1 uppercase tracking-[0.12em]">
                              {project.category}
                            </span>
                            <span className="text-[var(--ink-muted)]">
                              {project.year}
                            </span>
                          </div>
                          <span
                            className="font-display text-7xl font-extrabold leading-none tracking-[-0.05em] select-none"
                            style={{ color: accent, opacity: 0.3 }}
                          >
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                        </div>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                      <div>
                        <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--ink-muted)]">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: accent }}
                          />
                          <span>{project.category}</span>
                          <span>·</span>
                          <span>{project.year}</span>
                          <span>·</span>
                          <span>{project.role}</span>
                        </div>

                        <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.025em] text-[var(--ink)] sm:text-3xl">
                          <Link
                            href={`/projects/${project.slug}`}
                            className="transition-colors hover:text-[var(--accent)]"
                          >
                            {project.title}
                          </Link>
                        </h2>

                        {project.subtitle && (
                          <p className="mt-1 text-sm font-medium text-[var(--ink-muted)]">
                            {project.subtitle}
                          </p>
                        )}

                        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                          {project.summary}
                        </p>
                      </div>

                      <div className="mt-6 space-y-4 border-t border-[var(--line)] pt-5">
                        <div className="flex flex-wrap gap-1.5">
                          {project.techStack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-full border border-[var(--line)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--ink-muted)]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <Link
                            href={`/projects/${project.slug}`}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
                          >
                            <span>Read Full Case Study</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>

                          <div className="flex items-center gap-3">
                            {isValidHttpUrl(project.repoUrl) && (
                              <a
                                href={project.repoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${project.title} GitHub repository`}
                                className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)]"
                              >
                                <Github className="h-3.5 w-3.5" />
                                <span>Code</span>
                              </a>
                            )}
                            {isValidHttpUrl(project.liveUrl) && (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${project.title} live demo`}
                                className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] hover:text-[var(--accent)]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                <span>Live</span>
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>

        <footer className="border-t border-[var(--line)] px-4 py-8 sm:px-6 md:px-10">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
            <span>
              © {new Date().getFullYear()} {profile.name} · {profile.role}
            </span>
            <div className="flex items-center gap-5">
              <Link href="/" className="hover:text-[var(--ink)]">
                Interactive 3D Portfolio
              </Link>
              <Link href="/#contact" className="hover:text-[var(--ink)]">
                Contact
              </Link>
              <Link href="/sitemap.xml" className="hover:text-[var(--ink)]">
                Sitemap
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
