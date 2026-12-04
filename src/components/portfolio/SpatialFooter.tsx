"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import type { ProfileRecord } from "@/types/portfolio";
import { playDetentTick } from "@/lib/sound-engine";

export function SpatialFooter({ profile }: { profile: ProfileRecord }) {
  const [clock, setClock] = useState("");

  useEffect(() => {
    const tick = () => {
      const formatted = new Intl.DateTimeFormat("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Kolkata",
      }).format(new Date());
      setClock(`${formatted} IST`);
    };
    tick();
    const id = setInterval(tick, 1000 * 15);
    return () => clearInterval(id);
  }, []);

  const socialLinks = [
    { label: "GitHub", url: profile.githubUrl },
    { label: "LinkedIn", url: profile.linkedinUrl },
    { label: "X", url: profile.xUrl },
  ].filter((item) => Boolean(item.url));

  return (
    <footer className="relative z-10 px-4 pb-24 pt-12 sm:px-6 md:px-10 md:pb-24">
      <div className="mx-auto max-w-[1600px]">
        <div className="spatial-glass rounded-3xl border p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <div className="font-display text-3xl font-extrabold tracking-[-0.04em] uppercase text-[var(--ink)] sm:text-5xl">
                {profile.name}
              </div>
              <p className="mt-2 text-xs text-[var(--ink-muted)]">
                © {new Date().getFullYear()} {profile.name} · Built with Next.js,
                TypeScript, Three.js &amp; MongoDB
              </p>

              <nav
                aria-label="Footer navigation"
                className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11px] text-[var(--ink-muted)]"
              >
                <Link
                  href="/projects"
                  className="transition-colors hover:text-[var(--ink)]"
                >
                  Projects
                </Link>
                <a
                  href="#playground"
                  className="transition-colors hover:text-[var(--ink)]"
                >
                  Stack &amp; Lab
                </a>
                <a
                  href="#journey"
                  className="transition-colors hover:text-[var(--ink)]"
                >
                  Experience
                </a>
                <a
                  href="#contact"
                  className="transition-colors hover:text-[var(--ink)]"
                >
                  Contact
                </a>
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.url}
                    target="_blank"
                    rel="me noopener noreferrer"
                    className="transition-colors hover:text-[var(--accent)]"
                  >
                    {social.label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {clock && (
                <span className="font-mono text-xs text-[var(--ink-muted)]">
                  {clock}
                </span>
              )}
              <button
                type="button"
                aria-label="Back to top"
                onClick={() => {
                  playDetentTick();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="hardware-bezel-3d hardware-bezel-3d-btn inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--ink)] hover:text-[var(--accent)] cursor-pointer"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
