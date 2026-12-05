"use client";

import React, { useEffect, useRef, useState } from "react";
import { CornerDownLeft, Terminal } from "lucide-react";
import type { ProfileRecord, ProjectRecord } from "@/types/portfolio";
import {
  triggerBrandPulse,
  triggerSpatialShockwave,
  type SpatialTheme,
  type WorldPhysicsMode,
} from "@/lib/spatial-events";
import {
  playDetentTick,
  playMechanicalClick,
  playShockwaveThump,
  playToggleChime,
} from "@/lib/sound-engine";

interface TerminalLine {
  id: number;
  kind: "cmd" | "out" | "accent" | "err";
  text: string;
}

interface InteractiveTerminalProps {
  profile: ProfileRecord;
  projects: ProjectRecord[];
  theme: SpatialTheme;
  physicsMode: WorldPhysicsMode;
  onSelectProject: (project: ProjectRecord) => void;
  onPhysicsChange: (mode: WorldPhysicsMode) => void;
  onSetTheme: (theme: SpatialTheme) => void;
  onHireClick: () => void;
}

const QUICK_CMDS = ["whoami", "projects", "mode blueprint", "explode", "help"];

export function InteractiveTerminal({
  profile,
  projects,
  theme,
  physicsMode,
  onSelectProject,
  onPhysicsChange,
  onSetTheme,
  onHireClick,
}: InteractiveTerminalProps) {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const nextId = useRef(3);
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: 1,
      kind: "accent",
      text: `skjasir.shell v2.6 — live MongoDB + Three.js bridge`,
    },
    {
      id: 2,
      kind: "out",
      text: `Type "help" or click a preset below to inspect data or control the 3D scene.`,
    },
  ]);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [lines]);

  const append = (entries: Array<Omit<TerminalLine, "id">>) => {
    setLines((prev) => [
      ...prev.slice(-40),
      ...entries.map((entry) => ({ ...entry, id: nextId.current++ })),
    ]);
  };

  const execute = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(" ").trim();

    setHistory((prev) => [trimmed, ...prev.slice(0, 24)]);
    setHistoryIdx(-1);

    if (cmd === "clear" || cmd === "cls") {
      playDetentTick();
      setLines([]);
      return;
    }

    const out: Array<Omit<TerminalLine, "id">> = [
      { kind: "cmd", text: `$ ${trimmed}` },
    ];

    switch (cmd) {
      case "help": {
        playDetentTick();
        out.push(
          { kind: "accent", text: "DATA COMMANDS:" },
          {
            kind: "out",
            text: "  whoami               Profile, availability & location",
          },
          {
            kind: "out",
            text: "  skills               List live admin-managed skills",
          },
          {
            kind: "out",
            text: "  projects             List published projects",
          },
          {
            kind: "out",
            text: "  open <#|name>        Open a project case study drawer",
          },
          {
            kind: "out",
            text: "  experience           Show career milestones",
          },
          {
            kind: "out",
            text: "  resume               Open uploaded resume PDF",
          },
          { kind: "accent", text: "3D & NAVIGATION:" },
          {
            kind: "out",
            text: "  mode <wave|gravity|vortex|blueprint>",
          },
          {
            kind: "out",
            text: "  theme <dark|light>   Switch 3D world lighting",
          },
          {
            kind: "out",
            text: "  explode | pulse      Trigger monolith cutaway + shockwave",
          },
          {
            kind: "out",
            text: "  hire | contact       Jump to scope builder & contact",
          },
          { kind: "out", text: "  clear                Clear terminal output" }
        );
        break;
      }
      case "whoami": {
        playDetentTick();
        out.push(
          {
            kind: "accent",
            text: `${profile.name} — ${profile.role}`,
          },
          {
            kind: "out",
            text: `Location: ${profile.location} · Experience: ${profile.yearsExperience} yrs`,
          },
          {
            kind: "out",
            text: `Status:   ${profile.availabilityLabel} (${profile.email})`,
          },
          {
            kind: "out",
            text: `3D State: mode=${physicsMode} · theme=${theme}`,
          }
        );
        break;
      }
      case "skills": {
        playDetentTick();
        const names = (profile.skills ?? []).map((s) => s.name);
        out.push({
          kind: "out",
          text:
            names.length > 0
              ? names.join("  ·  ")
              : "No skills configured yet.",
        });
        break;
      }
      case "projects":
      case "ls": {
        playDetentTick();
        if (projects.length === 0) {
          out.push({ kind: "out", text: "No published projects found." });
        } else {
          projects.forEach((p, idx) => {
            out.push({
              kind: "out",
              text: `  [${idx + 1}] ${p.title} (${p.category} · ${p.year}) — ${p.pulses} pulses`,
            });
          });
          out.push({
            kind: "accent",
            text: `Tip: run "open 1" or "open ${projects[0].title.split(" ")[0].toLowerCase()}"`,
          });
        }
        break;
      }
      case "open": {
        if (!arg) {
          out.push({
            kind: "err",
            text: `Usage: open <number|name> (e.g. "open 1")`,
          });
          break;
        }
        const byNum = Number(arg);
        let match: ProjectRecord | undefined;
        if (!Number.isNaN(byNum) && byNum >= 1 && byNum <= projects.length) {
          match = projects[byNum - 1];
        } else {
          const q = arg.toLowerCase();
          match = projects.find(
            (p) =>
              p.title.toLowerCase().includes(q) ||
              p.slug.toLowerCase().includes(q)
          );
        }
        if (!match) {
          out.push({ kind: "err", text: `No project matching "${arg}".` });
        } else {
          playMechanicalClick();
          onSelectProject(match);
          out.push({
            kind: "accent",
            text: `Opening case study: ${match.title} →`,
          });
        }
        break;
      }
      case "experience":
      case "exp": {
        playDetentTick();
        const exp = profile.experience ?? [];
        if (exp.length === 0) {
          out.push({ kind: "out", text: "No experience entries listed yet." });
        } else {
          exp.forEach((item) => {
            out.push({
              kind: "out",
              text: `  ${item.period} · ${item.role} @ ${item.company}`,
            });
          });
        }
        break;
      }
      case "resume":
      case "cv": {
        if (profile.resumeUrl) {
          playMechanicalClick();
          window.open(profile.resumeUrl, "_blank", "noopener,noreferrer");
          out.push({ kind: "accent", text: "Opening resume PDF in new tab →" });
        } else {
          out.push({
            kind: "out",
            text: `Resume PDF not uploaded yet. Email ${profile.email} for a direct copy.`,
          });
        }
        break;
      }
      case "mode": {
        const next = arg.toLowerCase();
        if (
          next === "wave" ||
          next === "gravity" ||
          next === "vortex" ||
          next === "blueprint"
        ) {
          onPhysicsChange(next);
          triggerSpatialShockwave(0, 0);
          if (next === "blueprint") playToggleChime(true);
          else playDetentTick();
          out.push({
            kind: "accent",
            text: `3D physics engine switched → ${next.toUpperCase()}`,
          });
        } else {
          out.push({
            kind: "err",
            text: "Valid modes: wave, gravity, vortex, blueprint",
          });
        }
        break;
      }
      case "blueprint":
      case "cad": {
        onPhysicsChange("blueprint");
        triggerSpatialShockwave(0, 0);
        playToggleChime(true);
        out.push({
          kind: "accent",
          text: "3D engine switched → BLUEPRINT CAD WIREFRAME",
        });
        break;
      }
      case "theme": {
        const next = arg.toLowerCase();
        if (next === "dark" || next === "light") {
          onSetTheme(next);
          triggerSpatialShockwave(0, 0);
          playToggleChime(next === "light");
          out.push({
            kind: "accent",
            text: `3D lighting rig switched → ${next === "dark" ? "DARK OBSIDIAN" : "LIGHT GALLERY"}`,
          });
        } else {
          out.push({ kind: "err", text: "Usage: theme dark | theme light" });
        }
        break;
      }
      case "explode":
      case "pulse": {
        triggerBrandPulse(0, 0);
        playShockwaveThump();
        out.push({
          kind: "accent",
          text: "Monolith cutaway + radial 3D shockwave triggered.",
        });
        break;
      }
      case "hire":
      case "contact": {
        playMechanicalClick();
        onHireClick();
        out.push({
          kind: "accent",
          text: "Scrolling to Scope Builder & Direct Brief →",
        });
        break;
      }
      default: {
        out.push({
          kind: "err",
          text: `Unknown command "${cmd}". Type "help" for available commands.`,
        });
      }
    }

    append(out);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    execute(input);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const next = Math.min(historyIdx + 1, history.length - 1);
      setHistoryIdx(next);
      setInput(history[next]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput("");
      } else {
        const next = historyIdx - 1;
        setHistoryIdx(next);
        setInput(history[next]);
      }
    }
  };

  return (
    <div
      id="terminal"
      data-interactive="true"
      onClick={() => inputRef.current?.focus()}
      className="spatial-glass scroll-mt-16 overflow-hidden rounded-3xl border md:scroll-mt-20"
    >
      {/* Terminal Top Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] px-5 py-3.5">
        <div className="flex items-center gap-2 font-mono text-xs text-[var(--ink)]">
          <Terminal className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span className="font-semibold">~ skjasir</span>
          <span className="text-[var(--ink-subtle)]">/ live shell</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_CMDS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                execute(q);
              }}
              className="rounded-full border border-[var(--line)] bg-[var(--surface-solid)]/60 px-2.5 py-0.5 font-mono text-[10px] text-[var(--ink-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--ink)] cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Output Log */}
      <div
        ref={outputRef}
        className="h-44 overflow-y-auto bg-[var(--surface-solid)]/75 px-5 py-3.5 font-mono text-xs leading-relaxed space-y-1"
      >
        {lines.map((line) => (
          <div
            key={line.id}
            className={
              line.kind === "cmd"
                ? "text-[var(--ink)] font-semibold pt-1"
                : line.kind === "accent"
                  ? "text-[var(--accent)]"
                  : line.kind === "err"
                    ? "text-[#F87171]"
                    : "text-[var(--ink-muted)] whitespace-pre-wrap"
            }
          >
            {line.text}
          </div>
        ))}
      </div>

      {/* Prompt Input */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2.5 border-t border-[var(--line)] bg-[var(--surface-solid)]/90 px-5 py-3"
      >
        <span className="font-mono text-xs font-semibold text-[var(--accent)] select-none">
          $
        </span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder='Try "whoami", "open 1", "mode blueprint", or "explode"...'
          aria-label="Interactive portfolio terminal input"
          className="w-full bg-transparent font-mono text-xs text-[var(--ink)] placeholder-[var(--ink-subtle)] outline-none"
        />
        <button
          type="submit"
          aria-label="Run command"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--line)] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)] cursor-pointer"
        >
          <CornerDownLeft className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
