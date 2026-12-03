"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, PenLine, Send, X } from "lucide-react";
import type { GuestbookEntryRecord } from "@/types/portfolio";
import { triggerSpatialShockwave } from "@/lib/spatial-events";
import {
  playDetentTick,
  playMechanicalClick,
  playShockwaveThump,
} from "@/lib/sound-engine";

const SIGNATURE_COLORS = [
  "#C8FF2E",
  "#4F8CFF",
  "#2EE59D",
  "#FF6B35",
  "#F4C430",
  "#E879F9",
];

interface GuestbookSectionProps {
  initialEntries: GuestbookEntryRecord[];
}

export function GuestbookSection({ initialEntries }: GuestbookSectionProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");
  const [accentColor, setAccentColor] = useState(SIGNATURE_COLORS[0]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedNote, setSubmittedNote] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, role, message, accentColor }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit your note.");
        return;
      }

      triggerSpatialShockwave(0, 0);
      playShockwaveThump();
      setSubmittedNote(name.trim());
      setName("");
      setRole("");
      setMessage("");
      setFormOpen(false);
    } catch {
      setError("Network error while signing the wall.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="guestbook"
      className="relative z-10 px-4 py-14 sm:px-6 md:px-10 md:py-20"
    >
      <div className="mx-auto max-w-[1600px]">
        <div className="spatial-glass rounded-3xl border p-6 sm:p-8">
          {/* Header */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                Visitor Log · {initialEntries.length} signed
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                Leave a Mark
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                playMechanicalClick();
                setSubmittedNote(null);
                setFormOpen((prev) => !prev);
              }}
              className="hardware-bezel-3d hardware-bezel-3d-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium text-[var(--ink)] cursor-pointer"
            >
              {formOpen ? (
                <>
                  <X className="h-3.5 w-3.5" />
                  <span>Close</span>
                </>
              ) : (
                <>
                  <PenLine className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>Sign the Wall</span>
                </>
              )}
            </button>
          </div>

          {submittedNote && (
            <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-[#34D399]/35 bg-[#34D399]/10 px-4 py-3 font-mono text-xs text-[#34D399]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                Thanks, {submittedNote} — your note is queued for approval and
                will appear on the wall shortly.
              </span>
            </div>
          )}

          {/* Collapsible Sign Form */}
          <AnimatePresence>
            {formOpen && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22 }}
                onSubmit={handleSubmit}
                className="overflow-hidden"
              >
                <div className="mt-5 space-y-4 rounded-2xl border border-[var(--line)] bg-[var(--surface-solid)]/75 p-5">
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name *"
                      className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface)]/70 px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder-[var(--ink-subtle)] outline-none focus:border-[var(--accent)]"
                    />
                    <input
                      type="text"
                      maxLength={60}
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="Role / Company (optional)"
                      className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface)]/70 px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder-[var(--ink-subtle)] outline-none focus:border-[var(--accent)]"
                    />
                  </div>

                  <input
                    type="text"
                    required
                    maxLength={200}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Drop a short note about the build or say hello... (max 200 chars) *"
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface)]/70 px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder-[var(--ink-subtle)] outline-none focus:border-[var(--accent)]"
                  />

                  {error && (
                    <div className="rounded-xl border border-[#F87171]/40 bg-[#F87171]/10 px-3.5 py-2 text-xs text-[#F87171]">
                      {error}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--ink-subtle)]">
                        Mark color
                      </span>
                      {SIGNATURE_COLORS.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => {
                            playDetentTick();
                            setAccentColor(hex);
                          }}
                          style={{ backgroundColor: hex }}
                          aria-label={`Select color ${hex}`}
                          className={`h-4 w-4 rounded-full transition-transform cursor-pointer ${
                            accentColor === hex
                              ? "scale-125 ring-2 ring-[var(--ink)]"
                              : "opacity-65 hover:opacity-100"
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="hardware-accent-3d inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{submitting ? "Signing..." : "Submit Note"}</span>
                    </button>
                  </div>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Approved Guestbook Notes */}
          {initialEntries.length === 0 ? (
            <p className="mt-6 font-mono text-xs text-[var(--ink-muted)]">
              Be the first to sign the wall.
            </p>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {initialEntries.slice(0, 9).map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface-solid)]/65 p-5"
                >
                  <p className="text-sm leading-relaxed text-[var(--ink)]/90">
                    &ldquo;{entry.message}&rdquo;
                  </p>
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--line)] pt-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: entry.accentColor || "#C8FF2E" }}
                      />
                      <span className="truncate text-xs font-semibold text-[var(--ink)]">
                        {entry.name}
                      </span>
                      {entry.role && (
                        <span className="truncate font-mono text-[10px] text-[var(--ink-subtle)]">
                          · {entry.role}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
