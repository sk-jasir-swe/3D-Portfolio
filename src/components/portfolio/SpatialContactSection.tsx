"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Briefcase,
  Check,
  CheckCircle2,
  Copy,
  Layers,
  Mail,
  MessageSquare,
  Send,
} from "lucide-react";
import type { InquiryType, ProfileRecord } from "@/types/portfolio";
import { triggerSpatialShockwave } from "@/lib/spatial-events";
import {
  playDetentTick,
  playMechanicalClick,
  playShockwaveThump,
} from "@/lib/sound-engine";
import { TimezoneOverlapWidget } from "@/components/portfolio/TimezoneOverlapWidget";

const PROJECT_TYPES = [
  "Full-Stack Web App",
  "3D / Interactive Site",
  "SaaS MVP",
  "Backend & APIs",
  "Full-Time / Contract",
];

const TIMELINES = [
  "ASAP (< 2 wks)",
  "1 – 2 months",
  "Quarter / Ongoing",
  "Flexible",
];

const SCOPE_MODULES = [
  { id: "frontend", label: "Next.js & React UI", weeks: 1.5 },
  { id: "backend", label: "MongoDB & REST APIs", weeks: 1.5 },
  { id: "webgl", label: "3D / WebGL Motion", weeks: 2.0 },
  { id: "cms", label: "Custom Admin CMS", weeks: 1.5 },
  { id: "auth", label: "Auth & Payments", weeks: 1.0 },
  { id: "deploy", label: "CI/CD & Performance", weeks: 0.5 },
] as const;

interface SpatialContactSectionProps {
  profile: ProfileRecord;
  preferredMode: InquiryType;
  prefillSubject: string;
  prefillProjectType: string;
}

