"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  Github,
  Grid2x2,
  Layers,
} from "lucide-react";
import type { ProjectCategory, ProjectRecord } from "@/types/portfolio";
import {
  setSpatialAccentTint,
  triggerSpatialShockwave,
} from "@/lib/spatial-events";
import { playDetentTick, playMechanicalClick } from "@/lib/sound-engine";

const CATEGORIES: ("All" | ProjectCategory)[] = [
  "All",
  "Full-Stack",
  "3D / WebGL",
  "Systems & APIs",
  "SaaS & Product",
];

interface SpatialWorkSectionProps {
  projects: ProjectRecord[];
  onOpenProject: (project: ProjectRecord) => void;
  keyboardDisabled?: boolean;
}

function ProjectVisual({
  project,
  index,
}: {
  project: ProjectRecord;
  index: number;
}) {
  const accent = project.accentColor || "#C8FF2E";
  if (project.coverImage) {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <Image
          src={project.coverImage}
          alt={`${project.title} — ${project.subtitle || project.category} project preview`}
          fill
          sizes="(max-width: 768px) 92vw, 680px"
          unoptimized={
            project.coverImage.startsWith("data:") ||
            project.coverImage.endsWith(".svg")
          }
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          draggable={false}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
      </div>
    );
  }

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden p-5 sm:p-7"
      style={{
        background: `radial-gradient(circle at 82% 22%, ${accent}38 0%, transparent 56%), radial-gradient(circle at 15% 88%, ${accent}1A 0%, transparent 52%)`,
      }}
    >
      <div className="flex items-center justify-between">
        <span className="rounded-full border border-[var(--line)] bg-[var(--surface-solid)]/60 backdrop-blur-md px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--ink)]">
          {project.category}
        </span>
        <span className="font-mono text-xs text-[var(--ink-muted)]">
          {project.year}
        </span>
      </div>

      <div className="my-auto flex items-end justify-between gap-4">
        <span
          className="font-display text-6xl font-extrabold leading-none tracking-[-0.05em] sm:text-8xl select-none"
          style={{ color: accent, opacity: 0.28 }}
        >
          {String(index + 1).padStart(2, "0")}
        </span>
        <div
          className="h-24 w-24 rounded-full blur-2xl opacity-40"
          style={{ backgroundColor: accent }}
        />
      </div>
    </div>
  );
}

