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
import { SpatialHeader } from "@/components/portfolio/SpatialHeader";
import { FloatingWorldDock } from "@/components/portfolio/FloatingWorldDock";
import { HeroStage } from "@/components/portfolio/HeroStage";
import { SpatialWorkSection } from "@/components/portfolio/SpatialWorkSection";
import { StackLabSection } from "@/components/portfolio/StackLabSection";
import { ExperienceSection } from "@/components/portfolio/ExperienceSection";
import { GuestbookSection } from "@/components/portfolio/GuestbookSection";
import { SpatialContactSection } from "@/components/portfolio/SpatialContactSection";
import { SpatialFooter } from "@/components/portfolio/SpatialFooter";

const SpatialWorldCanvas = dynamic(
  () =>
    import("@/components/three/SpatialWorldCanvas").then(
      (mod) => mod.SpatialWorldCanvas
    ),
  { ssr: false }
);

const MagneticCursor = dynamic(
  () =>
    import("@/components/portfolio/MagneticCursor").then(
      (mod) => mod.MagneticCursor
    ),
  { ssr: false }
);

const ProjectCaseDrawer = dynamic(
  () =>
    import("@/components/portfolio/ProjectCaseDrawer").then(
      (mod) => mod.ProjectCaseDrawer
    ),
  { ssr: false }
);

const CommandPalette = dynamic(
  () =>
    import("@/components/portfolio/CommandPalette").then(
      (mod) => mod.CommandPalette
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
  const [mount3D, setMount3D] = useState(false);
  const [mountCursor, setMountCursor] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Progressive 3D hydration: never block initial paint/LCP/hydration;
  // load 3D immediately on any user interaction or once the browser is idle after load.
  useEffect(() => {
    let activated = false;
    let idleId: number | null = null;
    let timerId: number | null = null;

    const activate = () => {
      if (activated) return;
      activated = true;
      setMount3D(true);
      cleanupListeners();
    };

    const cleanupListeners = () => {
      window.removeEventListener("pointerdown", activate);
      window.removeEventListener("pointermove", activate);
      window.removeEventListener("touchstart", activate);
      window.removeEventListener("wheel", activate);
      window.removeEventListener("scroll", activate);
      window.removeEventListener("keydown", activate);
      window.removeEventListener("load", scheduleIdle);
      if (timerId !== null) window.clearTimeout(timerId);
      if (idleId !== null && "cancelIdleCallback" in window) {
        (
          window as unknown as { cancelIdleCallback: (id: number) => void }
        ).cancelIdleCallback(idleId);
      }
    };

    const scheduleIdle = () => {
      // Respect explicit Data Saver preference unless user interacts
      const conn = (
        navigator as Navigator & { connection?: { saveData?: boolean } }
      ).connection;
      if (conn?.saveData) return;

      const isMobile = window.innerWidth < 768;
      // Wait for initial paint, fonts, and hydration to settle cleanly
      timerId = window.setTimeout(
        () => {
          if ("requestIdleCallback" in window) {
            idleId = (
              window as unknown as {
                requestIdleCallback: (
                  cb: () => void,
                  opts?: { timeout: number }
                ) => number;
              }
            ).requestIdleCallback(activate, { timeout: 2500 });
          } else {
            activate();
          }
        },
        isMobile ? 2800 : 1400
      );
    };

    window.addEventListener("pointerdown", activate, {
      passive: true,
      once: true,
    });
    window.addEventListener("pointermove", activate, {
      passive: true,
      once: true,
    });
    window.addEventListener("touchstart", activate, {
      passive: true,
      once: true,
    });
    window.addEventListener("wheel", activate, { passive: true, once: true });
    window.addEventListener("scroll", activate, { passive: true, once: true });
    window.addEventListener("keydown", activate, { once: true });

    if (document.readyState === "complete") {
      scheduleIdle();
    } else {
      window.addEventListener("load", scheduleIdle, { once: true });
    }

    return cleanupListeners;
  }, []);

  // Only load custom desktop cursor on fine-pointer devices after first mouse move
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const enable = () => setMountCursor(true);
    window.addEventListener("mousemove", enable, { passive: true, once: true });
    return () => window.removeEventListener("mousemove", enable);
  }, []);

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
    setMount3D(true);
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

  const handlePhysicsChange = (mode: WorldPhysicsMode) => {
    setMount3D(true);
    setPhysicsMode(mode);
  };

  return (
    <div
      data-theme={theme}
      className="relative min-h-screen w-full text-[var(--ink)]"
    >
      {/* Instant zero-JS studio architectural backdrop */}
      <div
        aria-hidden="true"
        className="spatial-backdrop pointer-events-none fixed inset-0 z-0"
      />

      {/* Progressive Full-Viewport Interactive 3D World */}
      {mount3D && (
        <SpatialWorldCanvas theme={theme} physicsMode={physicsMode} />
      )}

      {/* Custom Magnetic Desktop Cursor (loaded only on desktop pointer devices) */}
      {mountCursor && <MagneticCursor />}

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
          onPhysicsChange={handlePhysicsChange}
          onSetTheme={(next) => {
            setMount3D(true);
            setTheme(next);
          }}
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
        onPhysicsChange={handlePhysicsChange}
      />

      {/* Lazy-Loaded Project Case Study Drawer (only loaded when a project is opened) */}
      {drawerProject && (
        <ProjectCaseDrawer
          project={drawerProject}
          onClose={() => setDrawerProject(null)}
          onBuildSimilar={handleBuildSimilar}
          onMetricsUpdated={handleMetricsUpdated}
        />
      )}

      {/* Lazy-Loaded Monochrome Developer Command Palette (⌘K / Ctrl+K) */}
      {paletteOpen && (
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
            handlePhysicsChange(mode);
            triggerSpatialShockwave(0, 0);
          }}
          onPulse3D={() => {
            setMount3D(true);
            triggerSpatialShockwave(0, 0);
            playShockwaveThump();
          }}
        />
      )}
    </div>
  );
}
