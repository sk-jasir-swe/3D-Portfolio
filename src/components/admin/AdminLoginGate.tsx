"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from "lucide-react";

interface AdminLoginGateProps {
  isDefaultCredentials: boolean;
  defaultEmailHint?: string;
  onSuccess: () => void;
}

export function AdminLoginGate({
  isDefaultCredentials,
  defaultEmailHint,
  onSuccess,
}: AdminLoginGateProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        setLoading(false);
        return;
      }
      onSuccess();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#050608] px-5 py-12">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 35%, rgba(200, 255, 46, 0.08), transparent 55%)",
        }}
      />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-[#F4F5F7]/14 bg-[#0B0D12] p-7 sm:p-9 shadow-2xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] uppercase text-[#A19B90] transition-colors hover:text-[#F3EFE7]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return to Portfolio</span>
        </Link>

        <div className="mt-8 flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#C8FF2E]/45 bg-[#C8FF2E]/10 text-[#C8FF2E]">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-mono text-[10px] tracking-[0.2em] uppercase text-[#C8FF2E]">
              PRIVATE ADMIN
            </span>
            <h1 className="font-display text-2xl font-bold text-[#F4F5F7]">
              Sk Jasir Studio
            </h1>
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[#A19B90]">
          Sign in to upload & manage portfolio projects, inspect incoming hire
          briefs, reply to visitor messages, and update live availability.
        </p>

        {isDefaultCredentials && (
          <div className="mt-6 border border-[#D8C7A8]/30 bg-[#D8C7A8]/8 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] uppercase text-[#D8C7A8]">
                <KeyRound className="h-3 w-3" />
                Local Dev Credentials Active
              </span>
              <button
                type="button"
                onClick={() => {
                  setEmail(defaultEmailHint || "admin@skjasir.dev");
                  setPassword("jasir-studio-admin");
                }}
                className="font-mono text-[10px] uppercase text-[#FF4D1C] underline underline-offset-4 hover:text-[#F3EFE7] cursor-pointer"
              >
                Auto-Fill
              </button>
            </div>
            <div className="mt-2 font-mono text-[11px] text-[#A19B90]">
              Email:{" "}
              <span className="text-[#F3EFE7]">
                {defaultEmailHint || "admin@skjasir.dev"}
              </span>
              <br />
              Pass: <span className="text-[#F3EFE7]">jasir-studio-admin</span>
            </div>
            <p className="mt-2 text-[10px] text-[#656058]">
              Set <code>ADMIN_EMAIL</code> &amp; <code>ADMIN_PASSWORD</code> in{" "}
              <code>.env.local</code> before production deploy.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="admin-email"
              className="block font-mono text-[10px] tracking-[0.2em] uppercase text-[#A19B90]"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@skjasir.dev"
              className="mt-2 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-4 py-3 text-sm text-[#F3EFE7] placeholder-[#656058] outline-none focus:border-[#FF4D1C]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block font-mono text-[10px] tracking-[0.2em] uppercase text-[#A19B90]"
            >
              Passphrase
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="mt-2 w-full border border-[#F3EFE7]/15 bg-[#08080A] px-4 py-3 text-sm text-[#F3EFE7] placeholder-[#656058] outline-none focus:border-[#FF4D1C]"
            />
          </div>

          {error && (
            <div className="border border-[#FF4D1C]/50 bg-[#FF4D1C]/10 px-4 py-2.5 font-mono text-xs text-[#FF4D1C]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C8FF2E] py-3.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#050608] transition-transform hover:scale-[1.01] disabled:opacity-50 cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{loading ? "Verifying..." : "Unlock Studio Console"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
