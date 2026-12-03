"use client";

import React, { useState } from "react";
import { Check, Eye, EyeOff, PenLine, Trash2 } from "lucide-react";
import type { GuestbookEntryRecord } from "@/types/portfolio";

interface GuestbookAdminTabProps {
  entries: GuestbookEntryRecord[];
  onUpdated: (entry: GuestbookEntryRecord) => void;
  onDeleted: (id: string) => void;
}

export function GuestbookAdminTab({
  entries,
  onUpdated,
  onDeleted,
}: GuestbookAdminTabProps) {
  const [filter, setFilter] = useState<"all" | "pending" | "approved">("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const pendingCount = entries.filter((e) => !e.approved).length;
  const filtered = entries.filter((e) => {
    if (filter === "pending") return !e.approved;
    if (filter === "approved") return e.approved;
    return true;
  });

  const handleToggleApprove = async (entry: GuestbookEntryRecord) => {
    setBusyId(entry.id);
    try {
      const res = await fetch(`/api/guestbook/${entry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approved: !entry.approved }),
      });
      if (res.ok) {
        const data = await res.json();
        onUpdated(data.entry);
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (entry: GuestbookEntryRecord) => {
    if (!window.confirm(`Delete guestbook note from "${entry.name}"?`)) return;
    setBusyId(entry.id);
    try {
      const res = await fetch(`/api/guestbook/${entry.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        onDeleted(entry.id);
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#FF4D1C]">
            MODERATED VISITOR WALL
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold text-[#F4F5F7]">
            Guestbook Moderation
          </h2>
          <p className="mt-1 text-xs text-[#98A0AD]">
            New visitor notes arrive as Pending so you control what appears live
            on your &ldquo;Leave a Mark&rdquo; wall.
          </p>
        </div>

        <div className="flex gap-1.5 border border-[#F3EFE7]/12 bg-[#0E0E12] p-1">
          {(
            [
              { id: "all", label: `All (${entries.length})` },
              { id: "pending", label: `Pending (${pendingCount})` },
              {
                id: "approved",
                label: `Live (${entries.length - pendingCount})`,
              },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] cursor-pointer ${
                filter === f.id
                  ? "bg-[#F3EFE7] text-[#050608] font-semibold"
                  : "text-[#A19B90] hover:text-[#F3EFE7]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-[#F3EFE7]/12 bg-[#0E0E12] p-10 text-center font-mono text-xs text-[#656058]">
          No guestbook notes in this filter.
        </div>
      ) : (
        <div className="divide-y divide-[#F3EFE7]/8 border border-[#F3EFE7]/12 bg-[#0E0E12]">
          {filtered.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-wrap items-start justify-between gap-4 p-5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: entry.accentColor || "#C8FF2E" }}
                  />
                  <span className="text-sm font-semibold text-[#F3EFE7]">
                    {entry.name}
                  </span>
                  {entry.role && (
                    <span className="font-mono text-[11px] text-[#A19B90]">
                      · {entry.role}
                    </span>
                  )}
                  <span
                    className={`px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] ${
                      entry.approved
                        ? "border border-[#34D399]/35 bg-[#34D399]/10 text-[#34D399]"
                        : "border border-[#FBBF24]/35 bg-[#FBBF24]/10 text-[#FBBF24]"
                    }`}
                  >
                    {entry.approved ? "Live" : "Pending"}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#F3EFE7]/85">
                  &ldquo;{entry.message}&rdquo;
                </p>
                <span className="mt-2 inline-flex items-center gap-1 font-mono text-[10px] text-[#656058]">
                  <PenLine className="h-3 w-3" />
                  <span>
                    {new Intl.DateTimeFormat("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(new Date(entry.createdAt))}
                  </span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busyId === entry.id}
                  onClick={() => void handleToggleApprove(entry)}
                  className={`inline-flex items-center gap-1.5 border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.12em] cursor-pointer ${
                    entry.approved
                      ? "border-[#F3EFE7]/18 text-[#A19B90] hover:border-[#FBBF24] hover:text-[#FBBF24]"
                      : "border-[#C8FF2E]/50 bg-[#C8FF2E]/12 text-[#C8FF2E] hover:bg-[#C8FF2E] hover:text-[#050608]"
                  }`}
                >
                  {entry.approved ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Approve</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={busyId === entry.id}
                  onClick={() => void handleDelete(entry)}
                  aria-label="Delete note"
                  className="border border-[#F3EFE7]/12 p-2 text-[#A19B90] hover:border-[#FF4D1C] hover:text-[#FF4D1C] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
