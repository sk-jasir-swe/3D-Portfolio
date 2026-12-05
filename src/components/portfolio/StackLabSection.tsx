"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FileText, Play, Sparkles } from "lucide-react";
import type { ProfileRecord, ProjectRecord, SkillRecord } from "@/types/portfolio";
import {
  setSpatialAccentTint,
  triggerSpatialShockwave,
  type SpatialTheme,
  type WorldPhysicsMode,
} from "@/lib/spatial-events";
import { playDetentTick, playMechanicalClick } from "@/lib/sound-engine";
import { InteractiveTerminal } from "@/components/portfolio/InteractiveTerminal";

interface StackLabSectionProps {
  profile: ProfileRecord;
  projects: ProjectRecord[];
  theme: SpatialTheme;
  physicsMode: WorldPhysicsMode;
  onSelectProject: (project: ProjectRecord) => void;
  onPhysicsChange: (mode: WorldPhysicsMode) => void;
  onSetTheme: (theme: SpatialTheme) => void;
  onHireClick: () => void;
}

export function StackLabSection({
  profile,
  projects,
  theme,
  physicsMode,
  onSelectProject,
  onPhysicsChange,
  onSetTheme,
  onHireClick,
}: StackLabSectionProps) {
  const skills = profile.skills ?? [];
  const [selectedId, setSelectedId] = useState<string | null>(
    skills[0]?.id ?? null
  );

  const handleSelect = (
    skill: SkillRecord,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    setSelectedId(skill.id);
    setSpatialAccentTint(skill.tint);
    playDetentTick();
    const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    const ny = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
    triggerSpatialShockwave(nx, ny);
  };

  return (
    <section
      id="playground"
      onMouseLeave={() => setSpatialAccentTint(null)}
      className="cv-auto relative z-10 py-20 px-4 sm:px-6 md:px-10 md:py-28"
    >
      <div className="mx-auto max-w-[1600px]">
        <div className="relative isolate mb-6 grid overflow-hidden rounded-3xl border border-[#38434c] bg-[#0d141b] text-[#f3f5f7] sm:grid-cols-[1fr_40%] lg:mb-8">
          <div className="z-10 p-5 sm:p-8">
            <h2 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Stack the Slabs
            </h2>
            <p className="mt-2 max-w-sm text-sm text-[#bec8d2]">
              Time each drop to build a tower of glass and metal. How high can you go?
            </p>
            <Link href="/playground/stack-the-slabs" prefetch={false} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#c8ff2e] px-5 text-sm font-semibold text-[#111805] hover:bg-[#daff75]">
              <Play size={15} aria-hidden="true" /> Play Stack the Slabs
            </Link>
          </div>
          <div aria-hidden="true" className="h-32 bg-[url('/games/stack-the-slabs.webp')] bg-cover bg-center sm:h-auto" />
        </div>
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left: Human Bio + Stats + Resume */}
          <div className="spatial-glass flex flex-col justify-between rounded-3xl border p-6 sm:p-8 lg:col-span-5">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                About {profile.name} · Portfolio &amp; Stack
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold leading-[1.02] tracking-[-0.03em] text-[var(--ink)] sm:text-4xl md:text-5xl">
                Full-stack depth, frontend feel.
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
                {profile.bio}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[var(--line)] pt-6">
              <div>
                <div className="font-display text-3xl font-bold text-[var(--ink)] sm:text-4xl">
                  {profile.yearsExperience}
                </div>
                <div className="mt-1 text-xs text-[var(--ink-muted)]">
                  Years shipping full-stack web apps
                </div>
              </div>
              <div>
                <div className="font-display text-3xl font-bold text-[var(--ink)] sm:text-4xl">
                  End-to-End
                </div>
                <div className="mt-1 text-xs text-[var(--ink-muted)]">
                  From MongoDB schema to WebGL polish
                </div>
              </div>
            </div>

            {profile.resumeUrl && (
              <div className="mt-6 border-t border-[var(--line)] pt-5">
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playMechanicalClick()}
                  className="hardware-bezel-3d hardware-bezel-3d-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium text-[var(--ink)] cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>View / Download Resume</span>
                </a>
              </div>
            )}
          </div>

          {/* Right: Admin-Managed 3D Skill Board + Interactive Live Shell */}
          <div className="space-y-6 lg:col-span-7">
            <div className="spatial-glass rounded-3xl border p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  Tap a skill to ripple the 3D field
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--accent)]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Interactive</span>
                </span>
              </div>

              {skills.length === 0 ? (
                <p className="mt-5 font-mono text-xs text-[var(--ink-muted)]">
                  No skills listed yet.
                </p>
              ) : (
                <div className="mt-5 flex flex-wrap gap-2.5">
                  {skills.map((skill) => {
                    const isActive = selectedId === skill.id;
                    return (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={(e) => handleSelect(skill, e)}
                        className={`group inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-medium transition-all cursor-pointer sm:text-sm ${
                          isActive
                            ? "border-transparent bg-[var(--ink)] text-[var(--surface)] scale-[1.03]"
                            : "border-[var(--line)] bg-[var(--surface-solid)]/60 text-[var(--ink)] hover:border-[var(--line-strong)]"
                        }`}
                      >
                        <span
                          className="h-2 w-2 rounded-full transition-transform group-hover:scale-125"
                          style={{ backgroundColor: skill.tint }}
                        />
                        <span>{skill.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <InteractiveTerminal
              profile={profile}
              projects={projects}
              theme={theme}
              physicsMode={physicsMode}
              onSelectProject={onSelectProject}
              onPhysicsChange={onPhysicsChange}
              onSetTheme={onSetTheme}
              onHireClick={onHireClick}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
