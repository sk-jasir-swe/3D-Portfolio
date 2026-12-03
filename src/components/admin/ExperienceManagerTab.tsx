"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  Check,
  Edit3,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { ExperienceRecord, ProfileRecord } from "@/types/portfolio";

interface ExperienceManagerTabProps {
  profile: ProfileRecord;
  onUpdated: (profile: ProfileRecord) => void;
}

const EMPTY_FORM = {
  role: "",
  company: "",
  period: "",
  location: "",
  summary: "",
  highlightsText: "",
};

export function ExperienceManagerTab({
  profile,
  onUpdated,
}: ExperienceManagerTabProps) {
  const items = profile.experience ?? [];
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const persist = async (nextList: ExperienceRecord[], msg: string) => {
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ experience: nextList }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save experience.");
        return false;
      }
      onUpdated(data.profile);
      setNotice(msg);
      setTimeout(() => setNotice(null), 2600);
      return true;
    } catch {
      setError("Network error while saving experience.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const role = form.role.trim();
    const company = form.company.trim();
    const period = form.period.trim();
    if (!role || !company || !period) {
      setError("Role, Company, and Period are required.");
      return;
    }

    const highlights = form.highlightsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 6);

    const record: ExperienceRecord = {
      id:
        editingId ||
        `exp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      role,
      company,
      period,
      location: form.location.trim(),
      summary: form.summary.trim(),
      highlights,
    };

    const next = editingId
      ? items.map((item) => (item.id === editingId ? record : item))
      : [record, ...items];

    const ok = await persist(
      next,
      editingId ? `Updated "${role}"` : `Added "${role}" to Experience timeline`
    );
    if (ok) {
      setForm(EMPTY_FORM);
      setEditingId(null);
    }
  };

  const startEdit = (item: ExperienceRecord) => {
    setEditingId(item.id);
    setForm({
      role: item.role,
      company: item.company,
      period: item.period,
      location: item.location,
      summary: item.summary,
      highlightsText: item.highlights.join("\n"),
    });
    setError(null);
  };

  const handleMove = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    await persist(next, "Updated timeline order");
  };

  const handleDelete = async (item: ExperienceRecord) => {
    if (!window.confirm(`Remove "${item.role}" at ${item.company}?`)) return;
    const next = items.filter((i) => i.id !== item.id);
    if (editingId === item.id) {
      setEditingId(null);
      setForm(EMPTY_FORM);
    }
    await persist(next, `Removed "${item.role}"`);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <form
        onSubmit={handleSubmit}
        className="space-y-5 border border-[#F3EFE7]/12 bg-[#0E0E12] p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F3EFE7]/10 pb-4">
          <div>
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#FF4D1C]">
              CAREER &amp; MILESTONE TIMELINE
            </span>
            <h2 className="mt-1 font-serif text-3xl text-[#F3EFE7]">
              {editingId ? "Edit Experience Entry" : "Add Experience Entry"}
            </h2>
            <p className="mt-1 text-xs text-[#A19B90]">
              Entries appear live in the interactive Experience Timeline on your
              portfolio. Upload your Resume PDF under Profile Settings.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
              className="inline-flex items-center gap-1 border border-[#F3EFE7]/20 px-3 py-1.5 font-mono text-[10px] uppercase text-[#A19B90] hover:text-[#F3EFE7] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>Cancel Edit</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]">
              Role / Title *
            </label>
            <input
              type="text"
              required
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              placeholder="e.g. Senior Full-Stack Engineer"
              className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]">
              Company / Studio *
            </label>
            <input
              type="text"
              required
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              placeholder="e.g. Acme Labs"
              className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]">
              Period *
            </label>
            <input
              type="text"
              required
              value={form.period}
              onChange={(e) => setForm({ ...form, period: e.target.value })}
              placeholder="e.g. 2024 — Present"
              className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]">
              Location
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g. India · Remote"
              className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
            />
          </div>
        </div>

        <div>
          <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]">
            Summary
          </label>
          <textarea
            rows={2}
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            placeholder="Brief overview of what you built and led..."
            className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
          />
        </div>

        <div>
          <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]">
            Key Highlights (one per line, up to 6)
          </label>
          <textarea
            rows={3}
            value={form.highlightsText}
            onChange={(e) =>
              setForm({ ...form, highlightsText: e.target.value })
            }
            placeholder={"Shipped Next.js + MongoDB platform...\nImproved Core Web Vitals to 98+..."}
            className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-xs font-mono text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
          />
        </div>

        {error && (
          <div className="border border-[#FF4D1C]/50 bg-[#FF4D1C]/10 px-4 py-2.5 font-mono text-xs text-[#FF4D1C]">
            {error}
          </div>
        )}
        {notice && (
          <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[#34D399]">
            <Check className="h-4 w-4" />
            <span>{notice}</span>
          </div>
        )}

        <div className="flex justify-end border-t border-[#F3EFE7]/10 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-[#C8FF2E] px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#050608] hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Milestone"
                  : "Add Milestone"}
            </span>
          </button>
        </div>
      </form>

      {/* Existing Experience List */}
      <div className="border border-[#F3EFE7]/12 bg-[#0E0E12] p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-[#F3EFE7]/10 pb-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A19B90]">
            Timeline Entries ({items.length})
          </span>
        </div>

        {items.length === 0 ? (
          <p className="py-8 text-center font-mono text-xs text-[#656058]">
            No experience entries added yet.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[#F3EFE7]/8 border border-[#F3EFE7]/10 bg-[#08080A]">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="flex flex-wrap items-start justify-between gap-4 p-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase text-[#C8FF2E]">
                    <Briefcase className="h-3 w-3" />
                    <span>{item.period}</span>
                    {item.location && (
                      <span className="text-[#656058]">· {item.location}</span>
                    )}
                  </div>
                  <div className="mt-1 text-base font-semibold text-[#F3EFE7]">
                    {item.role}{" "}
                    <span className="font-normal text-[#A19B90]">
                      @ {item.company}
                    </span>
                  </div>
                  {item.summary && (
                    <p className="mt-1 text-xs leading-relaxed text-[#A19B90]">
                      {item.summary}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={saving || idx === 0}
                    onClick={() => void handleMove(idx, -1)}
                    aria-label="Move up"
                    className="border border-[#F3EFE7]/12 p-1.5 text-[#A19B90] hover:text-[#F3EFE7] disabled:opacity-25 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={saving || idx === items.length - 1}
                    onClick={() => void handleMove(idx, 1)}
                    aria-label="Move down"
                    className="border border-[#F3EFE7]/12 p-1.5 text-[#A19B90] hover:text-[#F3EFE7] disabled:opacity-25 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    aria-label="Edit milestone"
                    className="border border-[#F3EFE7]/12 p-1.5 text-[#A19B90] hover:border-[#FF4D1C] hover:text-[#F3EFE7] cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleDelete(item)}
                    aria-label="Delete milestone"
                    className="border border-[#F3EFE7]/12 p-1.5 text-[#A19B90] hover:border-[#FF4D1C] hover:text-[#FF4D1C] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
