import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ExternalLink,
  Github,
} from "lucide-react";
import {
  getCachedProfile,
  getCachedProjectBySlug,
  getCachedPublishedProjects,
} from "@/lib/public-data";
import {
  absoluteUrl,
  buildProjectJsonLd,
  extractTwitterHandle,
  isValidHttpUrl,
  serializeJsonLd,
} from "@/lib/seo";

export const revalidate = 60;

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [profile, project] = await Promise.all([
    getCachedProfile(),
    getCachedProjectBySlug(slug),
  ]);

  if (!project) {
    return {
      title: "Project Not Found",
      robots: { index: false, follow: true },
    };
  }

  const pageTitle = `${project.title} — ${project.category} Case Study`;
  const description = project.summary || project.subtitle || pageTitle;
  const canonicalPath = `/projects/${project.slug}`;
  const twitterHandle = extractTwitterHandle(profile.xUrl);

  return {
    title: pageTitle,
    description,
    keywords: [
      project.title,
      project.category,
      project.role,
      project.client,
      profile.name,
      "Case Study",
      ...project.techStack,
    ].filter(Boolean),
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "article",
      locale: "en_US",
      url: absoluteUrl(canonicalPath),
      siteName: profile.name,
      title: `${pageTitle} | ${profile.name}`,
      description,
      publishedTime: project.createdAt,
      modifiedTime: project.updatedAt,
      authors: [absoluteUrl("/")],
      tags: project.techStack,
    },
    twitter: {
      card: "summary_large_image",
      title: `${pageTitle} | ${profile.name}`,
      description,
      ...(twitterHandle ? { creator: twitterHandle } : {}),
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const [profile, project, allProjects] = await Promise.all([
    getCachedProfile(),
    getCachedProjectBySlug(slug),
    getCachedPublishedProjects(),
  ]);

  if (!project) {
    notFound();
  }

  const currentIdx = allProjects.findIndex((p) => p.slug === project.slug);
  const prevProject =
    allProjects.length > 1 && currentIdx >= 0
      ? allProjects[(currentIdx - 1 + allProjects.length) % allProjects.length]
      : null;
  const nextProject =
    allProjects.length > 1 && currentIdx >= 0
      ? allProjects[(currentIdx + 1) % allProjects.length]
      : null;

  const accent = project.accentColor || "#C8FF2E";
  const gallery = [
    ...(project.coverImage ? [project.coverImage] : []),
    ...(project.galleryImages ?? []).filter((img) => img !== project.coverImage),
  ].filter(Boolean);

  const jsonLd = buildProjectJsonLd(profile, project);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <div className="min-h-screen bg-[#050608] text-[#F4F5F7]">
        {/* Sticky Navigation Header */}
        <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[#050608]/88 backdrop-blur-xl px-4 py-4 sm:px-6 md:px-10">
          <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4">
            <Link
              href="/projects"
              className="hardware-bezel-3d hardware-bezel-3d-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-[var(--ink)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Projects</span>
            </Link>

            <nav
              aria-label="Breadcrumb"
              className="hidden sm:flex items-center gap-2 font-mono text-xs text-[var(--ink-muted)]"
            >
              <Link href="/" className="hover:text-[var(--ink)]">
                Home
              </Link>
              <span>/</span>
              <Link href="/projects" className="hover:text-[var(--ink)]">
                Projects
              </Link>
              <span>/</span>
              <span className="truncate max-w-[220px] text-[var(--ink)]">
                {project.title}
              </span>
            </nav>

            <Link
              href="/#contact"
              className="hardware-accent-3d inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
            >
              <span>Hire {profile.name.split(" ")[0]}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 md:px-10 md:py-16">
          <article className="space-y-10">
            {/* Case Study Hero */}
            <header className="space-y-6">
              <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: accent }}
                />
                <span>{project.category}</span>
                <span>·</span>
                <span>{project.year}</span>
                <span>·</span>
                <span>
                  By{" "}
                  <Link
                    href="/"
                    rel="author"
                    className="underline underline-offset-4 hover:text-[var(--ink)]"
                  >
                    {profile.name}
                  </Link>
                </span>
              </div>

              <div>
                <h1 className="font-display text-[clamp(2.4rem,6vw,5.2rem)] font-extrabold leading-[0.94] tracking-[-0.04em] text-[var(--ink)]">
                  {project.title}
                </h1>
                {project.subtitle && (
                  <p className="mt-3 max-w-3xl text-lg text-[var(--ink-muted)] sm:text-xl">
                    {project.subtitle}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3">
                {isValidHttpUrl(project.liveUrl) && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hardware-accent-3d inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Launch Live Demo</span>
                  </a>
                )}
                {isValidHttpUrl(project.repoUrl) && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hardware-bezel-3d hardware-bezel-3d-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium text-[var(--ink)]"
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>View Source Code</span>
                  </a>
                )}
                <Link
                  href="/#contact"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] px-5 py-2.5 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
                >
                  <span>Build Something Similar</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </header>

            {/* Metadata Grid */}
            <section
              aria-label="Project specifications"
              className="grid grid-cols-2 gap-4 rounded-3xl border border-[var(--line)] bg-[#0b0d12]/80 p-5 sm:grid-cols-4 sm:p-6"
            >
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-subtle)]">
                  Role
                </span>
                <span className="mt-1.5 block text-sm font-semibold text-[var(--ink)]">
                  {project.role}
                </span>
              </div>
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-subtle)]">
                  Client / Domain
                </span>
                <span className="mt-1.5 block text-sm font-semibold text-[var(--ink)]">
                  {project.client}
                </span>
              </div>
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-subtle)]">
                  Category
                </span>
                <span className="mt-1.5 block text-sm font-semibold text-[var(--ink)]">
                  {project.category}
                </span>
              </div>
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-subtle)]">
                  Year
                </span>
                <span className="mt-1.5 block text-sm font-semibold text-[var(--ink)]">
                  {project.year}
                </span>
              </div>
            </section>

            {/* Visual Showcase */}
            {gallery.length > 0 ? (
              <section aria-label="Project gallery" className="space-y-4">
                <div className="relative aspect-[16/9] max-h-[540px] w-full overflow-hidden rounded-3xl border border-[var(--line)] bg-black/50">
                  <Image
                    src={gallery[0]}
                    alt={`${project.title} primary interface preview — ${project.subtitle || project.category}`}
                    fill
                    priority
                    sizes="(max-width: 1200px) 100vw, 1120px"
                    unoptimized={
                      gallery[0].startsWith("data:") ||
                      gallery[0].endsWith(".svg")
                    }
                    className="object-cover"
                  />
                </div>
                {gallery.length > 1 && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {gallery.slice(1).map((src, i) => (
                      <div
                        key={`${src}-${i}`}
                        className="relative h-64 overflow-hidden rounded-2xl border border-[var(--line)] bg-black/50"
                      >
                        <Image
                          src={src}
                          alt={`${project.title} screenshot ${i + 2}`}
                          fill
                          sizes="(max-width: 640px) 100vw, 560px"
                          unoptimized={
                            src.startsWith("data:") || src.endsWith(".svg")
                          }
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ) : (
              <div
                className="relative flex h-56 w-full items-end justify-between overflow-hidden rounded-3xl border border-[var(--line)] p-8 sm:h-64"
                style={{
                  background: `radial-gradient(circle at 82% 20%, ${accent}42 0%, transparent 60%), radial-gradient(circle at 15% 88%, ${accent}18 0%, transparent 55%)`,
                }}
              >
                <span className="font-display text-5xl font-extrabold uppercase tracking-[-0.04em] opacity-20 sm:text-7xl">
                  {project.title}
                </span>
                <span
                  className="h-3 w-20 rounded-full"
                  style={{ backgroundColor: accent }}
                />
              </div>
            )}

            {/* Overview */}
            <section className="spatial-glass rounded-3xl border p-6 sm:p-8">
              <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
                Overview
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[var(--ink)]/95 sm:text-lg">
                {project.summary}
              </p>
            </section>

            {/* Problem & Architecture */}
            {(project.challenge || project.architecture) && (
              <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {project.challenge && (
                  <div className="spatial-glass rounded-3xl border p-6 sm:p-8">
                    <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--ink-subtle)]">
                      The Challenge
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
                      {project.challenge}
                    </p>
                  </div>
                )}
                {project.architecture && (
                  <div className="spatial-glass rounded-3xl border p-6 sm:p-8">
                    <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--ink-subtle)]">
                      Architecture &amp; Engineering
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
                      {project.architecture}
                    </p>
                  </div>
                )}
              </section>
            )}

            {/* Key Results & Tech Stack */}
            <section className="grid grid-cols-1 gap-6 md:grid-cols-12">
              {project.highlights.length > 0 && (
                <div className="spatial-glass rounded-3xl border p-6 sm:p-8 md:col-span-7">
                  <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--ink-subtle)]">
                    Key Results &amp; Highlights
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {project.highlights.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 text-sm leading-relaxed text-[var(--ink)]/90 sm:text-base"
                      >
                        <Check className="mt-1 h-4 w-4 shrink-0 text-[var(--accent)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div
                className={`spatial-glass rounded-3xl border p-6 sm:p-8 ${
                  project.highlights.length > 0
                    ? "md:col-span-5"
                    : "md:col-span-12"
                }`}
              >
                <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--ink-subtle)]">
                  Technology Stack
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[var(--line)] bg-[#0b0d12]/80 px-3.5 py-1.5 font-mono text-xs text-[var(--ink)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* Previous / Next Case Study Navigation */}
            {(prevProject || nextProject) && (
              <nav
                aria-label="More case studies"
                className="grid grid-cols-1 gap-4 border-t border-[var(--line)] pt-8 sm:grid-cols-2"
              >
                {prevProject ? (
                  <Link
                    href={`/projects/${prevProject.slug}`}
                    className="group spatial-glass flex items-center justify-between gap-4 rounded-2xl border p-5 transition-colors hover:border-[var(--line-strong)]"
                  >
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-subtle)]">
                        Previous Case Study
                      </span>
                      <div className="mt-1 truncate font-display text-lg font-bold text-[var(--ink)] group-hover:text-[var(--accent)]">
                        {prevProject.title}
                      </div>
                    </div>
                    <ArrowLeft className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform group-hover:-translate-x-1" />
                  </Link>
                ) : (
                  <div />
                )}

                {nextProject && (
                  <Link
                    href={`/projects/${nextProject.slug}`}
                    className="group spatial-glass flex items-center justify-between gap-4 rounded-2xl border p-5 text-right transition-colors hover:border-[var(--line-strong)]"
                  >
                    <ArrowRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform group-hover:translate-x-1" />
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-subtle)]">
                        Next Case Study
                      </span>
                      <div className="mt-1 truncate font-display text-lg font-bold text-[var(--ink)] group-hover:text-[var(--accent)]">
                        {nextProject.title}
                      </div>
                    </div>
                  </Link>
                )}
              </nav>
            )}
          </article>
        </main>

        <footer className="border-t border-[var(--line)] px-4 py-8 sm:px-6 md:px-10">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
            <span>
              Engineered by{" "}
              <Link href="/" className="font-semibold text-[var(--ink)] hover:text-[var(--accent)]">
                {profile.name}
              </Link>{" "}
              · {profile.role}
            </span>
            <div className="flex items-center gap-5">
              <Link href="/" className="hover:text-[var(--ink)]">
                Home
              </Link>
              <Link href="/projects" className="hover:text-[var(--ink)]">
                All Projects
              </Link>
              <Link href="/#contact" className="hover:text-[var(--ink)]">
                Start a Project
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
