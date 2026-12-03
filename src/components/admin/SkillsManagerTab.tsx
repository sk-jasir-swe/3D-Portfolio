"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Edit3,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type { ProfileRecord, SkillRecord } from "@/types/portfolio";

const TINT_PRESETS = [
  "#C8FF2E",
  "#4F8CFF",
  "#2EE59D",
  "#FF6B35",
  "#F4C430",
  "#38BDF8",
  "#E879F9",
  "#FF4D1C",
];

interface SkillsManagerTabProps {
  profile: ProfileRecord;
  onUpdated: (profile: ProfileRecord) => void;
}

export function SkillsManagerTab({
  profile,
  onUpdated,
}: SkillsManagerTabProps) {
  const skills = profile.skills ?? [];

  const [newName, setNewName] = useState("");
  const [newTint, setNewTint] = useState(TINT_PRESETS[0]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editTint, setEditTint] = useState("#C8FF2E");

  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const persistSkills = async (nextSkills: SkillRecord[], notice: string) => {
    setSaving(true);
    setError(null);
    setSavedNotice(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skills: nextSkills }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update skills.");
        return false;
      }
      onUpdated(data.profile);
      setSavedNotice(notice);
      setTimeout(() => setSavedNotice(null), 2600);
      return true;
    } catch {
      setError("Network error while saving skills.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newName.trim();
    if (!cleanName) return;
    if (skills.length >= 30) {
      setError("Maximum 30 skills supported.");
      return;
    }
    if (
      skills.some((s) => s.name.toLowerCase() === cleanName.toLowerCase())
    ) {
      setError(`"${cleanName}" is already in your skill list.`);
      return;
    }

    const newItem: SkillRecord = {
      id: `skill_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      tint: newTint,
    };

    const ok = await persistSkills(
      [...skills, newItem],
      `Added "${cleanName}" to live 3D skill board`
    );
    if (ok) {
      setNewName("");
      const nextPreset = TINT_PRESETS[(skills.length + 1) % TINT_PRESETS.length];
      setNewTint(nextPreset);
    }
  };

  const handleDeleteSkill = async (skill: SkillRecord) => {
    const next = skills.filter((s) => s.id !== skill.id);
    if (editingId === skill.id) setEditingId(null);
    await persistSkills(next, `Removed "${skill.name}"`);
  };

  const handleMoveSkill = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= skills.length) return;
    const next = [...skills];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    await persistSkills(next, "Updated skill order");
  };

  const startEditing = (skill: SkillRecord) => {
    setEditingId(skill.id);
    setEditName(skill.name);
    setEditTint(skill.tint || "#C8FF2E");
    setError(null);
  };

  const saveEdit = async (id: string) => {
    const clean = editName.trim();
    if (!clean) {
      setError("Skill name cannot be empty.");
      return;
    }
    const next = skills.map((s) =>
      s.id === id ? { ...s, name: clean, tint: editTint } : s
    );
    const ok = await persistSkills(next, `Updated "${clean}"`);
    if (ok) {
      setEditingId(null);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Add New Skill Card */}
      <form
        onSubmit={handleAddSkill}
        className="space-y-5 border border-[#F3EFE7]/12 bg-[#0E0E12] p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F3EFE7]/10 pb-4">
          <div>
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#FF4D1C]">
              INTERACTIVE 3D SKILL BOARD
            </span>
            <h2 className="mt-1 font-serif text-3xl text-[#F3EFE7]">
              Manage Portfolio Skills
            </h2>
            <p className="mt-1 text-xs text-[#A19B90]">
              Skills added here appear live in the &ldquo;Tap a skill to ripple
              the 3D field&rdquo; section and color the 3D pillars when tapped.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 border border-[#C8FF2E]/35 bg-[#C8FF2E]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C8FF2E]">
            <Sparkles className="h-3 w-3" />
            <span>{skills.length} / 30 Live</span>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-6">
            <label
              htmlFor="new-skill-name"
              className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]"
            >
              Skill Name *
            </label>
            <input
              id="new-skill-name"
              type="text"
              required
              maxLength={60}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Next.js & React, Docker, GraphQL..."
              className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-sm text-[#F3EFE7] placeholder-[#656058] outline-none focus:border-[#FF4D1C]"
            />
          </div>

          <div className="sm:col-span-4">
            <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]">
              3D Ripple Color
            </span>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {TINT_PRESETS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setNewTint(hex)}
                  style={{ backgroundColor: hex }}
                  title={hex}
                  aria-label={`Select color ${hex}`}
                  className={`h-6 w-6 rounded-full border transition-transform cursor-pointer ${
                    newTint.toLowerCase() === hex.toLowerCase()
                      ? "border-[#F3EFE7] scale-110"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                />
              ))}
              <input
                type="color"
                value={newTint}
                onChange={(e) => setNewTint(e.target.value)}
                aria-label="Pick custom ripple color"
                className="h-6 w-7 cursor-pointer border border-[#F3EFE7]/20 bg-transparent"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving || !newName.trim()}
              className="inline-flex w-full items-center justify-center gap-1.5 bg-[#C8FF2E] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#050608] hover:opacity-90 disabled:opacity-40 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="border border-[#FF4D1C]/50 bg-[#FF4D1C]/10 px-4 py-2.5 font-mono text-xs text-[#FF4D1C]">
            {error}
          </div>
        )}

        {savedNotice && (
          <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[#34D399]">
            <Check className="h-4 w-4" />
            <span>{savedNotice}</span>
          </div>
        )}
      </form>

      {/* Live Preview + Editable Skills List */}
      <div className="border border-[#F3EFE7]/12 bg-[#0E0E12] p-6 sm:p-8">
        <div className="flex items-center justify-between gap-2 border-b border-[#F3EFE7]/10 pb-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A19B90]">
            Live Preview (Tap a skill to ripple the 3D field)
          </span>
          {saving && (
            <span className="font-mono text-[10px] uppercase text-[#D8C7A8]">
              Syncing...
            </span>
          )}
        </div>

        {skills.length === 0 ? (
          <div className="py-10 text-center font-mono text-xs text-[#656058]">
            No skills added yet. Add your first skill above to show it on your
            portfolio.
          </div>
        ) : (
          <>
            {/* Live Chip Preview */}
            <div className="mt-4 flex flex-wrap gap-2.5 rounded-2xl border border-[#F3EFE7]/10 bg-[#08080A] p-4">
              {skills.map((skill, idx) => (
                <span
                  key={skill.id}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium ${
                    idx === 0
                      ? "border-transparent bg-[#F4F5F7] text-[#050608]"
                      : "border-[#F3EFE7]/15 bg-[#0E0E12] text-[#F4F5F7]"
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: skill.tint }}
                  />
                  <span>{skill.name}</span>
                </span>
              ))}
            </div>

            {/* Editable Rows */}
            <div className="mt-6 divide-y divide-[#F3EFE7]/8 border border-[#F3EFE7]/10 bg-[#08080A]">
              {skills.map((skill, idx) => {
                const isEditing = editingId === skill.id;
                return (
                  <div
                    key={skill.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                  >
                    {isEditing ? (
                      <div className="flex flex-1 flex-wrap items-center gap-2.5">
                        <input
                          type="color"
                          value={editTint}
                          onChange={(e) => setEditTint(e.target.value)}
                          aria-label="Edit skill ripple color"
                          className="h-7 w-8 cursor-pointer border border-[#F3EFE7]/20 bg-transparent"
                        />
                        <input
                          type="text"
                          value={editName}
                          maxLength={60}
                          onChange={(e) => setEditName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              void saveEdit(skill.id);
                            } else if (e.key === "Escape") {
                              setEditingId(null);
                            }
                          }}
                          className="flex-1 min-w-[180px] border border-[#FF4D1C]/60 bg-[#0E0E12] px-3 py-1.5 text-sm text-[#F3EFE7] outline-none"
                        />
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void saveEdit(skill.id)}
                          className="inline-flex items-center gap-1 bg-[#C8FF2E] px-3 py-1.5 font-mono text-[10px] font-semibold uppercase text-[#050608] cursor-pointer"
                        >
                          <Check className="h-3 w-3" />
                          <span>Save</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="border border-[#F3EFE7]/15 p-1.5 text-[#A19B90] hover:text-[#F3EFE7] cursor-pointer"
                          aria-label="Cancel edit"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono text-[10px] text-[#656058] w-5">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span
                            className="h-3 w-3 shrink-0 rounded-full border border-white/20"
                            style={{ backgroundColor: skill.tint }}
                          />
                          <span className="truncate text-sm font-medium text-[#F3EFE7]">
                            {skill.name}
                          </span>
                          <span className="hidden sm:inline font-mono text-[10px] uppercase text-[#656058]">
                            {skill.tint}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={saving || idx === 0}
                            onClick={() => void handleMoveSkill(idx, -1)}
                            title="Move up"
                            aria-label={`Move ${skill.name} up`}
                            className="border border-[#F3EFE7]/12 p-1.5 text-[#A19B90] hover:border-[#F3EFE7]/40 hover:text-[#F3EFE7] disabled:opacity-25 cursor-pointer"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={saving || idx === skills.length - 1}
                            onClick={() => void handleMoveSkill(idx, 1)}
                            title="Move down"
                            aria-label={`Move ${skill.name} down`}
                            className="border border-[#F3EFE7]/12 p-1.5 text-[#A19B90] hover:border-[#F3EFE7]/40 hover:text-[#F3EFE7] disabled:opacity-25 cursor-pointer"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => startEditing(skill)}
                            title="Edit skill"
                            aria-label={`Edit ${skill.name}`}
                            className="border border-[#F3EFE7]/12 p-1.5 text-[#A19B90] hover:border-[#FF4D1C] hover:text-[#F3EFE7] cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => void handleDeleteSkill(skill)}
                            title="Delete skill"
                            aria-label={`Delete ${skill.name}`}
                            className="border border-[#F3EFE7]/12 p-1.5 text-[#A19B90] hover:border-[#FF4D1C] hover:text-[#FF4D1C] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
