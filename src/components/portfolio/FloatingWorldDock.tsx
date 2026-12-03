"use client";

import React from "react";
import { motion } from "framer-motion";
import { Box, Disc, Orbit, Sparkles, Waves } from "lucide-react";
import {
  triggerSpatialShockwave,
  type WorldPhysicsMode,
} from "@/lib/spatial-events";
import {
  playDetentTick,
  playShockwaveThump,
  playToggleChime,
} from "@/lib/sound-engine";

interface FloatingWorldDockProps {
  physicsMode: WorldPhysicsMode;
  onPhysicsChange: (mode: WorldPhysicsMode) => void;
}

export function FloatingWorldDock({
  physicsMode,
  onPhysicsChange,
}: FloatingWorldDockProps) {
  const modes: Array<{
    id: WorldPhysicsMode;
    label: string;
    shortLabel: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "wave", label: "Wave", shortLabel: "Wave", icon: Waves },
    { id: "gravity", label: "Gravity", shortLabel: "Grav", icon: Disc },
    { id: "vortex", label: "Vortex", shortLabel: "Vortex", icon: Orbit },
    { id: "blueprint", label: "Blueprint", shortLabel: "CAD", icon: Box },
  ];

  return (
    <div
      data-interactive="true"
      className="fixed bottom-3.5 left-1/2 z-40 -translate-x-1/2 max-w-[calc(100vw-20px)]"
    >
      <div className="hardware-bezel-3d flex items-center gap-0.5 rounded-full p-1 sm:gap-1 sm:p-1.5">
        {/* 3D Physics & CAD Mode Switcher */}
        <div className="flex items-center gap-0.5">
          {modes.map((m) => {
            const Icon = m.icon;
            const active = physicsMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  onPhysicsChange(m.id);
                  triggerSpatialShockwave(0, 0);
                  if (m.id === "blueprint") {
                    playToggleChime(true);
                  } else {
                    playDetentTick();
                  }
                }}
                className={`relative inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer sm:gap-1.5 sm:px-3.5 ${
                  active
                    ? "text-[var(--surface)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="dock-active-mode"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[var(--ink)]"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" />
                <span className="relative z-10 hidden sm:inline">
                  {m.label}
                </span>
                <span className="relative z-10 sm:hidden">{m.shortLabel}</span>
              </button>
            );
          })}
        </div>

        <span className="mx-0.5 h-4 w-px shrink-0 bg-[var(--line)] sm:mx-1" />

        {/* Instant 3D Shockwave Pulse Button */}
        <button
          type="button"
          aria-label="Pulse 3D"
          onClick={() => {
            triggerSpatialShockwave(0, 0);
            playShockwaveThump();
          }}
          className="hardware-accent-3d inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-semibold cursor-pointer sm:px-3.5"
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden sm:inline">Pulse 3D</span>
          <span className="sm:hidden">Pulse</span>
        </button>
      </div>
    </div>
  );
}
