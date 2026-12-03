"use client";

import React, { useEffect, useRef, useState } from "react";
import { ImagePlus, Plus, Trash2, Upload, X } from "lucide-react";
import type { ProjectCategory, ProjectRecord } from "@/types/portfolio";

const CATEGORIES: ProjectCategory[] = [
  "Full-Stack",
  "3D / WebGL",
  "Systems & APIs",
  "SaaS & Product",
];

const QUICK_TECH = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "MongoDB",
  "Node.js",
  "Three.js",
  "Redis",
  "Docker",
  "Stripe",
];

const ACCENT_SWATCHES = [
  "#FF4D1C",
  "#D8C7A8",
  "#7FA69B",
  "#C98A5B",
  "#8E9BB5",
];

interface ProjectEditorModalProps {
  open: boolean;
  editing: ProjectRecord | null;
  onClose: () => void;
  onSaved: (project: ProjectRecord, isEdit: boolean) => void;
}

export function ProjectEditorModal({
  open,
  editing,
  onClose,
  onSaved,
}: ProjectEditorModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [category, setCategory] = useState<ProjectCategory>("Full-Stack");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [role, setRole] = useState("Full-Stack Developer");
  const [client, setClient] = useState("Independent");
  const [summary, setSummary] = useState("");
  const [challenge, setChallenge] = useState("");
  const [architecture, setArchitecture] = useState("");
  const [highlights, setHighlights] = useState<string[]>([""]);
  const [techStack, setTechStack] = useState<string[]>([
    "Next.js",
    "TypeScript",
    "MongoDB",
  ]);
  const [techInput, setTechInput] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [galleryUrlInput, setGalleryUrlInput] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [accentColor, setAccentColor] = useState("#FF4D1C");
  const [featured, setFeatured] = useState(false);
  const [published, setPublished] = useState(true);
  const [order, setOrder] = useState(10);

  const [uploading, setUploading] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editing) {
      setTitle(editing.title);
      setSubtitle(editing.subtitle);
      setCategory(editing.category);
      setYear(editing.year);
      setRole(editing.role);
      setClient(editing.client);
      setSummary(editing.summary);
      setChallenge(editing.challenge);
      setArchitecture(editing.architecture);
      setHighlights(editing.highlights.length > 0 ? editing.highlights : [""]);
      setTechStack(editing.techStack);
      setCoverImage(editing.coverImage);
      setGalleryImages(editing.galleryImages ?? []);
      setGalleryUrlInput("");
      setLiveUrl(editing.liveUrl);
      setRepoUrl(editing.repoUrl);
      setAccentColor(editing.accentColor || "#FF4D1C");
      setFeatured(editing.featured);
      setPublished(editing.published);
      setOrder(editing.order);
    } else {
      setTitle("");
      setSubtitle("");
      setCategory("Full-Stack");
      setYear(String(new Date().getFullYear()));
      setRole("Full-Stack Developer");
      setClient("Independent");
      setSummary("");
      setChallenge("");
      setArchitecture("");
      setHighlights([""]);
      setTechStack(["Next.js", "TypeScript", "Tailwind CSS", "MongoDB"]);
      setCoverImage("");
      setGalleryImages([]);
      setGalleryUrlInput("");
      setLiveUrl("");
      setRepoUrl("");
      setAccentColor("#FF4D1C");
      setFeatured(false);
      setPublished(true);
      setOrder(10);
    }
  }, [open, editing]);

  if (!open) return null;

  const addTech = (value: string) => {
    const clean = value.trim();
    if (!clean || techStack.includes(clean)) return;
    setTechStack((prev) => [...prev, clean]);
    setTechInput("");
  };

  const handleFileUpload = async (file: File) => {
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/media", {
        method: "POST",
        body: formData,
      });
      if (res.status === 413) {
        setError("Image is too large (max 4MB).");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Image upload failed.");
        return;
      }
      setCoverImage(data.url);
    } catch {
      setError("Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  const handleGalleryUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    const remaining = Math.max(0, 8 - galleryImages.length);
    if (remaining === 0) {
      setError("You can attach up to 8 gallery screenshots per project.");
      return;
    }

    const batch = Array.from(files).slice(0, remaining);
    setUploadingGallery(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of batch) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/media", {
          method: "POST",
          body: formData,
        });
        if (res.status === 413) {
          setError(`${file.name} is too large (max 4MB).`);
          break;
        }
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || `Upload failed for ${file.name}.`);
          break;
        }
        uploadedUrls.push(data.url);
      }
      if (uploadedUrls.length > 0) {
        setGalleryImages((prev) => [...prev, ...uploadedUrls].slice(0, 8));
      }
    } catch {
      setError("Failed to upload gallery image.");
    } finally {
      setUploadingGallery(false);
      if (galleryInputRef.current) galleryInputRef.current.value = "";
    }
  };

  const addGalleryUrl = () => {
    const clean = galleryUrlInput.trim();
    if (!clean) return;
    if (galleryImages.length >= 8) {
      setError("Maximum 8 gallery screenshots allowed.");
      return;
    }
    if (!galleryImages.includes(clean)) {
      setGalleryImages((prev) => [...prev, clean]);
    }
    setGalleryUrlInput("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const payload = {
      title,
      subtitle,
      category,
      year,
      role,
      client,
      summary,
      challenge,
      architecture,
      highlights: highlights.map((h) => h.trim()).filter(Boolean),
      techStack,
      coverImage,
      galleryImages: galleryImages.map((u) => u.trim()).filter(Boolean),
      liveUrl,
      repoUrl,
      accentColor,
      featured,
      published,
      order: Number(order) || 10,
    };

    try {
      const endpoint = editing ? `/api/projects/${editing.id}` : "/api/projects";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        const firstFieldErr = data.details
          ? (Object.values(data.details).flat()[0] as string | undefined)
          : undefined;
        setError(firstFieldErr || data.error || "Failed to save project.");
        setSaving(false);
        return;
      }
      onSaved(data.project, Boolean(editing));
      onClose();
    } catch {
      setError("Network error while saving project.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#08080A]/85 backdrop-blur-md p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto border border-[#F3EFE7]/18 bg-[#0E0E12] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#F3EFE7]/10 bg-[#0E0E12]/95 px-6 py-4">
          <div>
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#FF4D1C]">
              {editing ? "EDIT ARCHIVE" : "UPLOAD NEW PROJECT"}
            </span>
            <h2 className="font-serif text-2xl text-[#F3EFE7]">
              {editing ? editing.title : "Add Project to Portfolio"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center border border-[#F3EFE7]/15 text-[#A19B90] hover:border-[#F3EFE7] hover:text-[#F3EFE7] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8">
          {/* Cover Image Uploader */}
          <div className="border border-[#F3EFE7]/12 bg-[#08080A] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#D8C7A8]">
                Cover Visual (Upload Image or Paste URL)
              </span>
              {coverImage && (
                <button
                  type="button"
                  onClick={() => setCoverImage("")}
                  className="font-mono text-[10px] uppercase text-[#FF4D1C] hover:underline cursor-pointer"
                >
                  Remove Cover (Use Procedural 3D Blueprint)
                </button>
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files?.[0];
                  if (f) handleFileUpload(f);
                }}
                className="flex h-40 cursor-pointer flex-col items-center justify-center border border-dashed border-[#F3EFE7]/20 bg-[#101014] p-4 text-center transition-colors hover:border-[#FF4D1C] sm:col-span-5"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFileUpload(f);
                  }}
                />
                {coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={coverImage}
                    alt="Cover preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <>
                    <ImagePlus className="h-6 w-6 text-[#FF4D1C]" />
                    <span className="mt-2 font-mono text-[11px] uppercase text-[#F3EFE7]">
                      {uploading ? "Uploading..." : "Drop or Click to Upload"}
                    </span>
                    <span className="mt-1 text-[10px] text-[#656058]">
                      PNG, JPG, WEBP up to 4MB · Saved to MongoDB Media Store
                    </span>
                  </>
                )}
              </div>

              <div className="flex flex-col justify-between gap-3 sm:col-span-7">
                <div>
                  <label className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#A19B90]">
                    Or Direct Image URL
                  </label>
                  <input
                    type="text"
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                    placeholder="https://... or /api/media/..."
                    className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#101014] px-3.5 py-2.5 font-mono text-xs text-[#F3EFE7] placeholder-[#656058] outline-none focus:border-[#FF4D1C]"
                  />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#A19B90]">
                      Accent Signature Color
                    </span>
                    <div className="mt-2 flex items-center gap-2">
                      {ACCENT_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => setAccentColor(hex)}
                          style={{ backgroundColor: hex }}
                          className={`h-6 w-6 border cursor-pointer ${
                            accentColor === hex
                              ? "border-[#F3EFE7] scale-110"
                              : "border-transparent opacity-70"
                          }`}
                          title={hex}
                        />
                      ))}
                      <input
                        type="color"
                        value={accentColor}
                        onChange={(e) => setAccentColor(e.target.value)}
                        className="h-6 w-8 cursor-pointer border border-[#F3EFE7]/20 bg-transparent"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="inline-flex items-center gap-2 border border-[#F3EFE7]/20 px-3.5 py-2 font-mono text-[11px] uppercase text-[#F3EFE7] hover:border-[#FF4D1C] cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploading ? "Uploading..." : "Choose File"}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Additional Gallery Screenshots */}
            <div className="mt-5 border-t border-[#F3EFE7]/10 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#A19B90]">
                  Case Study Gallery ({galleryImages.length}/8)
                </span>
                <div className="flex items-center gap-2">
                  <input
                    ref={galleryInputRef}
                    type="file"
                    multiple
                    accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                    className="hidden"
                    onChange={(e) => void handleGalleryUpload(e.target.files)}
                  />
                  <button
                    type="button"
                    disabled={uploadingGallery || galleryImages.length >= 8}
                    onClick={() => galleryInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 border border-[#F3EFE7]/20 px-3 py-1.5 font-mono text-[10px] uppercase text-[#F3EFE7] hover:border-[#C8FF2E] hover:text-[#C8FF2E] disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    <span>
                      {uploadingGallery ? "Uploading..." : "Upload Screenshots"}
                    </span>
                  </button>
                </div>
              </div>

              {galleryImages.length > 0 && (
                <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                  {galleryImages.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="group relative h-20 overflow-hidden border border-[#F3EFE7]/15 bg-[#101014]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={`Gallery ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setGalleryImages((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        aria-label={`Remove screenshot ${idx + 1}`}
                        className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center bg-[#050608]/85 text-[#F3EFE7] opacity-85 hover:bg-[#FF4D1C] hover:text-[#050608] cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                      <span className="absolute bottom-1 left-1 bg-[#050608]/80 px-1.5 py-0.5 font-mono text-[9px] text-[#A19B90]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={galleryUrlInput}
                  onChange={(e) => setGalleryUrlInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addGalleryUrl();
                    }
                  }}
                  placeholder="Or paste screenshot URL and press Add..."
                  className="flex-1 border border-[#F3EFE7]/15 bg-[#101014] px-3 py-2 font-mono text-xs text-[#F3EFE7] placeholder-[#656058] outline-none focus:border-[#FF4D1C]"
                />
                <button
                  type="button"
                  onClick={addGalleryUrl}
                  disabled={!galleryUrlInput.trim() || galleryImages.length >= 8}
                  className="border border-[#F3EFE7]/20 px-3 py-2 font-mono text-[10px] uppercase text-[#F3EFE7] hover:border-[#FF4D1C] disabled:opacity-40 cursor-pointer"
                >
                  Add URL
                </button>
              </div>
            </div>
          </div>

          {/* Core Identity Fields */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#A19B90]">
                Project Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Nexus Realtime Analytics"
                className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#A19B90]">
                Subtitle / Tagline
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Short impactful positioning line"
                className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#A19B90]">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#A19B90]">
                Year
              </label>
              <input
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#A19B90]">
                Your Role
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#A19B90]">
                Client / Context
              </label>
              <input
                type="text"
                value={client}
                onChange={(e) => setClient(e.target.value)}
                className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
              />
            </div>
          </div>

          {/* Summary & Deep Case Study */}
          <div>
            <label className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#A19B90]">
              Executive Summary *
            </label>
            <textarea
              required
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="What does this system do and why is it remarkable?"
              className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#A19B90]">
                The Challenge (Optional)
              </label>
              <textarea
                rows={3}
                value={challenge}
                onChange={(e) => setChallenge(e.target.value)}
                placeholder="Technical or business bottleneck solved..."
                className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#A19B90]">
                Architecture Solution (Optional)
              </label>
              <textarea
                rows={3}
                value={architecture}
                onChange={(e) => setArchitecture(e.target.value)}
                placeholder="How you designed the frontend, backend & MongoDB layer..."
                className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
              />
            </div>
          </div>

          {/* Tech Stack Tag Builder */}
          <div>
            <label className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#A19B90]">
              Tech Stack Tags
            </label>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {techStack.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1.5 border border-[#FF4D1C]/40 bg-[#FF4D1C]/10 px-2.5 py-1 font-mono text-xs text-[#F3EFE7]"
                >
                  {t}
                  <button
                    type="button"
                    onClick={() =>
                      setTechStack((prev) => prev.filter((item) => item !== t))
                    }
                    className="text-[#A19B90] hover:text-[#FF4D1C] cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="mt-2.5 flex gap-2">
              <input
                type="text"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTech(techInput);
                  }
                }}
                placeholder="Type technology and press Enter..."
                className="flex-1 border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2 text-xs text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
              />
              <button
                type="button"
                onClick={() => addTech(techInput)}
                className="border border-[#F3EFE7]/20 px-4 py-2 font-mono text-xs uppercase text-[#F3EFE7] hover:border-[#FF4D1C] cursor-pointer"
              >
                Add
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_TECH.filter((qt) => !techStack.includes(qt)).map((qt) => (
                <button
                  key={qt}
                  type="button"
                  onClick={() => addTech(qt)}
                  className="border border-[#F3EFE7]/10 bg-[#14141A] px-2 py-0.5 font-mono text-[10px] text-[#A19B90] hover:border-[#D8C7A8] hover:text-[#F3EFE7] cursor-pointer"
                >
                  + {qt}
                </button>
              ))}
            </div>
          </div>

          {/* Engineering Highlights */}
          <div>
            <div className="flex items-center justify-between">
              <label className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#A19B90]">
                Key Engineering Outcomes
              </label>
              <button
                type="button"
                onClick={() => setHighlights((prev) => [...prev, ""])}
                className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-[#FF4D1C] hover:underline cursor-pointer"
              >
                <Plus className="h-3 w-3" /> Add Outcome
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {highlights.map((item, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    type="text"
                    value={item}
                    onChange={(e) =>
                      setHighlights((prev) =>
                        prev.map((val, idx) => (idx === i ? e.target.value : val))
                      )
                    }
                    placeholder="e.g. Reduced p95 latency by 62% with compound MongoDB indexing"
                    className="flex-1 border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2 text-xs text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
                  />
                  {highlights.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setHighlights((prev) => prev.filter((_, idx) => idx !== i))
                      }
                      className="border border-[#F3EFE7]/12 px-2.5 text-[#A19B90] hover:text-[#FF4D1C] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* URLs & Visibility Flags */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#A19B90]">
                Live Deployment URL
              </label>
              <input
                type="url"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                placeholder="https://your-project.com"
                className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#A19B90]">
                GitHub Repository URL
              </label>
              <input
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/skjasir/project"
                className="mt-1.5 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 text-sm text-[#F3EFE7] outline-none focus:border-[#FF4D1C]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F3EFE7]/10 pt-5">
            <div className="flex flex-wrap items-center gap-6">
              <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#F3EFE7]">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                  className="h-4 w-4 accent-[#FF4D1C]"
                />
                <span>Published (Visible on Portfolio)</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#F3EFE7]">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="h-4 w-4 accent-[#FF4D1C]"
                />
                <span>Flagship Featured</span>
              </label>
              <label className="flex items-center gap-2 font-mono text-[11px] text-[#A19B90]">
                <span>Order</span>
                <input
                  type="number"
                  value={order}
                  onChange={(e) => setOrder(Number(e.target.value))}
                  className="w-16 border border-[#F3EFE7]/15 bg-[#08080A] px-2 py-1 text-xs text-[#F3EFE7]"
                />
              </label>
            </div>
          </div>

          {error && (
            <div className="border border-[#FF4D1C]/50 bg-[#FF4D1C]/10 px-4 py-3 font-mono text-xs text-[#FF4D1C]">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-[#F3EFE7]/10 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="border border-[#F3EFE7]/15 px-5 py-3 font-mono text-xs uppercase tracking-[0.16em] text-[#A19B90] hover:text-[#F3EFE7] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="bg-[#FF4D1C] px-7 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#08080A] hover:bg-[#F3EFE7] disabled:opacity-50 cursor-pointer"
            >
              {saving
                ? "Saving..."
                : editing
                  ? "Save Changes"
                  : "Publish Project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
