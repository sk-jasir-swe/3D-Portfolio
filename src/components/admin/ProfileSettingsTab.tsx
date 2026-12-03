"use client";

import React, { useRef, useState } from "react";
import { Check, ExternalLink, FileText, Save, Trash2, Upload } from "lucide-react";
import type { AvailabilityStatus, ProfileRecord } from "@/types/portfolio";

interface ProfileSettingsTabProps {
  profile: ProfileRecord;
  onUpdated: (profile: ProfileRecord) => void;
}

export function ProfileSettingsTab({
  profile,
  onUpdated,
}: ProfileSettingsTabProps) {
  const [form, setForm] = useState<ProfileRecord>(profile);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resumeInputRef = useRef<HTMLInputElement>(null);

  const handleResumeUpload = async (file: File) => {
    setError(null);
    setUploadingResume(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/media", { method: "POST", body: fd });
      if (res.status === 413) {
        setError("Resume PDF is too large (max 4MB).");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Resume PDF upload failed.");
        return;
      }
      setForm((prev) => ({ ...prev, resumeUrl: data.url }));
    } catch {
      setError("Network error while uploading resume PDF.");
    } finally {
      setUploadingResume(false);
      if (resumeInputRef.current) resumeInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          role: form.role,
          tagline: form.tagline,
          bio: form.bio,
          location: form.location,
          availabilityStatus: form.availabilityStatus,
          availabilityLabel: form.availabilityLabel,
          email: form.email,
          githubUrl: form.githubUrl,
          linkedinUrl: form.linkedinUrl,
          xUrl: form.xUrl,
          resumeUrl: form.resumeUrl,
          yearsExperience: form.yearsExperience,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update profile.");
        setSaving(false);
        return;
      }
      onUpdated(data.profile);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl space-y-6 border border-[#F3EFE7]/12 bg-[#0E0E12] p-6 sm:p-8"
    >
      <div className="border-b border-[#F3EFE7]/10 pb-4">
        <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#FF4D1C]">
          LIVE PORTFOLIO IDENTITY
        </span>
        <h2 className="mt-1 font-serif text-3xl text-[#F3EFE7]">
          Profile & Availability Settings
        </h2>
        <p className="mt-1 text-xs text-[#A19B90]">
          Updates saved here persist to MongoDB and reflect immediately on your
          live portfolio.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]">
            Display Name
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]">
            Title / Role
          </label>
          <input
            type="text"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
          />
        </div>
      </div>

      <div>
        <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]">
          Hero Tagline
        </label>
        <input
          type="text"
          value={form.tagline}
          onChange={(e) => setForm({ ...form, tagline: e.target.value })}
          className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
        />
      </div>

      <div>
        <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]">
          Manifesto Bio
        </label>
        <textarea
          rows={4}
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]">
            Availability Mode
          </label>
          <select
            value={form.availabilityStatus}
            onChange={(e) =>
              setForm({
                ...form,
                availabilityStatus: e.target.value as AvailabilityStatus,
              })
            }
            className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
          >
            <option value="available">Available</option>
            <option value="limited">Limited Slots</option>
            <option value="booked">Booked</option>
          </select>
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]">
            Availability Badge Text
          </label>
          <input
            type="text"
            value={form.availabilityLabel}
            onChange={(e) =>
              setForm({ ...form, availabilityLabel: e.target.value })
            }
            className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]">
            Years Experience
          </label>
          <input
            type="text"
            value={form.yearsExperience}
            onChange={(e) =>
              setForm({ ...form, yearsExperience: e.target.value })
            }
            className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]">
            Public Contact Email
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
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
            className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]">
            GitHub URL
          </label>
          <input
            type="url"
            value={form.githubUrl}
            onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
            className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-xs text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]">
            LinkedIn URL
          </label>
          <input
            type="url"
            value={form.linkedinUrl}
            onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
            className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-xs text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]">
            X / Twitter URL
          </label>
          <input
            type="url"
            value={form.xUrl}
            onChange={(e) => setForm({ ...form, xUrl: e.target.value })}
            className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-xs text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
          />
        </div>
      </div>

      {/* Resume PDF Uploader & URL */}
      <div className="border border-[#F3EFE7]/12 bg-[#08080A] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#D8C7A8]">
            <FileText className="h-3.5 w-3.5 text-[#C8FF2E]" />
            <span>Resume PDF (MongoDB Stored or External Link)</span>
          </span>
          <div className="flex items-center gap-2">
            <input
              ref={resumeInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleResumeUpload(f);
              }}
            />
            <button
              type="button"
              disabled={uploadingResume}
              onClick={() => resumeInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 border border-[#F3EFE7]/20 px-3 py-1.5 font-mono text-[10px] uppercase text-[#F3EFE7] hover:border-[#C8FF2E] hover:text-[#C8FF2E] cursor-pointer"
            >
              <Upload className="h-3 w-3" />
              <span>{uploadingResume ? "Uploading..." : "Upload PDF"}</span>
            </button>
            {form.resumeUrl && (
              <>
                <a
                  href={form.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 border border-[#F3EFE7]/20 px-2.5 py-1.5 font-mono text-[10px] uppercase text-[#A19B90] hover:text-[#F3EFE7]"
                >
                  <ExternalLink className="h-3 w-3" />
                  <span>Preview</span>
                </a>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, resumeUrl: "" })}
                  aria-label="Remove resume"
                  className="border border-[#F3EFE7]/15 p-1.5 text-[#A19B90] hover:border-[#FF4D1C] hover:text-[#FF4D1C] cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </>
            )}
          </div>
        </div>
        <input
          type="text"
          value={form.resumeUrl}
          onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
          placeholder="Upload a PDF above or paste a resume link (https://... or /api/media/...)"
          className="w-full border border-[#F3EFE7]/15 bg-[#0E0E12] px-3.5 py-2 font-mono text-xs text-[#F3EFE7] placeholder-[#656058] outline-none focus:border-[#FF4D1C]"
        />
      </div>

      {error && (
        <div className="border border-[#FF4D1C]/50 bg-[#FF4D1C]/10 px-4 py-3 font-mono text-xs text-[#FF4D1C]">
          {error}
        </div>
      )}

      <div className="flex items-center justify-end gap-3 border-t border-[#F3EFE7]/10 pt-5">
        {saved && (
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#34D399]">
            <Check className="h-4 w-4" />
            Profile updated live
          </span>
        )}
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#FF4D1C] px-7 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#08080A] hover:bg-[#F3EFE7] disabled:opacity-50 cursor-pointer"
        >
          <Save className="h-3.5 w-3.5" />
          <span>{saving ? "Saving..." : "Save Live Profile"}</span>
        </button>
      </div>
    </form>
  );
}
