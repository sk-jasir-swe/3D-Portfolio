"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Box,
  Check,
  Copy,
  CornerDownLeft,
  Disc,
  FileText,
  FolderKanban,
  Mail,
  Moon,
  Navigation,
  Orbit,
  PenLine,
  Search,
  Sparkles,
  Sun,
  Terminal,
  Volume2,
  VolumeX,
  Waves,
  X,
} from "lucide-react";
import type { ProfileRecord, ProjectRecord } from "@/types/portfolio";
import type { SpatialTheme, WorldPhysicsMode } from "@/lib/spatial-events";
import { playDetentTick, playMechanicalClick } from "@/lib/sound-engine";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  projects: ProjectRecord[];
  profile: ProfileRecord;
  theme: SpatialTheme;
  physicsMode: WorldPhysicsMode;
  soundOn: boolean;
  onSelectProject: (project: ProjectRecord) => void;
  onNavigateSection: (
    id: "top" | "work" | "playground" | "terminal" | "journey" | "guestbook" | "contact"
  ) => void;
  onHireClick: () => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onPhysicsChange: (mode: WorldPhysicsMode) => void;
  onPulse3D: () => void;
}

interface PaletteCommand {
  id: string;
  group: "Projects" | "Navigate" | "3D Engine" | "Connect";
  label: string;
  hint?: string;
  keywords: string;
  icon: React.ComponentType<{ className?: string }>;
  active?: boolean;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  projects,
  profile,
  theme,
  physicsMode,
  soundOn,
  onSelectProject,
  onNavigateSection,
  onHireClick,
  onToggleTheme,
  onToggleSound,
  onPhysicsChange,
  onPulse3D,
}: CommandPaletteProps) {
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setSelectedIdx(0);
    setCopiedEmail(false);
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const commands = useMemo<PaletteCommand[]>(() => {
    const projectItems: PaletteCommand[] = projects.map((project) => ({
      id: `proj-${project.id}`,
      group: "Projects",
      label: project.title,
      hint: `${project.category} · ${project.year}`,
      keywords: `${project.title} ${project.subtitle} ${project.category} ${project.techStack.join(" ")}`,
      icon: FolderKanban,
      run: () => {
        onClose();
        onSelectProject(project);
      },
    }));

    const navItems: PaletteCommand[] = [
      {
        id: "nav-top",
        group: "Navigate",
        label: "Back to Top",
        hint: "Hero Stage",
        keywords: "home top hero start",
        icon: Navigation,
        run: () => {
          onClose();
          onNavigateSection("top");
        },
      },
      {
        id: "nav-work",
        group: "Navigate",
        label: "Selected Work",
        hint: `${projects.length} projects`,
        keywords: "work projects portfolio case studies",
        icon: Navigation,
        run: () => {
          onClose();
          onNavigateSection("work");
        },
      },
      {
        id: "nav-stack",
        group: "Navigate",
        label: "Stack & Lab",
        hint: "Skills & Bio",
        keywords: "about stack skills tech lab",
        icon: Navigation,
        run: () => {
          onClose();
          onNavigateSection("playground");
        },
      },
      {
        id: "nav-terminal",
        group: "Navigate",
        label: "Interactive Terminal (~ skjasir)",
        hint: "Live Shell",
        keywords: "terminal shell cli console commands",
        icon: Terminal,
        run: () => {
          onClose();
          onNavigateSection("terminal");
        },
      },
      {
        id: "nav-journey",
        group: "Navigate",
        label: "Experience Timeline",
        hint: `${profile.experience?.length ?? 0} roles`,
        keywords: "experience career journey timeline work history",
        icon: Navigation,
        run: () => {
          onClose();
          onNavigateSection("journey");
        },
      },
      {
        id: "nav-guestbook",
        group: "Navigate",
        label: "Leave a Mark (Guestbook)",
        hint: "Visitor Wall",
        keywords: "guestbook sign wall note mark",
        icon: PenLine,
        run: () => {
          onClose();
          onNavigateSection("guestbook");
        },
      },
      {
        id: "nav-hire",
        group: "Navigate",
        label: "Hire Me / Scope Builder",
        hint: "Direct Brief",
        keywords: "contact hire scope estimator message email brief",
        icon: Mail,
        run: () => {
          onClose();
          onHireClick();
        },
      },
    ];

    const engineItems: PaletteCommand[] = [
      {
        id: "mode-wave",
        group: "3D Engine",
        label: "3D Mode: Wave Field",
        hint: physicsMode === "wave" ? "Active" : "Switch",
        keywords: "3d physics wave matrix",
        icon: Waves,
        active: physicsMode === "wave",
        run: () => {
          onPhysicsChange("wave");
          onClose();
        },
      },
      {
        id: "mode-gravity",
        group: "3D Engine",
        label: "3D Mode: Gravity Well",
        hint: physicsMode === "gravity" ? "Active" : "Switch",
        keywords: "3d physics gravity crater",
        icon: Disc,
        active: physicsMode === "gravity",
        run: () => {
          onPhysicsChange("gravity");
          onClose();
        },
      },
      {
        id: "mode-vortex",
        group: "3D Engine",
        label: "3D Mode: Vortex Spiral",
        hint: physicsMode === "vortex" ? "Active" : "Switch",
        keywords: "3d physics vortex spiral",
        icon: Orbit,
        active: physicsMode === "vortex",
        run: () => {
          onPhysicsChange("vortex");
          onClose();
        },
      },
      {
        id: "mode-blueprint",
        group: "3D Engine",
        label: "3D Mode: Blueprint CAD",
        hint: physicsMode === "blueprint" ? "Active" : "Wireframe",
        keywords: "3d blueprint cad wireframe architecture",
        icon: Box,
        active: physicsMode === "blueprint",
        run: () => {
          onPhysicsChange("blueprint");
          onClose();
        },
      },
      {
        id: "action-pulse",
        group: "3D Engine",
        label: "Fire 3D Shockwave Pulse",
        hint: "Ripple Field",
        keywords: "pulse shockwave explode 3d",
        icon: Sparkles,
        run: () => {
          onPulse3D();
          onClose();
        },
      },
      {
        id: "action-theme",
        group: "3D Engine",
        label:
          theme === "dark"
            ? "Switch to Light Gallery"
            : "Switch to Dark Obsidian",
        hint: theme === "dark" ? "Currently Dark" : "Currently Light",
        keywords: "theme dark light lighting mode",
        icon: theme === "dark" ? Sun : Moon,
        run: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: "action-sound",
        group: "3D Engine",
        label: soundOn ? "Mute Tactile Audio" : "Enable Tactile Audio",
        hint: soundOn ? "Sound On" : "Muted",
        keywords: "sound audio mute volume click sfx",
        icon: soundOn ? Volume2 : VolumeX,
        run: () => {
          onToggleSound();
        },
      },
    ];

    const connectItems: PaletteCommand[] = [
      ...(profile.resumeUrl
        ? [
            {
              id: "connect-resume",
              group: "Connect" as const,
              label: "View / Download Resume PDF",
              hint: "PDF",
              keywords: "resume cv pdf download experience",
              icon: FileText,
              run: () => {
                window.open(profile.resumeUrl, "_blank", "noopener,noreferrer");
                onClose();
              },
            },
          ]
        : []),
      {
        id: "connect-copy-email",
        group: "Connect",
        label: copiedEmail ? "Email Copied to Clipboard" : `Copy ${profile.email}`,
        hint: copiedEmail ? "Copied" : "Clipboard",
        keywords: `copy email mail ${profile.email}`,
        icon: copiedEmail ? Check : Copy,
        run: () => {
          void navigator.clipboard?.writeText(profile.email).catch(() => {});
          setCopiedEmail(true);
          setTimeout(() => {
            setCopiedEmail(false);
            onClose();
          }, 700);
        },
      },
      ...[
        { id: "github", label: "Open GitHub", url: profile.githubUrl },
        { id: "linkedin", label: "Open LinkedIn", url: profile.linkedinUrl },
        { id: "x", label: "Open X / Twitter", url: profile.xUrl },
      ]
        .filter((s) => Boolean(s.url))
        .map<PaletteCommand>((s) => ({
          id: `connect-${s.id}`,
          group: "Connect",
          label: s.label,
          hint: "External",
          keywords: `${s.label} social link profile`,
          icon: ArrowUpRight,
          run: () => {
            window.open(s.url, "_blank", "noopener,noreferrer");
            onClose();
          },
        })),
    ];

    return [...projectItems, ...navItems, ...engineItems, ...connectItems];
  }, [
    projects,
    profile,
    theme,
    physicsMode,
    soundOn,
    copiedEmail,
    onClose,
    onSelectProject,
    onNavigateSection,
    onHireClick,
    onToggleTheme,
    onToggleSound,
    onPhysicsChange,
    onPulse3D,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) ||
        cmd.group.toLowerCase().includes(q) ||
        cmd.keywords.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  const safeIdx =
    filtered.length > 0 ? Math.min(selectedIdx, filtered.length - 1) : 0;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (filtered.length > 0) {
          playDetentTick();
          setSelectedIdx((prev) => (prev + 1) % filtered.length);
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (filtered.length > 0) {
          playDetentTick();
          setSelectedIdx(
            (prev) => (prev - 1 + filtered.length) % filtered.length
          );
        }
      } else if (e.key === "Enter") {
        const activeCmd = filtered[safeIdx];
        if (activeCmd) {
          e.preventDefault();
          playMechanicalClick();
          activeCmd.run();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, filtered, safeIdx, onClose]);

  useEffect(() => {
    const container = listRef.current;
    if (!container) return;
    const el = container.querySelector<HTMLElement>(
      `[data-cmd-index="${safeIdx}"]`
    );
    el?.scrollIntoView({ block: "nearest" });
  }, [safeIdx]);

  if (!mounted) return null;

  const grouped: Array<{
    group: PaletteCommand["group"];
    items: Array<{ cmd: PaletteCommand; flatIdx: number }>;
  }> = [];
  filtered.forEach((cmd, flatIdx) => {
    const existing = grouped.find((g) => g.group === cmd.group);
    if (existing) existing.items.push({ cmd, flatIdx });
    else grouped.push({ group: cmd.group, items: [{ cmd, flatIdx }] });
  });

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          data-interactive="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[140] flex items-start justify-center bg-black/65 px-4 pt-[12vh] backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Command Palette"
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--line-strong)] bg-[var(--surface-solid)] text-[var(--ink)] shadow-2xl"
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 border-b border-[var(--line)] px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects, 3D modes, or actions..."
                className="w-full bg-transparent text-sm text-[var(--ink)] placeholder-[var(--ink-subtle)] outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Command Palette"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--line)] text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Results List */}
            <div
              ref={listRef}
              className="max-h-[54vh] overflow-y-auto p-2 space-y-3"
            >
              {grouped.length === 0 ? (
                <div className="py-10 text-center font-mono text-xs text-[var(--ink-subtle)]">
                  No matching commands for &ldquo;{query}&rdquo;
                </div>
              ) : (
                grouped.map((section) => (
                  <div key={section.group}>
                    <div className="px-3 pb-1 pt-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-subtle)]">
                      {section.group}
                    </div>
                    <div className="space-y-0.5">
                      {section.items.map(({ cmd, flatIdx }) => {
                        const Icon = cmd.icon;
                        const isSelected = flatIdx === safeIdx;
                        return (
                          <button
                            key={cmd.id}
                            type="button"
                            data-cmd-index={flatIdx}
                            onMouseEnter={() => setSelectedIdx(flatIdx)}
                            onClick={() => {
                              playMechanicalClick();
                              cmd.run();
                            }}
                            className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-[var(--ink)] text-[var(--surface)]"
                                : "text-[var(--ink)] hover:bg-[var(--ink)]/6"
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <Icon
                                className={`h-4 w-4 shrink-0 ${
                                  isSelected
                                    ? "text-[var(--surface)]"
                                    : cmd.active
                                      ? "text-[var(--accent)]"
                                      : "text-[var(--ink-muted)]"
                                }`}
                              />
                              <span className="truncate font-medium">
                                {cmd.label}
                              </span>
                            </span>
                            {cmd.hint && (
                              <span
                                className={`shrink-0 font-mono text-[10px] uppercase tracking-[0.1em] ${
                                  isSelected
                                    ? "opacity-75"
                                    : "text-[var(--ink-subtle)]"
                                }`}
                              >
                                {cmd.hint}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Key Hints */}
            <div className="flex items-center justify-between border-t border-[var(--line)] bg-[var(--surface)]/50 px-4 py-2.5 font-mono text-[10px] text-[var(--ink-subtle)]">
              <div className="flex items-center gap-3">
                <span>↑↓ Navigate</span>
                <span className="inline-flex items-center gap-1">
                  <CornerDownLeft className="h-3 w-3" /> Select
                </span>
              </div>
              <span>ESC Close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
