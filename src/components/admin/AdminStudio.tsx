"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Database,
  Edit3,
  Eye,
  EyeOff,
  FolderKanban,
  Inbox,
  KeyRound,
  LayoutDashboard,
  LogOut,
  PenLine,
  Plus,
  RefreshCw,
  Settings,
  Sparkles,
  Star,
  Trash2,
} from "lucide-react";
import type {
  GuestbookEntryRecord,
  MessageRecord,
  ProfileRecord,
  ProjectRecord,
  StorageMeta,
} from "@/types/portfolio";
import { AdminLoginGate } from "@/components/admin/AdminLoginGate";
import { ProjectEditorModal } from "@/components/admin/ProjectEditorModal";
import { MessagesInboxTab } from "@/components/admin/MessagesInboxTab";
import { ProfileSettingsTab } from "@/components/admin/ProfileSettingsTab";
import { SecuritySettingsTab } from "@/components/admin/SecuritySettingsTab";
import { SkillsManagerTab } from "@/components/admin/SkillsManagerTab";
import { ExperienceManagerTab } from "@/components/admin/ExperienceManagerTab";
import { GuestbookAdminTab } from "@/components/admin/GuestbookAdminTab";

type AdminTab =
  | "overview"
  | "projects"
  | "skills"
  | "experience"
  | "guestbook"
  | "inbox"
  | "profile"
  | "security";

interface SessionPayload {
  authenticated: boolean;
  email?: string;
  isDefaultCredentials: boolean;
  defaultEmailHint?: string;
  hasCustomPassword?: boolean;
  passwordUpdatedAt?: string;
  storage: StorageMeta;
}

