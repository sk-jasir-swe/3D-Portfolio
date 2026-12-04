"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Briefcase, Check, FileText, MapPin } from "lucide-react";
import type { ProfileRecord } from "@/types/portfolio";
import { triggerSpatialShockwave } from "@/lib/spatial-events";
import { playDetentTick, playMechanicalClick } from "@/lib/sound-engine";

export function ExperienceSection({ profile }: { profile: ProfileRecord }) {
  const experience = profile.experience ?? [];
  const [activeId, setActiveId] = useState<string>(experience[0]?.id ?? "");

  if (experience.length === 0 && !profile.resumeUrl) {
    return null;
  }

  const active =
    experience.find((item) => item.id === activeId) ?? experience[0] ?? null;

  return (
    <section
      id="journey"
      className="relative z-10 px-4 py-16 sm:px-6 md:px-10 md:py-24"
    >
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              Experience &amp; Track Record
            </p>
            <h2 className="mt-2 font-display text-[clamp(2rem,5vw,4rem)] font-bold leading-[0.96] tracking-[-0.035em] text-[var(--ink)]">
              Where I&apos;ve Shipped
            </h2>
          </div>

          {profile.resumeUrl && (
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playMechanicalClick()}
              className="hardware-bezel-3d hardware-bezel-3d-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium text-[var(--ink)] cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>Resume PDF</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        {experience.length > 0 && active && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Interactive Timeline Rail */}
            <div className="space-y-2.5 lg:col-span-5">
              {experience.map((item, idx) => {
                const isSelected = item.id === active.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveId(item.id);
                      playDetentTick();
                      triggerSpatialShockwave(0, 0);
                    }}
                    className={`w-full rounded-2xl border p-4 text-left transition-all cursor-pointer sm:p-5 ${
                      isSelected
                        ? "spatial-glass border-[var(--accent)]/60 shadow-lg"
                        : "spatial-glass border-[var(--line)] opacity-75 hover:opacity-100 hover:border-[var(--line-strong)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                      <span
                        className={
                          isSelected
                            ? "text-[var(--accent)] font-semibold"
                            : "text-[var(--ink-subtle)]"
                        }
                      >
                        {item.period}
                      </span>
                      <span className="text-[var(--ink-subtle)]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <div className="mt-1.5 font-display text-lg font-bold text-[var(--ink)] sm:text-xl">
                      {item.role}
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--ink-muted)]">
                      {item.company}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Milestone Details */}
            <div className="spatial-glass rounded-3xl border p-6 sm:p-8 lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-5">
                    <div>
                      <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
                        <Briefcase className="h-3.5 w-3.5" />
                        <span>{active.company}</span>
                      </div>
                      <h3 className="mt-1.5 font-display text-2xl font-bold text-[var(--ink)] sm:text-3xl">
                        {active.role}
                      </h3>
                    </div>
                    <div className="text-right font-mono text-xs text-[var(--ink-muted)]">
                      <div>{active.period}</div>
                      {active.location && (
                        <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-[var(--ink-subtle)]">
                          <MapPin className="h-3 w-3" />
                          <span>{active.location}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {active.summary && (
                    <p className="mt-5 text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
                      {active.summary}
                    </p>
                  )}

                  {active.highlights.length > 0 && (
                    <ul className="mt-5 space-y-2.5 border-t border-[var(--line)] pt-5">
                      {active.highlights.map((h, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--ink)]/90"
                        >
                          <Check className="mt-1 h-4 w-4 shrink-0 text-[var(--accent)]" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
