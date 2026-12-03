"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Archive,
  Briefcase,
  Check,
  Mail,
  MailOpen,
  MessageSquare,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import type { MessageRecord, MessageStatus } from "@/types/portfolio";

type InboxFilter = "all" | "unread" | "hire" | "message" | "starred" | "archived";

interface MessagesInboxTabProps {
  messages: MessageRecord[];
  onMessageUpdated: (updated: MessageRecord) => void;
  onMessageDeleted: (id: string) => void;
}

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function MessagesInboxTab({
  messages,
  onMessageUpdated,
  onMessageDeleted,
}: MessagesInboxTabProps) {
  const [filter, setFilter] = useState<InboxFilter>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(
    messages[0]?.id ?? null
  );
  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return messages.filter((m) => {
      if (filter === "unread" && m.read) return false;
      if (filter === "hire" && m.inquiryType !== "hire") return false;
      if (filter === "message" && m.inquiryType !== "message") return false;
      if (filter === "starred" && !m.starred) return false;
      if (filter === "archived" && m.status !== "archived") return false;
      if (filter !== "archived" && m.status === "archived") return false;

      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.company.toLowerCase().includes(q) ||
        m.referenceCode.toLowerCase().includes(q)
      );
    });
  }, [messages, filter, query]);

  const activeMessage = useMemo(
    () =>
      filtered.find((m) => m.id === selectedId) ??
      messages.find((m) => m.id === selectedId) ??
      filtered[0] ??
      null,
    [filtered, messages, selectedId]
  );

  useEffect(() => {
    setNotesDraft(activeMessage?.adminNotes ?? "");
    setNotesSaved(false);
  }, [activeMessage?.id, activeMessage?.adminNotes]);

  const patchMessage = async (
    id: string,
    patch: Partial<{
      read: boolean;
      starred: boolean;
      status: MessageStatus;
      adminNotes: string;
    }>
  ) => {
    const res = await fetch(`/api/messages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = await res.json();
      onMessageUpdated(data.message);
    }
  };

  const selectMessage = (msg: MessageRecord) => {
    setSelectedId(msg.id);
    setNotesDraft(msg.adminNotes || "");
    setNotesSaved(false);
    if (!msg.read) {
      void patchMessage(msg.id, { read: true });
    }
  };

  const handleSaveNotes = async () => {
    if (!activeMessage) return;
    setSavingNotes(true);
    await patchMessage(activeMessage.id, { adminNotes: notesDraft });
    setSavingNotes(false);
    setNotesSaved(true);
    setTimeout(() => setNotesSaved(false), 2000);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this inquiry permanently?")) return;
    const res = await fetch(`/api/messages/${id}`, { method: "DELETE" });
    if (res.ok) {
      onMessageDeleted(id);
      if (selectedId === id) setSelectedId(null);
    }
  };

  const unreadCount = messages.filter(
    (m) => !m.read && m.status !== "archived"
  ).length;
  const hireCount = messages.filter(
    (m) => m.inquiryType === "hire" && m.status !== "archived"
  ).length;

  return (
    <div className="space-y-5">
      {/* Filter & Search Bar */}
      <div className="flex flex-col justify-between gap-4 border border-[#F3EFE7]/12 bg-[#0E0E12] p-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: "Active Inbox" },
              { id: "unread", label: `Unread (${unreadCount})` },
              { id: "hire", label: `Hire Briefs (${hireCount})` },
              { id: "message", label: "Direct Messages" },
              { id: "starred", label: "Starred" },
              { id: "archived", label: "Archived" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`border px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                filter === tab.id
                  ? "border-[#FF4D1C] bg-[#FF4D1C] text-[#08080A] font-semibold"
                  : "border-[#F3EFE7]/12 bg-[#08080A] text-[#A19B90] hover:text-[#F3EFE7]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#656058]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sender, email, ref ID..."
            className="w-full border border-[#F3EFE7]/15 bg-[#08080A] py-2 pl-9 pr-3 text-xs text-[#F3EFE7] placeholder-[#656058] outline-none focus:border-[#FF4D1C]"
          />
        </div>
      </div>

      {/* Split Pane Inbox */}
      <div className="grid min-h-[540px] grid-cols-1 border border-[#F3EFE7]/12 bg-[#0E0E12] lg:grid-cols-12">
        {/* Master List */}
        <div className="divide-y divide-[#F3EFE7]/8 border-b border-[#F3EFE7]/10 lg:col-span-5 lg:border-b-0 lg:border-r max-h-[680px] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-serif text-xl text-[#F3EFE7]">Inbox Clear</p>
              <p className="mt-1 font-mono text-[11px] text-[#656058]">
                No transmissions match this filter.
              </p>
            </div>
          ) : (
            filtered.map((msg) => {
              const isSelected = activeMessage?.id === msg.id;
              return (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => selectMessage(msg)}
                  className={`relative w-full p-4 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#17171E]"
                      : "bg-transparent hover:bg-[#121218]"
                  }`}
                >
                  {isSelected && (
                    <span className="absolute inset-y-0 left-0 w-[3px] bg-[#FF4D1C]" />
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {!msg.read && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-[#FF4D1C]" />
                      )}
                      <span
                        className={`truncate text-sm ${
                          msg.read
                            ? "font-normal text-[#F3EFE7]/85"
                            : "font-semibold text-[#F3EFE7]"
                        }`}
                      >
                        {msg.name}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-[#656058]">
                      {formatDate(msg.createdAt)}
                    </span>
                  </div>

                  <div className="mt-1.5 flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] ${
                        msg.inquiryType === "hire"
                          ? "bg-[#FF4D1C]/15 text-[#FF4D1C] border border-[#FF4D1C]/35"
                          : "bg-[#F3EFE7]/8 text-[#A19B90] border border-[#F3EFE7]/12"
                      }`}
                    >
                      {msg.inquiryType === "hire" ? (
                        <Briefcase className="h-2.5 w-2.5" />
                      ) : (
                        <MessageSquare className="h-2.5 w-2.5" />
                      )}
                      {msg.inquiryType === "hire" ? "Hire Brief" : "Message"}
                    </span>
                    {msg.budget && (
                      <span className="font-mono text-[10px] text-[#D8C7A8]">
                        {msg.budget}
                      </span>
                    )}
                    {msg.starred && (
                      <Star className="ml-auto h-3.5 w-3.5 fill-[#D8C7A8] text-[#D8C7A8]" />
                    )}
                  </div>

                  <p className="mt-2 truncate text-xs font-medium text-[#F3EFE7]/90">
                    {msg.subject}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-[#656058]">
                    {msg.message}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Detail Inspector */}
        <div className="flex flex-col justify-between p-6 lg:col-span-7">
          {!activeMessage ? (
            <div className="flex h-full items-center justify-center text-center">
              <div>
                <p className="font-serif text-2xl text-[#A19B90]">
                  Select a transmission to inspect
                </p>
                <p className="mt-1 font-mono text-[11px] text-[#656058]">
                  Incoming portfolio messages and hiring briefs appear here.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Header Actions */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F3EFE7]/10 pb-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.18em] uppercase">
                    <span className="text-[#FF4D1C]">
                      {activeMessage.referenceCode}
                    </span>
                    <span className="text-[#656058]">·</span>
                    <span className="text-[#A19B90]">
                      {formatDate(activeMessage.createdAt)}
                    </span>
                  </div>
                  <h3 className="mt-2 font-serif text-3xl text-[#F3EFE7]">
                    {activeMessage.subject}
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A19B90]">
                    <span className="font-medium text-[#F3EFE7]">
                      {activeMessage.name}
                    </span>
                    {activeMessage.company && (
                      <span>({activeMessage.company})</span>
                    )}
                    <a
                      href={`mailto:${activeMessage.email}`}
                      className="font-mono text-[#D8C7A8] hover:underline"
                    >
                      {activeMessage.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      patchMessage(activeMessage.id, {
                        starred: !activeMessage.starred,
                      })
                    }
                    title="Star"
                    className="border border-[#F3EFE7]/15 p-2 text-[#A19B90] hover:border-[#D8C7A8] hover:text-[#D8C7A8] cursor-pointer"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        activeMessage.starred
                          ? "fill-[#D8C7A8] text-[#D8C7A8]"
                          : ""
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      patchMessage(activeMessage.id, {
                        read: !activeMessage.read,
                      })
                    }
                    title={activeMessage.read ? "Mark Unread" : "Mark Read"}
                    className="border border-[#F3EFE7]/15 p-2 text-[#A19B90] hover:border-[#F3EFE7] hover:text-[#F3EFE7] cursor-pointer"
                  >
                    {activeMessage.read ? (
                      <Mail className="h-4 w-4" />
                    ) : (
                      <MailOpen className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      patchMessage(activeMessage.id, {
                        status:
                          activeMessage.status === "archived"
                            ? "in_review"
                            : "archived",
                      })
                    }
                    title="Archive / Unarchive"
                    className="border border-[#F3EFE7]/15 p-2 text-[#A19B90] hover:border-[#F3EFE7] hover:text-[#F3EFE7] cursor-pointer"
                  >
                    <Archive className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(activeMessage.id)}
                    title="Delete"
                    className="border border-[#F3EFE7]/15 p-2 text-[#A19B90] hover:border-[#FF4D1C] hover:text-[#FF4D1C] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Hire Brief Metadata Strip */}
              {activeMessage.inquiryType === "hire" && (
                <div
                  className={`grid grid-cols-1 gap-3 border border-[#FF4D1C]/30 bg-[#FF4D1C]/8 p-4 ${
                    activeMessage.budget ? "sm:grid-cols-3" : "sm:grid-cols-2"
                  }`}
                >
                  <div>
                    <span className="block font-mono text-[9px] tracking-[0.2em] uppercase text-[#A19B90]">
                      Scope
                    </span>
                    <span className="mt-1 block text-xs font-medium text-[#F3EFE7]">
                      {activeMessage.projectType || "Unspecified"}
                    </span>
                  </div>
                  {activeMessage.budget && (
                    <div>
                      <span className="block font-mono text-[9px] tracking-[0.2em] uppercase text-[#A19B90]">
                        Budget
                      </span>
                      <span className="mt-1 block font-mono text-xs text-[#D8C7A8]">
                        {activeMessage.budget}
                      </span>
                    </div>
                  )}
                  <div>
                    <span className="block font-mono text-[9px] tracking-[0.2em] uppercase text-[#A19B90]">
                      Timeline
                    </span>
                    <span className="mt-1 block font-mono text-xs text-[#F3EFE7]">
                      {activeMessage.timeline || "Flexible"}
                    </span>
                  </div>
                </div>
              )}

              {/* Message Body */}
              <div className="border border-[#F3EFE7]/10 bg-[#08080A] p-5 text-sm leading-relaxed text-[#F3EFE7]/90 whitespace-pre-wrap">
                {activeMessage.message}
              </div>

              {/* Pipeline Status & Reply Action */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F3EFE7]/10 pt-5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#656058]">
                    Status:
                  </span>
                  {(
                    [
                      { id: "new", label: "New" },
                      { id: "in_review", label: "In Review" },
                      { id: "replied", label: "Replied" },
                      { id: "archived", label: "Archived" },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() =>
                        patchMessage(activeMessage.id, { status: st.id })
                      }
                      className={`border px-2.5 py-1 font-mono text-[10px] uppercase transition-colors cursor-pointer ${
                        activeMessage.status === st.id
                          ? "border-[#D8C7A8] bg-[#D8C7A8]/15 text-[#F3EFE7]"
                          : "border-[#F3EFE7]/10 text-[#656058] hover:text-[#F3EFE7]"
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                <a
                  href={`mailto:${activeMessage.email}?subject=${encodeURIComponent(
                    `Re: ${activeMessage.subject} [${activeMessage.referenceCode}]`
                  )}`}
                  onClick={() =>
                    void patchMessage(activeMessage.id, { status: "replied" })
                  }
                  className="inline-flex items-center gap-2 bg-[#FF4D1C] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#08080A] hover:bg-[#F3EFE7]"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Reply via Email</span>
                </a>
              </div>

              {/* Private Admin Notes */}
              <div className="border-t border-[#F3EFE7]/10 pt-5">
                <div className="flex items-center justify-between">
                  <label className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#A19B90]">
                    Private Studio Notes
                  </label>
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    disabled={savingNotes}
                    className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase text-[#D8C7A8] hover:text-[#F3EFE7] cursor-pointer"
                  >
                    {notesSaved ? (
                      <>
                        <Check className="h-3 w-3 text-[#34D399]" />
                        <span className="text-[#34D399]">Saved</span>
                      </>
                    ) : (
                      <span>{savingNotes ? "Saving..." : "Save Note"}</span>
                    )}
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Add private follow-up notes, call links, or rate estimates..."
                  className="mt-2 w-full border border-[#F3EFE7]/12 bg-[#08080A] px-3.5 py-2.5 text-xs text-[#F3EFE7] placeholder-[#656058] outline-none focus:border-[#D8C7A8]"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