export function SpatialContactSection({
  profile,
  preferredMode,
  prefillSubject,
  prefillProjectType,
}: SpatialContactSectionProps) {
  const [inquiryType, setInquiryType] = useState<InquiryType>(preferredMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [subject, setSubject] = useState(prefillSubject);
  const [projectType, setProjectType] = useState(
    prefillProjectType || PROJECT_TYPES[0]
  );
  const [timeline, setTimeline] = useState(TIMELINES[1]);
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    referenceCode: string;
    inquiryType: InquiryType;
    name: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setInquiryType(preferredMode);
  }, [preferredMode]);

  useEffect(() => {
    if (prefillSubject) setSubject(prefillSubject);
  }, [prefillSubject]);

  useEffect(() => {
    if (prefillProjectType) setProjectType(prefillProjectType);
  }, [prefillProjectType]);

  const toggleModule = (id: string) => {
    playDetentTick();
    setSelectedModules((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activeModuleObjects = SCOPE_MODULES.filter((m) =>
    selectedModules.includes(m.id)
  );
  const totalWeeks = activeModuleObjects.reduce((sum, m) => sum + m.weeks, 0);
  const minWeeks = Math.max(1, Math.floor(totalWeeks));
  const maxWeeks = Math.max(minWeeks + 1, Math.ceil(totalWeeks + 1.5));
  const complexityLabel =
    totalWeeks === 0
      ? "Select modules to estimate"
      : totalWeeks <= 2.5
        ? "Focused Sprint"
        : totalWeeks <= 5
          ? "Full Product Build"
          : "Flagship Platform";
  const scopeEstimateTag =
    activeModuleObjects.length > 0
      ? `~${minWeeks}–${maxWeeks} wks · ${complexityLabel}`
      : "";

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // noop
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const scopePrefix =
      inquiryType === "hire" && activeModuleObjects.length > 0
        ? `[Scope: ${activeModuleObjects.map((m) => m.label).join(", ")} | Estimate: ${scopeEstimateTag}]\n\n`
        : "";

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiryType,
          name,
          email,
          company,
          subject:
            subject.trim() ||
            (inquiryType === "hire"
              ? `Hire Inquiry — ${projectType}`
              : "Portfolio Message"),
          projectType: inquiryType === "hire" ? projectType : "",
          budget: inquiryType === "hire" ? scopeEstimateTag : "",
          timeline: inquiryType === "hire" ? timeline : "",
          message: `${scopePrefix}${message}`,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const firstFieldError = data.details
          ? (Object.values(data.details).flat()[0] as string | undefined)
          : undefined;
        setError(firstFieldError || data.error || "Could not send message.");
        setSubmitting(false);
        return;
      }

      triggerSpatialShockwave(0, 0);
      playShockwaveThump();
      setReceipt({
        referenceCode: data.referenceCode,
        inquiryType,
        name,
      });
      setName("");
      setEmail("");
      setCompany("");
      setSubject("");
      setSelectedModules([]);
      setMessage("");
    } catch {
      setError("Network error while sending. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="cv-auto relative z-10 py-20 px-4 sm:px-6 md:px-10 md:py-28"
    >
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-10 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--ink-muted)]">
            Get in Touch
          </p>
          <h2 className="mt-2 font-display text-[clamp(2.2rem,6vw,4.8rem)] font-bold leading-[0.95] tracking-[-0.035em] text-[var(--ink)]">
            Have a project in mind?
          </h2>
          <p className="mt-3 text-sm text-[var(--ink-muted)] sm:text-base">
            Hiring for a team, launching a product, or just want to say hello —
            drop a note below and it goes straight to my inbox.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Form Card */}
          <div className="spatial-glass overflow-hidden rounded-3xl border lg:col-span-8">
            {/* Switch Tabs */}
            <div className="flex border-b border-[var(--line)] p-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setInquiryType("hire");
                  setReceipt(null);
                }}
                className={`flex flex-1 items-center justify-center gap-2 rounded-2xl py-3 text-xs font-semibold transition-all cursor-pointer sm:text-sm ${
                  inquiryType === "hire"
                    ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <Briefcase className="h-4 w-4" />
                <span>Hire Me / Project</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setInquiryType("message");
                  setReceipt(null);
                }}
                className={`flex flex-1 items-center justify-center gap-2 rounded-2xl py-3 text-xs font-semibold transition-all cursor-pointer sm:text-sm ${
                  inquiryType === "message"
                    ? "bg-[var(--ink)] text-[var(--surface)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <MessageSquare className="h-4 w-4" />
                <span>Send a Message</span>
              </button>
            </div>

            {receipt ? (
              <div className="p-6 sm:p-10">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#34D399]/35 bg-[#34D399]/10 px-3.5 py-1.5 font-mono text-xs text-[#34D399]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Message Received</span>
                </div>
                <h3 className="mt-5 font-display text-3xl font-bold text-[var(--ink)] sm:text-4xl">
                  Thanks, {receipt.name}.
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
                  Your{" "}
                  {receipt.inquiryType === "hire"
                    ? "hiring brief"
                    : "message"}{" "}
                  is saved directly in {profile.name}&apos;s inbox. I
                  typically reply within 24 hours.
                </p>

                <div className="mt-6 inline-flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface-solid)] px-5 py-3.5">
                  <span className="font-mono text-xs uppercase text-[var(--ink-subtle)]">
                    Ref
                  </span>
                  <span className="font-mono text-base font-semibold text-[var(--accent)]">
                    {receipt.referenceCode}
                  </span>
                </div>

                <div className="mt-7">
                  <button
                    type="button"
                    onClick={() => setReceipt(null)}
                    className="rounded-full border border-[var(--line-strong)] px-6 py-2.5 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-[var(--surface)] cursor-pointer"
                  >
                    Send Another Note
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-5 p-5 sm:p-8"
              >
                {inquiryType === "hire" && (
                  <div className="space-y-5 border-b border-[var(--line)] pb-6">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                        What are we building?
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {PROJECT_TYPES.map((pt) => (
                          <button
                            key={pt}
                            type="button"
                            onClick={() => setProjectType(pt)}
                            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                              projectType === pt
                                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] font-semibold"
                                : "border-[var(--line)] bg-[var(--surface-solid)]/60 text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
                            }`}
                          >
                            {pt}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                          Interactive Scope Builder
                        </p>
                        <span
                          className={`inline-flex items-center gap-1.5 font-mono text-[11px] ${
                            activeModuleObjects.length > 0
                              ? "text-[var(--accent)]"
                              : "text-[var(--ink-muted)]"
                          }`}
                        >
                          <Layers className="h-3.5 w-3.5" />
                          <span>
                            {activeModuleObjects.length > 0
                              ? `Est. ${minWeeks}–${maxWeeks} wks · ${complexityLabel}`
                              : complexityLabel}
                          </span>
                        </span>
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {SCOPE_MODULES.map((mod) => {
                          const active = selectedModules.includes(mod.id);
                          return (
                            <button
                              key={mod.id}
                              type="button"
                              onClick={() => toggleModule(mod.id)}
                              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                                active
                                  ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--ink)]"
                                  : "border-[var(--line)] bg-[var(--surface-solid)]/60 text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
                              }`}
                            >
                              <span
                                className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border ${
                                  active
                                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                                    : "border-[var(--line-strong)]"
                                }`}
                              >
                                {active && <Check className="h-2.5 w-2.5" />}
                              </span>
                              <span>{mod.label}</span>
                            </button>
                          );
                        })}
                      </div>
                      {activeModuleObjects.length > 0 && (
                        <div className="mt-3 flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface-solid)]/65 px-3.5 py-2.5">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--line)]">
                            <div
                              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                              style={{
                                width: `${Math.min(100, Math.round((totalWeeks / 8) * 100))}%`,
                              }}
                            />
                          </div>
                          <span className="shrink-0 font-mono text-[10px] text-[var(--ink-muted)]">
                            {activeModuleObjects.length} module
                            {activeModuleObjects.length > 1 ? "s" : ""} attached to brief
                          </span>
                        </div>
                      )}
                    </div>

                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                        Target Timeline
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {TIMELINES.map((tl) => (
                          <button
                            key={tl}
                            type="button"
                            onClick={() => setTimeline(tl)}
                            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                              timeline === tl
                                ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--surface)]"
                                : "border-[var(--line)] bg-[var(--surface-solid)]/60 text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
                            }`}
                          >
                            {tl}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-[var(--ink-muted)]"
                    >
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Mercer"
                      className="mt-1.5 w-full rounded-xl border border-[var(--line)] bg-[var(--surface-solid)]/75 px-4 py-3 text-sm text-[var(--ink)] placeholder-[var(--ink-subtle)] outline-none transition-colors focus:border-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-[var(--ink-muted)]"
                    >
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@company.com"
                      className="mt-1.5 w-full rounded-xl border border-[var(--line)] bg-[var(--surface-solid)]/75 px-4 py-3 text-sm text-[var(--ink)] placeholder-[var(--ink-subtle)] outline-none transition-colors focus:border-[var(--accent)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-company"
                      className="block text-xs font-medium text-[var(--ink-muted)]"
                    >
                      Company / Team (Optional)
                    </label>
                    <input
                      id="contact-company"
                      name="company"
                      type="text"
                      autoComplete="organization"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Acme Studio"
                      className="mt-1.5 w-full rounded-xl border border-[var(--line)] bg-[var(--surface-solid)]/75 px-4 py-3 text-sm text-[var(--ink)] placeholder-[var(--ink-subtle)] outline-none transition-colors focus:border-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-medium text-[var(--ink-muted)]"
                    >
                      Subject *
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder={
                        inquiryType === "hire"
                          ? "Full-Stack Product / Role"
                          : "Hey Jasir — quick question"
                      }
                      className="mt-1.5 w-full rounded-xl border border-[var(--line)] bg-[var(--surface-solid)]/75 px-4 py-3 text-sm text-[var(--ink)] placeholder-[var(--ink-subtle)] outline-none transition-colors focus:border-[var(--accent)]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-[var(--ink-muted)]"
                  >
                    {inquiryType === "hire"
                      ? "Tell me about the project or role *"
                      : "Message *"}
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share goals, links, or details..."
                    className="mt-1.5 w-full resize-none rounded-xl border border-[var(--line)] bg-[var(--surface-solid)]/75 px-4 py-3 text-sm leading-relaxed text-[var(--ink)] placeholder-[var(--ink-subtle)] outline-none transition-colors focus:border-[var(--accent)]"
                  />
                </div>

                {error && (
                  <div className="rounded-xl border border-[#F87171]/40 bg-[#F87171]/10 px-4 py-3 text-xs text-[#F87171]">
                    {error}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <span className="font-mono text-[11px] text-[var(--ink-subtle)]">
                    Delivered straight to my inbox
                  </span>
                  <button
                    type="submit"
                    disabled={submitting}
                    onClick={() => playMechanicalClick()}
                    className="hardware-accent-3d inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-xs font-semibold disabled:opacity-50 cursor-pointer sm:text-sm"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>
                      {submitting
                        ? "Sending..."
                        : inquiryType === "hire"
                          ? "Send Hire Request"
                          : "Send Message"}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Direct Contact Card */}
          <div className="spatial-glass flex flex-col justify-between gap-6 rounded-3xl border p-6 sm:p-8 lg:col-span-4">
            <div className="space-y-6">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-subtle)]">
                  Direct Email
                </span>
                <div className="mt-2 flex items-center justify-between gap-2 rounded-2xl border border-[var(--line)] bg-[var(--surface-solid)]/75 px-4 py-3.5">
                  <a
                    href={`mailto:${profile.email}`}
                    className="flex min-w-0 items-center gap-2.5 truncate font-mono text-xs text-[var(--ink)] hover:text-[var(--accent)]"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                    <span className="truncate">{profile.email}</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="shrink-0 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-[#34D399]" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-subtle)]">
                  Availability
                </span>
                <div className="mt-2 flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#34D399]" />
                  <span className="text-sm font-medium text-[var(--ink)]">
                    {profile.availabilityLabel}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                  Based in {profile.location}. Working comfortably with remote
                  teams worldwide.
                </p>
              </div>

              <TimezoneOverlapWidget />

              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-subtle)]">
                  Elsewhere
                </span>
                <div className="mt-2.5 flex flex-col gap-2">
                  {[
                    { label: "GitHub", url: profile.githubUrl },
                    { label: "LinkedIn", url: profile.linkedinUrl },
                    { label: "X / Twitter", url: profile.xUrl },
                  ]
                    .filter((item) => item.url)
                    .map((item) => (
                      <a
                        key={item.label}
                        href={item.url}
                        target="_blank"
                        rel="me noopener noreferrer"
                        className="group flex items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface-solid)]/60 px-4 py-3 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--line-strong)]"
                      >
                        <span>{item.label}</span>
                        <ArrowUpRight className="h-4 w-4 text-[var(--ink-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]" />
                      </a>
                    ))}
                </div>
              </div>
            </div>

            <div className="border-t border-[var(--line)] pt-4 font-mono text-[11px] text-[var(--ink-subtle)]">
              Replies usually within 24 hours.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