export function SpatialWorkSection({
  projects,
  onOpenProject,
  keyboardDisabled = false,
}: SpatialWorkSectionProps) {
  const [category, setCategory] = useState<"All" | ProjectCategory>("All");
  const [viewMode, setViewMode] = useState<"stage" | "grid">("stage");
  const [activeIdx, setActiveIdx] = useState(0);
  const dragStartX = useRef<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const centerCardRef = useRef<HTMLElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);

  const filtered = useMemo(() => {
    if (category === "All") return projects;
    return projects.filter((p) => p.category === category);
  }, [projects, category]);

  useEffect(() => {
    setActiveIdx(0);
  }, [category]);

  const safeIdx =
    filtered.length > 0 ? Math.min(activeIdx, filtered.length - 1) : 0;
  const activeProject = filtered[safeIdx] ?? null;

  const goTo = useCallback(
    (nextIndex: number) => {
      if (filtered.length === 0) return;
      const wrapped =
        ((nextIndex % filtered.length) + filtered.length) % filtered.length;
      setActiveIdx(wrapped);
      const nextProj = filtered[wrapped];
      if (nextProj?.accentColor) {
        setSpatialAccentTint(nextProj.accentColor);
      }
      playDetentTick();
      triggerSpatialShockwave(0, 0);
    },
    [filtered]
  );

  // Clean up tint when leaving hover/section
  useEffect(() => {
    return () => setSpatialAccentTint(null);
  }, []);

  // Keyboard ← / → navigation when Work stage is visible on screen
  useEffect(() => {
    if (keyboardDisabled || viewMode !== "stage" || filtered.length <= 1) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const rect = sectionRef.current?.getBoundingClientRect();
      if (!rect) return;
      const inView =
        rect.top < window.innerHeight * 0.75 &&
        rect.bottom > window.innerHeight * 0.25;
      if (!inView) return;

      e.preventDefault();
      goTo(e.key === "ArrowRight" ? safeIdx + 1 : safeIdx - 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [keyboardDisabled, viewMode, filtered.length, safeIdx, goTo]);

  const resetCardTilt = useCallback(() => {
    if (centerCardRef.current) {
      centerCardRef.current.style.transform =
        "translate3d(0%, 0, 0) scale(1) rotateY(0deg) rotateX(0deg)";
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = "0";
    }
  }, []);

  const handleStageMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = centerCardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1);
    const rx = (-(ny - 0.5) * 10).toFixed(2);
    const ry = ((nx - 0.5) * 12).toFixed(2);
    el.style.transform = `translate3d(0%, 0, 0) scale(1) rotateY(${ry}deg) rotateX(${rx}deg)`;
    if (sheenRef.current) {
      sheenRef.current.style.opacity = "1";
      sheenRef.current.style.background = `radial-gradient(420px circle at ${(nx * 100).toFixed(1)}% ${(ny * 100).toFixed(1)}%, rgba(255, 255, 255, 0.13), transparent 62%)`;
    }
  };

  return (
    <section
      ref={sectionRef}
      id="work"
      onMouseLeave={() => {
        setSpatialAccentTint(null);
        resetCardTilt();
      }}
      className="cv-auto relative z-10 px-4 pb-28 pt-20 sm:px-6 md:px-10 md:pb-32 md:pt-28"
    >
      <div className="mx-auto max-w-[1600px]">
        {/* Section Heading + Controls */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              Selected Work
            </p>
            <h2 className="mt-2 font-display text-[clamp(2.2rem,6vw,4.8rem)] font-bold leading-[0.95] tracking-[-0.035em] text-[var(--ink)]">
              Things I&apos;ve Built
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/projects"
              className="spatial-glass inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
            >
              <span>All Case Studies</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            {/* Stage / Grid Toggle */}
            <div className="spatial-glass inline-flex rounded-full border p-1">
              <button
                type="button"
                onClick={() => setViewMode("stage")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === "stage"
                    ? "bg-[var(--ink)] text-[var(--surface)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>3D Stage</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-[var(--ink)] text-[var(--surface)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <Grid2x2 className="h-3.5 w-3.5" />
                <span>Grid</span>
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Strip */}
        <div className="mt-6 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {CATEGORIES.map((cat) => {
            const count =
              cat === "All"
                ? projects.length
                : projects.filter((p) => p.category === cat).length;
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  triggerSpatialShockwave(0, 0);
                }}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] font-semibold"
                    : "spatial-glass text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
                }`}
              >
                {cat}{" "}
                <span className="ml-1 font-mono text-[10px] opacity-70">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Empty State */}
        {filtered.length === 0 && (
          <div className="spatial-glass mt-10 rounded-3xl border p-10 text-center">
            <p className="font-display text-2xl font-semibold">
              No projects in this category yet.
            </p>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">
              Check back soon for new work in this category.
            </p>
          </div>
        )}

        {/* MODE A: Interactive 3D Spatial Coverflow Stage */}
        {filtered.length > 0 && viewMode === "stage" && activeProject && (
          <div className="mt-10">
            <div
              data-interactive="true"
              data-cursor="DRAG"
              onPointerDown={(e) => {
                dragStartX.current = e.clientX;
              }}
              onPointerUp={(e) => {
                if (dragStartX.current === null) return;
                const delta = e.clientX - dragStartX.current;
                dragStartX.current = null;
                if (Math.abs(delta) > 48) {
                  goTo(delta < 0 ? safeIdx + 1 : safeIdx - 1);
                }
              }}
              className="relative mx-auto flex min-h-[520px] sm:min-h-[550px] w-full items-center justify-center overflow-x-clip overflow-y-visible py-6 select-none"
              style={{ perspective: "1400px" }}
            >
              {filtered.map((proj, idx) => {
                // Circular offset relative to active card
                let offset = idx - safeIdx;
                if (filtered.length > 2) {
                  if (offset > filtered.length / 2) offset -= filtered.length;
                  if (offset < -filtered.length / 2) offset += filtered.length;
                }
                const isCenter = offset === 0;
                const isVisible = Math.abs(offset) <= 1;
                if (!isVisible && filtered.length > 2) return null;

                return (
                  <article
                    key={proj.id}
                    ref={(el) => {
                      if (isCenter) centerCardRef.current = el;
                    }}
                    style={{
                      transform: isCenter
                        ? "translate3d(0%, 0, 0) scale(1) rotateY(0deg) rotateX(0deg)"
                        : `translate3d(${offset * 68}%, 0, 0) scale(0.82) rotateY(${offset * -24}deg)`,
                      opacity: isCenter ? 1 : 0.42,
                      zIndex: isCenter ? 20 : 10 - Math.abs(offset),
                    }}
                    onMouseEnter={() => {
                      if (isCenter && proj.accentColor) {
                        setSpatialAccentTint(proj.accentColor);
                      }
                    }}
                    onMouseMove={isCenter ? handleStageMouseMove : undefined}
                    onMouseLeave={isCenter ? resetCardTilt : undefined}
                    onClick={() => {
                      if (!isCenter) {
                        goTo(idx);
                      } else {
                        playMechanicalClick();
                        onOpenProject(proj);
                      }
                    }}
                    data-cursor={isCenter ? "OPEN" : "FOCUS"}
                    className={`group absolute w-[92%] max-w-[680px] cursor-pointer overflow-hidden rounded-3xl border shadow-2xl transition-[transform,opacity,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
                      isCenter
                        ? "border-[var(--line-strong)] bg-[var(--surface-solid)]/92 md:backdrop-blur-md"
                        : "hidden md:block border-[var(--line)] bg-[var(--surface-solid)]/75 md:backdrop-blur-sm"
                    }`}
                  >
                    {/* Cursor-tracked specular studio glass sheen */}
                    {isCenter && (
                      <div
                        ref={sheenRef}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300"
                      />
                    )}
                    {/* Visual Stage */}
                    <div className="h-52 w-full border-b border-[var(--line)] sm:h-64">
                      <ProjectVisual project={proj} index={idx} />
                    </div>

                    {/* Card Details */}
                    <div className="p-5 sm:p-7">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--ink-muted)]">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{
                                backgroundColor: proj.accentColor || "#C8FF2E",
                              }}
                            />
                            <span>{proj.category}</span>
                            <span>·</span>
                            <span>{proj.year}</span>
                          </div>
                          <h3 className="mt-1.5 truncate font-display text-2xl font-bold tracking-[-0.02em] text-[var(--ink)] sm:text-3xl">
                            {proj.title}
                          </h3>
                          {proj.subtitle && (
                            <p className="mt-0.5 truncate text-sm text-[var(--ink-muted)]">
                              {proj.subtitle}
                            </p>
                          )}
                        </div>

                        <Link
                          href={`/projects/${proj.slug}`}
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`Read ${proj.title} full case study`}
                          title={`Open ${proj.title} case study page`}
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--line)] text-[var(--ink)] transition-colors group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-ink)]"
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </Link>
                      </div>

                      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                        {proj.summary}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
                        <div className="flex flex-wrap gap-1.5">
                          {proj.techStack.slice(0, 4).map((tech) => (
                            <span
                              key={tech}
                              className="rounded-full border border-[var(--line)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--ink-muted)]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div
                          className="flex items-center gap-2.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {proj.repoUrl && (
                            <a
                              href={proj.repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${proj.title} source code`}
                              className="text-[var(--ink-muted)] hover:text-[var(--ink)]"
                            >
                              <Github className="h-4 w-4" />
                            </a>
                          )}
                          {proj.liveUrl && (
                            <a
                              href={proj.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${proj.title} live demo`}
                              className="text-[var(--ink-muted)] hover:text-[var(--accent)]"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Spatial Stage Controls */}
            <div className="mt-6 flex items-center justify-between gap-4 sm:justify-center">
              <button
                type="button"
                onClick={() => goTo(safeIdx - 1)}
                aria-label="Previous project"
                className="spatial-glass inline-flex h-11 w-11 items-center justify-center rounded-full border text-[var(--ink)] transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-2">
                {filtered.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => goTo(idx)}
                    aria-label={`Inspect ${p.title}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === safeIdx
                        ? "w-8 bg-[var(--accent)]"
                        : "w-2 bg-[var(--line-strong)] hover:bg-[var(--ink)]"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => goTo(safeIdx + 1)}
                aria-label="Next project"
                className="spatial-glass inline-flex h-11 w-11 items-center justify-center rounded-full border text-[var(--ink)] transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            {filtered.length > 1 && (
              <p className="mt-2.5 hidden text-center font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-subtle)] sm:block">
                Use ← / → keys or drag to cycle
              </p>
            )}
          </div>
        )}

        {/* MODE B: Responsive Grid View */}
        {filtered.length > 0 && viewMode === "grid" && (
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((proj, idx) => (
              <article
                key={proj.id}
                data-cursor="OPEN"
                onMouseEnter={() => {
                  if (proj.accentColor) setSpatialAccentTint(proj.accentColor);
                }}
                onClick={() => {
                  playMechanicalClick();
                  onOpenProject(proj);
                }}
                className="group spatial-glass flex cursor-pointer flex-col overflow-hidden rounded-3xl border transition-all duration-300 hover:-translate-y-1 hover:border-[var(--line-strong)]"
              >
                <div className="h-48 w-full border-b border-[var(--line)]">
                  <ProjectVisual project={proj} index={idx} />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-xl font-bold text-[var(--ink)] sm:text-2xl">
                        {proj.title}
                      </h3>
                      <Link
                        href={`/projects/${proj.slug}`}
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`Read ${proj.title} full case study`}
                        className="shrink-0 text-[var(--ink-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm text-[var(--ink-muted)]">
                      {proj.summary}
                    </p>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-1.5 border-t border-[var(--line)] pt-4">
                    {proj.techStack.slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-[var(--line)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--ink-muted)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