export function AdminStudio() {
  const [session, setSession] = useState<SessionPayload | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [guestbook, setGuestbook] = useState<GuestbookEntryRecord[]>([]);
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectRecord | null>(
    null
  );

  const loadStudioData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [projRes, msgRes, profRes, gbRes] = await Promise.all([
        fetch("/api/projects?all=true"),
        fetch("/api/messages"),
        fetch("/api/profile"),
        fetch("/api/guestbook?all=true"),
      ]);
      if (projRes.ok) {
        const d = await projRes.json();
        setProjects(d.projects ?? []);
      }
      if (msgRes.ok) {
        const d = await msgRes.json();
        setMessages(d.messages ?? []);
      }
      if (profRes.ok) {
        const d = await profRes.json();
        setProfile(d.profile ?? null);
      }
      if (gbRes.ok) {
        const d = await gbRes.json();
        setGuestbook(d.entries ?? []);
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  const checkSession = useCallback(async () => {
    const res = await fetch("/api/auth/session");
    if (res.ok) {
      const data = (await res.json()) as SessionPayload;
      setSession(data);
      if (data.authenticated) {
        await loadStudioData();
      }
    }
  }, [loadStudioData]);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await checkSession();
  };

  const handleToggleProjectFlag = async (
    project: ProjectRecord,
    field: "published" | "featured"
  ) => {
    const res = await fetch(`/api/projects/${project.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !project[field] }),
    });
    if (res.ok) {
      const data = await res.json();
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? data.project : p))
      );
    }
  };

  const handleDeleteProject = async (project: ProjectRecord) => {
    if (!window.confirm(`Delete "${project.title}" permanently?`)) return;
    const res = await fetch(`/api/projects/${project.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
    }
  };

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08080A]">
        <span className="font-mono text-xs tracking-[0.22em] uppercase text-[#A19B90]">
          Initializing Studio Console...
        </span>
      </div>
    );
  }

  if (!session.authenticated) {
    return (
      <AdminLoginGate
        isDefaultCredentials={session.isDefaultCredentials}
        defaultEmailHint={session.defaultEmailHint}
        onSuccess={() => void checkSession()}
      />
    );
  }

  const unreadCount = messages.filter(
    (m) => !m.read && m.status !== "archived"
  ).length;
  const hireCount = messages.filter(
    (m) => m.inquiryType === "hire" && m.status !== "archived"
  ).length;
  const publishedProjects = projects.filter((p) => p.published).length;
  const pendingGuestbookCount = guestbook.filter((g) => !g.approved).length;
  const totalViews = projects.reduce((sum, p) => sum + (p.views ?? 0), 0);
  const totalPulses = projects.reduce((sum, p) => sum + (p.pulses ?? 0), 0);
  const totalDemoClicks = projects.reduce(
    (sum, p) => sum + (p.demoClicks ?? 0),
    0
  );
  const topEngagedProjects = [...projects].sort(
    (a, b) =>
      (b.views ?? 0) + (b.pulses ?? 0) * 3 - ((a.views ?? 0) + (a.pulses ?? 0) * 3)
  );
  const maxEngagementScore = Math.max(
    1,
    ...topEngagedProjects.map((p) => (p.views ?? 0) + (p.pulses ?? 0) * 3)
  );

  return (
    <div className="min-h-screen bg-[#050608] text-[#F4F5F7]">
      {/* Studio Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#F4F5F7]/10 bg-[#050608]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-3.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#C8FF2E]/50 bg-[#C8FF2E]/12 font-display text-sm font-extrabold text-[#C8FF2E]">
              SJ
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold tracking-[0.2em] uppercase text-[#F3EFE7]">
                  Sk Jasir Admin Studio
                </span>
                <span
                  className={`hidden sm:inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] ${
                    session.storage.mode === "mongodb"
                      ? "border-[#34D399]/35 bg-[#34D399]/10 text-[#34D399]"
                      : "border-[#D8C7A8]/35 bg-[#D8C7A8]/10 text-[#D8C7A8]"
                  }`}
                >
                  <Database className="h-2.5 w-2.5" />
                  {session.storage.mode === "mongodb"
                    ? "MongoDB Live"
                    : "Local Preview Store"}
                </span>
              </div>
              <span className="block font-mono text-[10px] text-[#656058]">
                Signed in as {session.email}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadStudioData()}
              title="Refresh Data"
              className="inline-flex h-9 w-9 items-center justify-center border border-[#F3EFE7]/12 bg-[#101014] text-[#A19B90] hover:border-[#F3EFE7]/35 hover:text-[#F3EFE7] cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`}
              />
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingProject(null);
                setEditorOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C8FF2E] px-4 py-2 text-xs font-semibold text-[#050608] hover:opacity-90 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Upload Project</span>
            </button>

            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 border border-[#F3EFE7]/15 bg-[#101014] px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F3EFE7] hover:border-[#F3EFE7]/40"
            >
              <span>Live Site</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 border border-[#F3EFE7]/12 px-3 py-2 font-mono text-[11px] uppercase text-[#A19B90] hover:border-[#FF4D1C] hover:text-[#FF4D1C] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tab Bar */}
        <div className="mx-auto flex max-w-[1440px] gap-1 overflow-x-auto border-t border-[#F3EFE7]/8 px-5 sm:px-8">
          {(
            [
              { id: "overview", label: "Overview", icon: LayoutDashboard },
              {
                id: "projects",
                label: `Projects (${projects.length})`,
                icon: FolderKanban,
              },
              {
                id: "skills",
                label: `Skills (${profile?.skills?.length ?? 0})`,
                icon: Sparkles,
              },
              {
                id: "experience",
                label: `Experience (${profile?.experience?.length ?? 0})`,
                icon: Briefcase,
              },
              {
                id: "guestbook",
                label: "Guestbook",
                icon: PenLine,
                badge: pendingGuestbookCount,
              },
              {
                id: "inbox",
                label: "Inbox & Hire Briefs",
                icon: Inbox,
                badge: unreadCount,
              },
              { id: "profile", label: "Profile Settings", icon: Settings },
              { id: "security", label: "Security", icon: KeyRound },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex shrink-0 items-center gap-2 px-4 py-3.5 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                  active
                    ? "text-[#F3EFE7]"
                    : "text-[#A19B90] hover:text-[#F3EFE7]"
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 ${
                    active ? "text-[#FF4D1C]" : "text-[#656058]"
                  }`}
                />
                <span>{tab.label}</span>
                {"badge" in tab && tab.badge > 0 && (
                  <span className="bg-[#FF4D1C] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#08080A]">
                    {tab.badge}
                  </span>
                )}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#FF4D1C]" />
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Workspace */}
      <main className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-10">
        {activeTab === "overview" && (
          <div className="space-y-8">
            {/* KPI Strip */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: "Published Works",
                  value: publishedProjects,
                  sub: `${projects.length} total projects in archive`,
                  accent: false,
                },
                {
                  label: "Unread Inquiries",
                  value: unreadCount,
                  sub: "Awaiting your studio response",
                  accent: unreadCount > 0,
                },
                {
                  label: "Active Hire Briefs",
                  value: hireCount,
                  sub: "Project & role commissions",
                  accent: false,
                },
                {
                  label: "Total Transmissions",
                  value: messages.length,
                  sub: "All messages persisted in DB",
                  accent: false,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="border border-[#F3EFE7]/12 bg-[#0E0E12] p-6"
                >
                  <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#656058]">
                    {stat.label}
                  </span>
                  <div
                    className={`mt-3 font-display text-4xl font-bold ${
                      stat.accent ? "text-[#C8FF2E]" : "text-[#F4F5F7]"
                    }`}
                  >
                    {String(stat.value).padStart(2, "0")}
                  </div>
                  <p className="mt-2 font-mono text-[11px] text-[#A19B90]">
                    {stat.sub}
                  </p>
                </div>
              ))}
            </div>

            {/* Storage Status Banner */}
            <div className="flex flex-wrap items-center justify-between gap-4 border border-[#F3EFE7]/12 bg-[#101014] p-5">
              <div className="flex items-start gap-3">
                <Database
                  className={`mt-0.5 h-5 w-5 ${
                    session.storage.mode === "mongodb"
                      ? "text-[#34D399]"
                      : "text-[#D8C7A8]"
                  }`}
                />
                <div>
                  <div className="font-mono text-xs uppercase tracking-[0.14em] text-[#F3EFE7]">
                    Storage Engine: {session.storage.label}
                  </div>
                  <p className="mt-1 text-xs text-[#A19B90]">
                    {session.storage.mode === "mongodb"
                      ? "All projects, uploaded cover media, visitor messages, and profile settings are synced directly with your MongoDB cluster."
                      : "Everything works immediately using local persistence in data/local-store.json. Paste your MongoDB Atlas URI into .env.local (MONGODB_URI=...) and restart Next.js to switch seamlessly to MongoDB."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("inbox")}
                className="border border-[#F3EFE7]/20 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F3EFE7] hover:border-[#FF4D1C] cursor-pointer"
              >
                Open Inbox →
              </button>
            </div>

            {/* Live Project Engagement Telemetry */}
            <div className="border border-[#F3EFE7]/12 bg-[#0E0E12] p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F3EFE7]/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <BarChart3 className="h-4 w-4 text-[#C8FF2E]" />
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#F3EFE7]">
                    Live Project Engagement
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-5 font-mono text-xs">
                  <span className="text-[#A19B90]">
                    Views:{" "}
                    <strong className="text-[#F3EFE7]">{totalViews}</strong>
                  </span>
                  <span className="text-[#A19B90]">
                    Pulses:{" "}
                    <strong className="text-[#C8FF2E]">{totalPulses}</strong>
                  </span>
                  <span className="text-[#A19B90]">
                    Demo Clicks:{" "}
                    <strong className="text-[#F3EFE7]">
                      {totalDemoClicks}
                    </strong>
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {topEngagedProjects.slice(0, 5).map((proj) => {
                  const score = (proj.views ?? 0) + (proj.pulses ?? 0) * 3;
                  const pct = Math.max(
                    6,
                    Math.round((score / maxEngagementScore) * 100)
                  );
                  return (
                    <div key={proj.id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="truncate font-medium text-[#F3EFE7]">
                          {proj.title}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] text-[#A19B90]">
                          {proj.views ?? 0} views ·{" "}
                          <span className="text-[#C8FF2E]">
                            {proj.pulses ?? 0} pulses
                          </span>{" "}
                          · {proj.demoClicks ?? 0} demos
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden bg-[#F3EFE7]/8">
                        <div
                          className="h-full transition-all duration-500"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: proj.accentColor || "#C8FF2E",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Split Recent Feed */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Recent Inquiries */}
              <div className="border border-[#F3EFE7]/12 bg-[#0E0E12] lg:col-span-7">
                <div className="flex items-center justify-between border-b border-[#F3EFE7]/10 px-6 py-4">
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#F3EFE7]">
                    Recent Hire Briefs & Messages
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab("inbox")}
                    className="font-mono text-[10px] uppercase text-[#FF4D1C] hover:underline cursor-pointer"
                  >
                    View All →
                  </button>
                </div>
                <div className="divide-y divide-[#F3EFE7]/8">
                  {messages.slice(0, 5).map((m) => (
                    <div
                      key={m.id}
                      onClick={() => setActiveTab("inbox")}
                      className="flex cursor-pointer items-center justify-between gap-4 px-6 py-4 hover:bg-[#14141A]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          {!m.read && (
                            <span className="h-2 w-2 rounded-full bg-[#FF4D1C]" />
                          )}
                          <span className="text-sm font-medium text-[#F3EFE7]">
                            {m.name}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 font-mono text-[9px] uppercase ${
                              m.inquiryType === "hire"
                                ? "bg-[#FF4D1C]/15 text-[#FF4D1C]"
                                : "bg-[#F3EFE7]/8 text-[#A19B90]"
                            }`}
                          >
                            {m.inquiryType === "hire" ? "Hire" : "Message"}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-xs text-[#A19B90]">
                          {m.subject}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-[10px] text-[#D8C7A8]">
                        {m.budget || m.referenceCode}
                      </span>
                    </div>
                  ))}
                  {messages.length === 0 && (
                    <div className="p-8 text-center text-xs text-[#656058]">
                      No inquiries received yet.
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Projects List */}
              <div className="border border-[#F3EFE7]/12 bg-[#0E0E12] lg:col-span-5">
                <div className="flex items-center justify-between border-b border-[#F3EFE7]/10 px-6 py-4">
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#F3EFE7]">
                    Portfolio Projects
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProject(null);
                      setEditorOpen(true);
                    }}
                    className="font-mono text-[10px] uppercase text-[#FF4D1C] hover:underline cursor-pointer"
                  >
                    + Upload New
                  </button>
                </div>
                <div className="divide-y divide-[#F3EFE7]/8">
                  {projects.slice(0, 5).map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-3 px-6 py-4"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2 w-2 shrink-0"
                            style={{ backgroundColor: p.accentColor }}
                          />
                          <span className="truncate text-sm font-medium text-[#F3EFE7]">
                            {p.title}
                          </span>
                        </div>
                        <span className="mt-0.5 block font-mono text-[10px] text-[#656058]">
                          {p.category} · {p.year} ·{" "}
                          {p.published ? "Published" : "Draft"}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProject(p);
                          setEditorOpen(true);
                        }}
                        className="border border-[#F3EFE7]/15 px-3 py-1.5 font-mono text-[10px] uppercase text-[#A19B90] hover:border-[#F3EFE7] hover:text-[#F3EFE7] cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "projects" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-bold text-[#F4F5F7]">
                  Project Archive Manager
                </h2>
                <p className="mt-1 text-xs text-[#98A0AD]">
                  Upload new builds with cover imagery, edit case-study details,
                  or toggle visibility live on your portfolio.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingProject(null);
                  setEditorOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#C8FF2E] px-6 py-3 text-xs font-semibold text-[#050608] hover:opacity-90 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Upload New Project</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="flex flex-col justify-between border border-[#F3EFE7]/12 bg-[#0E0E12]"
                >
                  <div>
                    <div className="relative h-40 w-full overflow-hidden border-b border-[#F3EFE7]/10 bg-[#141419]">
                      {project.coverImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={project.coverImage}
                          alt={project.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div
                          className="flex h-full w-full items-center justify-center"
                          style={{
                            background: `radial-gradient(circle at 70% 30%, ${project.accentColor}30, #0D0D11 70%)`,
                          }}
                        >
                          <span className="font-serif text-4xl italic text-[#F3EFE7]/25">
                            {project.title.slice(0, 2).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <div className="absolute left-3 top-3 flex gap-1.5">
                        <span className="border border-[#F3EFE7]/20 bg-[#08080A]/85 px-2 py-0.5 font-mono text-[9px] uppercase text-[#F3EFE7]">
                          {project.category}
                        </span>
                        {!project.published && (
                          <span className="bg-[#656058] px-2 py-0.5 font-mono text-[9px] uppercase text-[#08080A]">
                            Draft
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif text-2xl text-[#F3EFE7]">
                          {project.title}
                        </h3>
                        <span className="font-mono text-[10px] text-[#656058]">
                          {project.year}
                        </span>
                      </div>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#A19B90]">
                        {project.summary}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1">
                        {project.techStack.slice(0, 4).map((t) => (
                          <span
                            key={t}
                            className="border border-[#F3EFE7]/10 bg-[#08080A] px-2 py-0.5 font-mono text-[10px] text-[#A19B90]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#F3EFE7]/10 px-5 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void handleToggleProjectFlag(project, "published")
                        }
                        title={
                          project.published
                            ? "Published — Click to hide"
                            : "Draft — Click to publish"
                        }
                        className={`border p-1.5 cursor-pointer ${
                          project.published
                            ? "border-[#34D399]/40 text-[#34D399]"
                            : "border-[#F3EFE7]/15 text-[#656058]"
                        }`}
                      >
                        {project.published ? (
                          <Eye className="h-3.5 w-3.5" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleToggleProjectFlag(project, "featured")
                        }
                        title="Toggle Flagship Featured"
                        className={`border p-1.5 cursor-pointer ${
                          project.featured
                            ? "border-[#D8C7A8]/50 text-[#D8C7A8]"
                            : "border-[#F3EFE7]/15 text-[#656058]"
                        }`}
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${
                            project.featured ? "fill-[#D8C7A8]" : ""
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProject(project);
                          setEditorOpen(true);
                        }}
                        className="inline-flex items-center gap-1 border border-[#F3EFE7]/15 px-3 py-1.5 font-mono text-[10px] uppercase text-[#F3EFE7] hover:border-[#FF4D1C] cursor-pointer"
                      >
                        <Edit3 className="h-3 w-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteProject(project)}
                        className="border border-[#F3EFE7]/15 p-1.5 text-[#A19B90] hover:border-[#FF4D1C] hover:text-[#FF4D1C] cursor-pointer"
                        title="Delete Project"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "skills" && profile && (
          <SkillsManagerTab
            profile={profile}
            onUpdated={(updated) => setProfile(updated)}
          />
        )}

        {activeTab === "experience" && profile && (
          <ExperienceManagerTab
            profile={profile}
            onUpdated={(updated) => setProfile(updated)}
          />
        )}

        {activeTab === "guestbook" && (
          <GuestbookAdminTab
            entries={guestbook}
            onUpdated={(updated) =>
              setGuestbook((prev) =>
                prev.map((g) => (g.id === updated.id ? updated : g))
              )
            }
            onDeleted={(id) =>
              setGuestbook((prev) => prev.filter((g) => g.id !== id))
            }
          />
        )}

        {activeTab === "inbox" && (
          <MessagesInboxTab
            messages={messages}
            onMessageUpdated={(updated) =>
              setMessages((prev) =>
                prev.map((m) => (m.id === updated.id ? updated : m))
              )
            }
            onMessageDeleted={(id) =>
              setMessages((prev) => prev.filter((m) => m.id !== id))
            }
          />
        )}

        {activeTab === "profile" && profile && (
          <ProfileSettingsTab
            profile={profile}
            onUpdated={(updated) => setProfile(updated)}
          />
        )}

        {activeTab === "security" && (
          <SecuritySettingsTab
            email={session.email}
            hasCustomPassword={session.hasCustomPassword}
            passwordUpdatedAt={session.passwordUpdatedAt}
            storage={session.storage}
            onPasswordUpdated={(updatedAt) =>
              setSession((prev) =>
                prev
                  ? {
                      ...prev,
                      hasCustomPassword: true,
                      isDefaultCredentials: false,
                      passwordUpdatedAt: updatedAt,
                    }
                  : prev
              )
            }
          />
        )}
      </main>

      <ProjectEditorModal
        open={editorOpen}
        editing={editingProject}
        onClose={() => setEditorOpen(false)}
        onSaved={(saved, isEdit) => {
          setProjects((prev) =>
            isEdit
              ? prev.map((p) => (p.id === saved.id ? saved : p))
              : [saved, ...prev]
          );
        }}
      />
    </div>
  );
}
