"use client";

import React, { useEffect, useState } from "react";
import { Clock, Globe } from "lucide-react";

interface TimezoneSnapshot {
  istTime: string;
  visitorTime: string;
  visitorZone: string;
  offsetHours: number; // visitor offset relative to IST in hours (e.g. -5.5 for UTC, -10.5 for EST)
  istHourFloat: number;
  visitorHour: number;
  jasirOnline: boolean;
  overlapHours: number;
  overlapIndices: boolean[]; // 24 slots in visitor's local hours
  jasirIndices: boolean[]; // 24 slots in visitor's local hours when Jasir works (09:30–20:00 IST)
}

function getHourInZone(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0) % 24;
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return h + m / 60;
}

function computeSnapshot(): TimezoneSnapshot {
  const now = new Date();
  const visitorZone =
    Intl.DateTimeFormat().resolvedOptions().timeZone || "Local";

  const istTime = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(now);

  const visitorTime = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(now);

  const istHourFloat = getHourInZone(now, "Asia/Kolkata");
  const localHourFloat = now.getHours() + now.getMinutes() / 60;

  // Shortest signed offset in hours: local - IST
  let diff = localHourFloat - istHourFloat;
  if (diff > 12) diff -= 24;
  if (diff < -12) diff += 24;
  const offsetHours = Math.round(diff * 2) / 2;

  const jasirOnline = istHourFloat >= 9.5 && istHourFloat < 20;

  const overlapIndices: boolean[] = [];
  const jasirIndices: boolean[] = [];
  let overlapHours = 0;

  // Map each local hour h (0..23) back to IST hour
  for (let h = 0; h < 24; h++) {
    const midLocal = h + 0.5;
    const correspondingIst = ((midLocal - offsetHours) % 24 + 24) % 24;
    const isJasirWork = correspondingIst >= 9.5 && correspondingIst < 20;
    const isVisitorWork = h >= 9 && h < 18;
    jasirIndices.push(isJasirWork);
    const both = isJasirWork && isVisitorWork;
    overlapIndices.push(both);
    if (both) overlapHours += 1;
  }

  return {
    istTime,
    visitorTime,
    visitorZone,
    offsetHours,
    istHourFloat,
    visitorHour: now.getHours(),
    jasirOnline,
    overlapHours,
    overlapIndices,
    jasirIndices,
  };
}

export function TimezoneOverlapWidget() {
  const [snap, setSnap] = useState<TimezoneSnapshot | null>(null);

  useEffect(() => {
    const tick = () => setSnap(computeSnapshot());
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  if (!snap) {
    return (
      <div className="flex min-h-[206px] items-center justify-center rounded-2xl border border-[var(--line)] bg-[var(--surface-solid)]/60 p-4 font-mono text-[11px] text-[var(--ink-subtle)]">
        Syncing live timezone overlap...
      </div>
    );
  }

  const shortZone = snap.visitorZone.split("/").pop()?.replace(/_/g, " ") || "Local";
  const offsetLabel =
    snap.offsetHours === 0
      ? "Same timezone as IST"
      : `${Math.abs(snap.offsetHours)}h ${snap.offsetHours > 0 ? "ahead of" : "behind"} IST`;

  return (
    <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-solid)]/65 p-4 space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-subtle)]">
          <Globe className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>Live Timezone Sync</span>
        </span>
        <span
          className={`inline-flex items-center gap-1.5 font-mono text-[10px] ${
            snap.jasirOnline ? "text-[#34D399]" : "text-[#FBBF24]"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              snap.jasirOnline ? "bg-[#34D399]" : "bg-[#FBBF24]"
            }`}
          />
          <span>{snap.jasirOnline ? "In Work Hours" : "Async Reply"}</span>
        </span>
      </div>

      {/* Dual Live Clocks */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)]/55 px-3 py-2">
          <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--ink-subtle)]">
            Jasir · IST
          </span>
          <span className="mt-0.5 block font-mono text-xs font-semibold text-[var(--ink)]">
            {snap.istTime}
          </span>
        </div>
        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)]/55 px-3 py-2">
          <span className="block truncate font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--ink-subtle)]">
            You · {shortZone}
          </span>
          <span className="mt-0.5 block font-mono text-xs font-semibold text-[var(--ink)]">
            {snap.visitorTime}
          </span>
        </div>
      </div>

      {/* 24-Hour Visual Collaboration Strip */}
      <div>
        <div className="flex h-3.5 items-end gap-[2px]">
          {snap.overlapIndices.map((isOverlap, h) => {
            const isNow = h === snap.visitorHour;
            const isJasir = snap.jasirIndices[h];
            return (
              <div
                key={h}
                title={`${String(h).padStart(2, "0")}:00 your time — ${
                  isOverlap
                    ? "Live overlap window"
                    : isJasir
                      ? "Jasir working hours"
                      : "Async window"
                }`}
                className={`flex-1 rounded-[2px] transition-all ${
                  isNow ? "h-full ring-1 ring-[var(--ink)]" : isOverlap ? "h-3" : isJasir ? "h-2" : "h-1"
                } ${
                  isOverlap
                    ? "bg-[var(--accent)]"
                    : isJasir
                      ? "bg-[var(--ink)]/35"
                      : "bg-[var(--line)]"
                }`}
              />
            );
          })}
        </div>
        <div className="mt-1.5 flex items-center justify-between font-mono text-[9px] text-[var(--ink-subtle)]">
          <span>00:00</span>
          <span>12:00</span>
          <span>23:00</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-2.5 font-mono text-[10px]">
        <span className="inline-flex items-center gap-1 text-[var(--ink)]">
          <Clock className="h-3 w-3 text-[var(--accent)]" />
          <span>
            {snap.overlapHours > 0
              ? `${snap.overlapHours}h daily live overlap`
              : "Async-first friendly"}
          </span>
        </span>
        <span className="text-[var(--ink-subtle)]">{offsetLabel}</span>
      </div>
    </div>
  );
}
