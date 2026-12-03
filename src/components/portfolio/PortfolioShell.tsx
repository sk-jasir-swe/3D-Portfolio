"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type {
  GuestbookEntryRecord,
  InquiryType,
  ProfileRecord,
  ProjectRecord,
} from "@/types/portfolio";
import {
  triggerSpatialShockwave,
  type SpatialTheme,
  type WorldPhysicsMode,
} from "@/lib/spatial-events";
import {
  playShockwaveThump,
  playToggleChime,
  setSoundEnabled,
} from "@/lib/sound-engine";
import { MagneticCursor } from "@/components/portfolio/MagneticCursor";
import { SpatialHeader } from "@/components/portfolio/SpatialHeader";
import { FloatingWorldDock } from "@/components/portfolio/FloatingWorldDock";
import { HeroStage } from "@/components/portfolio/HeroStage";
import { SpatialWorkSection } from "@/components/portfolio/SpatialWorkSection";
import { StackLabSection } from "@/components/portfolio/StackLabSection";
import { ExperienceSection } from "@/components/portfolio/ExperienceSection";
import { GuestbookSection } from "@/components/portfolio/GuestbookSection";
import { SpatialContactSection } from "@/components/portfolio/SpatialContactSection";
import { SpatialFooter } from "@/components/portfolio/SpatialFooter";
import { ProjectCaseDrawer } from "@/components/portfolio/ProjectCaseDrawer";
import { CommandPalette } from "@/components/portfolio/CommandPalette";

const SpatialWorldCanvas = dynamic(
  () =>
    import("@/components/three/SpatialWorldCanvas").then(
      (mod) => mod.SpatialWorldCanvas
    ),
  { ssr: false }
);

interface PortfolioShellProps {
  initialProjects: ProjectRecord[];
  initialProfile: ProfileRecord;
  initialGuestbook: GuestbookEntryRecord[];
}

export function PortfolioShell({
  initialProjects,
  initialProfile,
  initialGuestbook,
}: PortfolioShellProps) {
  const [projects, setProjects] = useState<ProjectRecord[]>(initialProjects);
  const [theme, setTheme] = useState<SpatialTheme>("dark");
  const [physicsMode, setPhysicsMode] = useState<WorldPhysicsMode>("wave");
  const [soundOn, setSoundOn] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [drawerProject, setDrawerProject] = useState<ProjectRecord | null>(
    null
  );
  const [contactMode, setContactMode] = useState<InquiryType>("hire");
  const [prefillSubject, setPrefillSubject] = useState("");
  const [prefillProjectType, setPrefillProjectType] = useState("");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (window.location.hash) {
      const targetId = window.location.hash.slice(1);
      if (targetId && targetId !== "top") {
        document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
      }
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      );
    }
  }, []);

  // Global ⌘K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const scrollToSection = (
    id:
      | "top"
      | "work"
      | "playground"
      | "terminal"
      | "journey"
      | "guestbook"
      | "contact"
  ) => {
    if (id === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToHire = (subjectText?: string, projectType?: string) => {
    setContactMode("hire");
    if (subjectText) setPrefillSubject(subjectText);
    if (projectType) setPrefillProjectType(projectType);
    const el = document.getElementById("contact");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleBuildSimilar = (project: ProjectRecord) => {
    setDrawerProject(null);
    scrollToHire(
      `Build something like ${project.title}`,
      project.category === "3D / WebGL"
        ? "3D / Interactive Site"
        : project.category === "Systems & APIs"
          ? "Backend & APIs"
          : "Full-Stack Web App"
    );
  };

  const handleMetricsUpdated = (metrics: {
    id: string;
    views: number;
    pulses: number;
    demoClicks: number;
  }) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === metrics.id
          ? {
              ...p,
              views: metrics.views,
              pulses: metrics.pulses,
              demoClicks: metrics.demoClicks,
            }
          : p
      )
    );
    setDrawerProject((prev) =>
      prev && prev.id === metrics.id
        ? {
            ...prev,
            views: metrics.views,
            pulses: metrics.pulses,
            demoClicks: metrics.demoClicks,
          }
        : prev
    );
  };

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      playToggleChime(next === "light");
      return next;
    });
    triggerSpatialShockwave(0, 0);
  };

  const toggleSound = () => {
    setSoundOn((prev) => {
      const next = !prev;
      setSoundEnabled(next);
      return next;
    });
  };

  return (
    <div
      data-theme={theme}
      className="relative min-h-screen w-full text-[var(--ink)]"
    >
      {/* Full-Viewport Persistent Interactive 3D World */}
      <SpatialWorldCanvas theme={theme} physicsMode={physicsMode} />

      {/* Subtle Architectural Cinema Film Grain */}
      <div
        aria-hidden="true"
        className="architectural-grain pointer-events-none fixed inset-0 z-[5] opacity-[0.03] mix-blend-overlay"
      />

      {/* Custom Magnetic Desktop Cursor */}
      <MagneticCursor />

      {/* Floating Machined Hardware Header */}
      <SpatialHeader
        profile={initialProfile}
        theme={theme}
        soundOn={soundOn}
        onToggleTheme={toggleTheme}
        onToggleSound={toggleSound}
        onOpenPalette={() => setPaletteOpen(true)}
        onHireClick={() => scrollToHire()}
      />

      {/* Foreground Spatial Sections flowing directly over the living 3D world */}
      <main className="relative z-10">
        <HeroStage
          profile={initialProfile}
          projectCount={projects.length}
          onHireClick={() => scrollToHire()}
        />

        <SpatialWorkSection
          projects={projects}
          onOpenProject={(proj) => setDrawerProject(proj)}
          keyboardDisabled={Boolean(drawerProject) || paletteOpen}
        />

        <StackLabSection
          profile={initialProfile}
          projects={projects}
          theme={theme}
          physicsMode={physicsMode}
          onSelectProject={(proj) => setDrawerProject(proj)}
          onPhysicsChange={setPhysicsMode}
          onSetTheme={setTheme}
          onHireClick={() => scrollToHire()}
        />

        <ExperienceSection profile={initialProfile} />

        <GuestbookSection initialEntries={initialGuestbook} />

        <SpatialContactSection
          profile={initialProfile}
          preferredMode={contactMode}
          prefillSubject={prefillSubject}
          prefillProjectType={prefillProjectType}
        />
      </main>

      <SpatialFooter profile={initialProfile} />

      {/* Floating Interactive 3D Physics & CAD Dock */}
      <FloatingWorldDock
        physicsMode={physicsMode}
        onPhysicsChange={setPhysicsMode}
      />

      {/* Project Case Study Drawer (shared by Work Stage, Terminal & Command Palette) */}
      <ProjectCaseDrawer
        project={drawerProject}
        onClose={() => setDrawerProject(null)}
        onBuildSimilar={handleBuildSimilar}
        onMetricsUpdated={handleMetricsUpdated}
      />

      {/* Monochrome Developer Command Palette (⌘K / Ctrl+K) */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        projects={projects}
        profile={initialProfile}
        theme={theme}
        physicsMode={physicsMode}
        soundOn={soundOn}
        onSelectProject={(proj) => setDrawerProject(proj)}
        onNavigateSection={scrollToSection}
        onHireClick={() => scrollToHire()}
        onToggleTheme={toggleTheme}
        onToggleSound={toggleSound}
        onPhysicsChange={(mode) => {
          setPhysicsMode(mode);
          triggerSpatialShockwave(0, 0);
        }}
        onPulse3D={() => {
          triggerSpatialShockwave(0, 0);
          playShockwaveThump();
        }}
      />
    </div>
  );
}
