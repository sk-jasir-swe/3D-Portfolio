"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ExternalLink,
  Eye,
  Github,
  Sparkles,
  X,
} from "lucide-react";
import type { ProjectRecord } from "@/types/portfolio";
import { triggerSpatialShockwave } from "@/lib/spatial-events";
import {
  playDetentTick,
  playMechanicalClick,
  playShockwaveThump,
} from "@/lib/sound-engine";

interface ProjectCaseDrawerProps {
  project: ProjectRecord | null;
  onClose: () => void;
  onBuildSimilar: (project: ProjectRecord) => void;
  onMetricsUpdated?: (metrics: {
    id: string;
    views: number;
    pulses: number;
    demoClicks: number;
  }) => void;
}

const PULSED_STORAGE_KEY = "skj_pulsed_projects";
const VIEWED_SESSION_KEY = "skj_viewed_projects";

function readIdSet(storage: Storage, key: string): Set<string> {
  try {
    const raw = storage.getItem(key);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function writeIdSet(storage: Storage, key: string, set: Set<string>): void {
  try {
    storage.setItem(key, JSON.stringify(Array.from(set)));
  } catch {
    // ignore storage quota issues
  }
}

export function ProjectCaseDrawer({
  project,
  onClose,
  onBuildSimilar,
  onMetricsUpdated,
}: ProjectCaseDrawerProps) {
  const [mounted, setMounted] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [hasPulsed, setHasPulsed] = useState(false);
  const [pulsing, setPulsing] = useState(false);
  const [pulseCount, setPulseCount] = useState(0);
  const [viewCount, setViewCount] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  const slides = useMemo(() => {
    if (!project) return [];
    const list: string[] = [];
    if (project.coverImage) list.push(project.coverImage);
    for (const url of project.galleryImages ?? []) {
      if (url && !list.includes(url)) list.push(url);
    }
    return list;
  }, [project]);

  useEffect(() => {
    setActiveSlide(0);
    if (!project) return;
    setPulseCount(project.pulses ?? 0);
    setViewCount(project.views ?? 0);

    const pulsed = readIdSet(window.localStorage, PULSED_STORAGE_KEY);
    setHasPulsed(pulsed.has(project.id));

    const viewed = readIdSet(window.sessionStorage, VIEWED_SESSION_KEY);
    if (!viewed.has(project.id)) {
      viewed.add(project.id);
      writeIdSet(window.sessionStorage, VIEWED_SESSION_KEY, viewed);
      void fetch(`/api/projects/${project.id}/engage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "view" }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.metrics) {
            setViewCount(data.metrics.views);
            setPulseCount(data.metrics.pulses);
            onMetricsUpdated?.(data.metrics);
          }
        })
        .catch(() => {});
    }
  }, [project?.id]);

  const handlePulse = async () => {
    if (!project || hasPulsed || pulsing) return;
    setPulsing(true);
    setHasPulsed(true);
    setPulseCount((c) => c + 1);
    triggerSpatialShockwave(0, 0);
    playShockwaveThump();

    const pulsed = readIdSet(window.localStorage, PULSED_STORAGE_KEY);
    pulsed.add(project.id);
    writeIdSet(window.localStorage, PULSED_STORAGE_KEY, pulsed);

    try {
      const res = await fetch(`/api/projects/${project.id}/engage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "pulse" }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.metrics) {
          setPulseCount(data.metrics.pulses);
          setViewCount(data.metrics.views);
          onMetricsUpdated?.(data.metrics);
        }
      }
    } catch {
      // keep optimistic feedback
    } finally {
      setPulsing(false);
    }
  };

  const trackDemoClick = () => {
    if (!project) return;
    void fetch(`/api/projects/${project.id}/engage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "demo" }),
      keepalive: true,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.metrics) onMetricsUpdated?.(data.metrics);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (slides.length > 1 && e.key === "ArrowRight") {
        e.preventDefault();
        playDetentTick();
        setActiveSlide((prev) => (prev + 1) % slides.length);
      } else if (slides.length > 1 && e.key === "ArrowLeft") {
        e.preventDefault();
        playDetentTick();
        setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [project, onClose, slides.length]);

  if (!mounted) return null;

  const safeSlide =
    slides.length > 0 ? Math.min(activeSlide, slides.length - 1) : 0;

  return createPortal(
    <AnimatePresence>
      {project && (
        <motion.div
          data-interactive="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[120] flex justify-end bg-black/70 backdrop-blur-md"
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 310 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex h-full w-full max-w-2xl flex-col overflow-y-auto border-l border-[var(--line)] bg-[var(--surface-solid)] text-[var(--ink)] shadow-2xl"
          >
            {/* Sticky Header */}
            <div className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--surface-solid)]/92 backdrop-blur-xl px-5 py-4 sm:px-8">
              <div className="flex min-w-0 items-center gap-2.5 text-xs text-[var(--ink-muted)]">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: project.accentColor || "#C8FF2E" }}
                />
                <span className="truncate font-mono uppercase tracking-[0.14em]">
                  {project.category} · {project.year}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[11px] text-[var(--ink-subtle)]">
                  <span>·</span>
                  <Eye className="h-3 w-3" />
                  <span>{viewCount}</span>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handlePulse()}
                  disabled={hasPulsed || pulsing}
                  title={
                    hasPulsed
                      ? "You gave this build a Pulse"
                      : "Give this build a Pulse"
                  }
                  className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 font-mono text-xs transition-all cursor-pointer ${
                    hasPulsed
                      ? "border-[var(--accent)]/60 bg-[var(--accent)]/12 text-[var(--accent)]"
                      : "border-[var(--line)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{hasPulsed ? "Pulsed" : "Pulse"}</span>
                  <span className="opacity-80">· {pulseCount}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close project details"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] text-[var(--ink-muted)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Cover & Interactive Multi-Image Gallery */}
            {slides.length > 0 ? (
              <div className="shrink-0 border-b border-[var(--line)]">
                <div className="relative h-60 w-full overflow-hidden bg-black/40 sm:h-80">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={slides[safeSlide]}
                      src={slides[safeSlide]}
                      alt={`${project.title} preview ${safeSlide + 1}`}
                      initial={{ opacity: 0, scale: 1.02 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.99 }}
                      transition={{ duration: 0.24 }}
                      className="h-full w-full object-cover"
                    />
                  </AnimatePresence>

                  {slides.length > 1 && (
                    <>
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/65 to-transparent" />
                      <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
                        <span className="rounded-full border border-white/15 bg-black/70 px-2.5 py-1 font-mono text-[10px] text-white/90 backdrop-blur-md">
                          {String(safeSlide + 1).padStart(2, "0")} /{" "}
                          {String(slides.length).padStart(2, "0")}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            playDetentTick();
                            setActiveSlide(
                              (prev) => (prev - 1 + slides.length) % slides.length
                            );
                          }}
                          aria-label="Previous screenshot"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white backdrop-blur-md transition-colors hover:border-white cursor-pointer"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playDetentTick();
                            setActiveSlide((prev) => (prev + 1) % slides.length);
                          }}
                          aria-label="Next screenshot"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white backdrop-blur-md transition-colors hover:border-white cursor-pointer"
                        >
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {slides.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto bg-[var(--surface)]/55 px-5 py-3 sm:px-8">
                    {slides.map((src, idx) => (
                      <button
                        key={`${src}-${idx}`}
                        type="button"
                        onClick={() => {
                          playDetentTick();
                          setActiveSlide(idx);
                        }}
                        aria-label={`View screenshot ${idx + 1}`}
                        className={`relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border transition-all cursor-pointer ${
                          idx === safeSlide
                            ? "border-[var(--accent)] ring-1 ring-[var(--accent)] opacity-100"
                            : "border-[var(--line)] opacity-55 hover:opacity-90"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt={`${project.title} thumbnail ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div
                className="relative flex h-44 w-full shrink-0 items-end justify-between overflow-hidden border-b border-[var(--line)] p-6 sm:h-52 sm:p-8"
                style={{
                  background: `radial-gradient(circle at 80% 20%, ${project.accentColor || "#C8FF2E"}40, transparent 62%)`,
                }}
              >
                <span className="truncate max-w-[78%] font-display text-4xl font-extrabold uppercase tracking-[-0.04em] opacity-15 sm:text-6xl">
                  {project.title.split(" ")[0]}
                </span>
                <span
                  className="h-3 w-16 rounded-full"
                  style={{ backgroundColor: project.accentColor || "#C8FF2E" }}
                />
              </div>
            )}

            {/* Content */}
            <div className="flex-1 space-y-7 p-5 sm:p-8">
              <div>
                <h2 className="font-display text-3xl font-bold leading-tight tracking-[-0.03em] sm:text-5xl">
                  {project.title}
                </h2>
                {project.subtitle && (
                  <p className="mt-2 text-base text-[var(--ink-muted)] sm:text-lg">
                    {project.subtitle}
                  </p>
                )}
              </div>

              {/* Meta Row */}
              <div className="grid grid-cols-2 gap-4 rounded-2xl border border-[var(--line)] p-4 sm:grid-cols-3">
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-subtle)]">
                    Role
                  </span>
                  <span className="mt-1 block text-sm font-medium">
                    {project.role}
                  </span>
                </div>
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-subtle)]">
                    Client / Domain
                  </span>
                  <span className="mt-1 block text-sm font-medium">
                    {project.client}
                  </span>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-subtle)]">
                    Year
                  </span>
                  <span className="mt-1 block text-sm font-medium">
                    {project.year}
                  </span>
                </div>
              </div>

              <p className="text-base leading-relaxed text-[var(--ink)]/90">
                {project.summary}
              </p>

              {(project.challenge || project.architecture) && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {project.challenge && (
                    <div className="rounded-2xl border border-[var(--line)] p-5">
                      <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-subtle)]">
                        The Problem
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-muted)]">
                        {project.challenge}
                      </p>
                    </div>
                  )}
                  {project.architecture && (
                    <div className="rounded-2xl border border-[var(--line)] p-5">
                      <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-subtle)]">
                        How I Built It
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-muted)]">
                        {project.architecture}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {project.highlights.length > 0 && (
                <div>
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-subtle)]">
                    Results &amp; Highlights
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {project.highlights.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--ink)]/90"
                      >
                        <Check className="mt-1 h-4 w-4 shrink-0 text-[var(--accent)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-subtle)]">
                  Built With
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[var(--line)] px-3 py-1 font-mono text-xs text-[var(--ink-muted)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Sticky Bottom Bar */}
            <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] bg-[var(--surface-solid)]/95 backdrop-blur-xl px-5 py-4 sm:px-8">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/projects/${project.slug}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] px-4 py-2 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <span>Full Page</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={trackDemoClick}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-4 py-2 text-xs font-medium transition-colors hover:bg-[var(--ink)] hover:text-[var(--surface)]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Live Demo</span>
                  </a>
                )}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] px-4 py-2 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>Code</span>
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  playMechanicalClick();
                  onBuildSimilar(project);
                }}
                className="hardware-accent-3d inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold cursor-pointer"
              >
                <span>Build Something Like This</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
