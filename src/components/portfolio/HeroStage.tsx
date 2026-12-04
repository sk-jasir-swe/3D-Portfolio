"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight, Hand } from "lucide-react";
import type { ProfileRecord } from "@/types/portfolio";
import { playDetentTick, playMechanicalClick } from "@/lib/sound-engine";
import { MagneticButton } from "@/components/portfolio/MagneticButton";

interface HeroStageProps {
  profile: ProfileRecord;
  projectCount: number;
  onHireClick: () => void;
}

const HERO_LINES = ["FULL-STACK", "& SPATIAL WEB"];

export function HeroStage({
  profile,
  projectCount,
  onHireClick,
}: HeroStageProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const titleY = useTransform(scrollYProgress, [0, 1], [0, -68]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0.14]);
  const titleLetterSpacing = useTransform(
    scrollYProgress,
    [0, 1],
    ["-0.045em", "-0.01em"]
  );

  return (
    <section
      ref={sectionRef}
      id="top"
      data-cursor="HOLD"
      className="relative flex min-h-[100dvh] w-full flex-col justify-between px-4 pb-24 pt-20 sm:px-6 md:px-10 md:pb-24 md:pt-24"
    >
      {/* Top Monumental Display Identity — stays open in the middle so the full 3D monolith shines */}
      <div className="mx-auto w-full max-w-[1600px]">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]"
        >
          <span className="font-mono uppercase tracking-[0.14em]">
            {profile.name} · {profile.role} · {profile.location}
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em]">
            <Hand className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Press &amp; hold anywhere to explode 3D</span>
          </span>
        </motion.div>

        <motion.h1
          style={{
            y: titleY,
            opacity: titleOpacity,
            letterSpacing: titleLetterSpacing,
          }}
          className="mt-3 font-display text-[clamp(2.85rem,9.6vw,8.6rem)] font-extrabold leading-[0.88] uppercase text-[var(--ink)] select-none will-change-transform"
        >
          {HERO_LINES.map((line, idx) => (
            <span key={line} className="block overflow-hidden py-[0.04em]">
              <motion.span
                initial={{ y: "112%", opacity: 0.2 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{
                  duration: 0.95,
                  delay: 0.12 + idx * 0.11,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="block"
              >
                {line}
              </motion.span>
            </span>
          ))}
        </motion.h1>
      </div>

      {/* Center Open 3D Stage Window — lets the full-screen 3D sculpture breathe unobstructed */}
      <div className="min-h-[20vh] sm:min-h-[28vh] md:min-h-[32vh]" />

      {/* Bottom Interactive Editorial Bar */}
      <div className="mx-auto w-full max-w-[1600px]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div className="spatial-glass max-w-xl rounded-2xl border p-5 sm:p-6">
            <p className="text-base leading-relaxed text-[var(--ink)] sm:text-lg md:text-xl font-medium">
              {profile.tagline}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono text-[11px] text-[var(--ink-muted)]">
              <span>Next.js &amp; React</span>
              <span>·</span>
              <span>TypeScript</span>
              <span>·</span>
              <span>MongoDB</span>
              <span>·</span>
              <span>Three.js / WebGL</span>
              <span>·</span>
              <span className="text-[var(--ink)] font-medium">
                {projectCount} live projects
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#work"
              onClick={(e) => {
                e.preventDefault();
                playDetentTick();
                document
                  .getElementById("work")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="hardware-bezel-3d hardware-bezel-3d-btn group inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium text-[var(--ink)] cursor-pointer"
            >
              <span>See Selected Work</span>
              <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
            </a>

            <MagneticButton strength={6}>
              <button
                type="button"
                onClick={() => {
                  playMechanicalClick();
                  onHireClick();
                }}
                className="hardware-accent-3d group inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold cursor-pointer"
              >
                <span>Let&apos;s Work Together</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </MagneticButton>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
