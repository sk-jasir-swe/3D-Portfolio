"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Command,
  Moon,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { ProfileRecord } from "@/types/portfolio";
import { triggerBrandPulse, type SpatialTheme } from "@/lib/spatial-events";
import {
  playDetentTick,
  playMechanicalClick,
  playShockwaveThump,
} from "@/lib/sound-engine";
import { MagneticButton } from "@/components/portfolio/MagneticButton";

type NavSectionId = "work" | "playground" | "contact";

const NAV_ITEMS: Array<{ id: NavSectionId; label: string }> = [
  { id: "work", label: "Work" },
  { id: "playground", label: "Stack & Lab" },
  { id: "contact", label: "Contact" },
];

interface SpatialHeaderProps {
  profile: ProfileRecord;
  theme: SpatialTheme;
  soundOn: boolean;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onOpenPalette: () => void;
  onHireClick: () => void;
}

export function SpatialHeader({
  profile,
  theme,
  soundOn,
  onToggleTheme,
  onToggleSound,
  onOpenPalette,
  onHireClick,
}: SpatialHeaderProps) {
  const [pulseKey, setPulseKey] = useState(0);
  const [activeSection, setActiveSection] = useState<NavSectionId | null>(null);

  useEffect(() => {
    const updateActive = () => {
      const triggerY = window.innerHeight * 0.38;
      let current: NavSectionId | null = null;
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY && rect.bottom > 120) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };

    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
    };
  }, []);

  const scrollToSection = (id: string) => {
    if (id === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const handleBrandClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const nx = (cx / Math.max(window.innerWidth, 1)) * 2 - 1;
    const ny = -((cy / Math.max(window.innerHeight, 1)) * 2 - 1);

    setPulseKey((k) => k + 1);
    triggerBrandPulse(nx, ny);
    playShockwaveThump();
    scrollToSection("top");
  };

  const brandChars = Array.from(profile.name);

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 py-3.5 sm:px-6 md:px-10 md:py-5">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3">
        {/* Machined 3D Brand Plaque */}
        <a
          href="#top"
          onClick={handleBrandClick}
          aria-label={`${profile.name} — Back to top`}
          className="brand-plaque-3d inline-flex items-center rounded-full px-4 py-2 sm:px-5 cursor-pointer"
        >
          {pulseKey > 0 && (
            <span
              key={`echo-${pulseKey}`}
              aria-hidden="true"
              className="brand-plaque-echo"
            />
          )}

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
          >
            {pulseKey > 0 && (
              <span
                key={`glint-${pulseKey}`}
                className="brand-plaque-glint"
              />
            )}
          </span>

          <span className="sr-only">{profile.name}</span>
          <span
            aria-hidden="true"
            className="relative z-10 inline-flex items-center gap-[0.12em] font-display text-xs font-bold uppercase text-[var(--ink)] sm:text-sm"
          >
            {brandChars.map((ch, idx) => {
              if (ch === " ") {
                return (
                  <span key={`${idx}-sp`} className="inline-block w-[0.32em]" />
                );
              }
              return (
                <span key={`${idx}-${ch}`} className="brand-char-slot">
                  <span
                    key={`${pulseKey}-${idx}`}
                    className={`brand-char-track ${
                      pulseKey > 0 ? "brand-char-track-rolling" : ""
                    }`}
                    style={
                      pulseKey > 0
                        ? { animationDelay: `${idx * 26}ms` }
                        : undefined
                    }
                  >
                    <span className="block">{ch}</span>
                    <span className="brand-char-copy block">{ch}</span>
                  </span>
                </span>
              );
            })}
          </span>
        </a>

        {/* Center Floating Hardware Nav with Live Scroll-Tracked Active Pill */}
        <nav
          aria-label="Primary"
          className="hardware-bezel-3d hidden md:flex items-center gap-1 rounded-full p-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  playDetentTick();
                  scrollToSection(item.id);
                }}
                className={`relative rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "text-[var(--surface)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="header-active-nav"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[var(--ink)]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Right Machined Hardware Controls */}
        <div className="flex items-center gap-2">
          {/* Quick Command Palette Trigger (⌘K) */}
          <button
            type="button"
            onClick={() => {
              playMechanicalClick();
              onOpenPalette();
            }}
            title="Command Palette (⌘K)"
            aria-label="Open Command Palette"
            className="hardware-bezel-3d hardware-bezel-3d-btn hidden sm:inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 font-mono text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            <Command className="h-3.5 w-3.5" />
            <span>K</span>
          </button>

          {/* Opt-in Tactile Web Audio Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            title={soundOn ? "Mute tactile audio" : "Enable tactile audio"}
            aria-label={soundOn ? "Mute tactile audio" : "Enable tactile audio"}
            aria-pressed={soundOn}
            className={`hardware-bezel-3d hardware-bezel-3d-btn inline-flex h-9 w-9 items-center justify-center rounded-full cursor-pointer sm:h-10 sm:w-10 ${
              soundOn ? "text-[var(--accent)]" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            {soundOn ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </button>

          {/* Live 3D World Lighting Switch */}
          <button
            type="button"
            onClick={onToggleTheme}
            title={
              theme === "dark"
                ? "Switch 3D World to Light Gallery"
                : "Switch 3D World to Dark Obsidian"
            }
            aria-label="Toggle 3D lighting theme"
            className="hardware-bezel-3d hardware-bezel-3d-btn inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--ink)] cursor-pointer sm:h-10 sm:w-10"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <MagneticButton strength={5}>
            <button
              type="button"
              onClick={() => {
                playMechanicalClick();
                onHireClick();
              }}
              className="hardware-accent-3d inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-semibold cursor-pointer sm:h-10 sm:px-5"
            >
              <span>Hire Me</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </MagneticButton>
        </div>
      </div>
    </header>
  );
}
