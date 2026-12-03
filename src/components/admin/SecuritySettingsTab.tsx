"use client";

import React, { useState } from "react";
import { Check, Eye, EyeOff, KeyRound, ShieldCheck } from "lucide-react";
import type { StorageMeta } from "@/types/portfolio";

interface SecuritySettingsTabProps {
  email?: string;
  hasCustomPassword?: boolean;
  passwordUpdatedAt?: string;
  storage: StorageMeta;
  onPasswordUpdated: (updatedAt: string) => void;
}

export function SecuritySettingsTab({
  email,
  hasCustomPassword,
  passwordUpdatedAt,
  storage,
  onPasswordUpdated,
}: SecuritySettingsTabProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const lengthOk = newPassword.length >= 8;
  const matchesConfirm =
    newPassword.length > 0 && newPassword === confirmPassword;
  const differentFromCurrent =
    newPassword.length > 0 &&
    currentPassword.length > 0 &&
    newPassword !== currentPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }
    if (newPassword === currentPassword) {
      setError("New password must be different from your current password.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update password.");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccessMessage(
        "Password updated successfully. Your session was refreshed and any older sessions were signed out."
      );
      if (data.updatedAt) {
        onPasswordUpdated(data.updatedAt);
      }
    } catch {
      setError("Network error while updating password.");
    } finally {
      setSaving(false);
    }
  };

  const formattedUpdatedAt = passwordUpdatedAt
    ? new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(passwordUpdatedAt))
    : null;

  return (
    <div className="max-w-3xl space-y-6">
      {/* Security Status Card */}
      <div className="border border-[#F3EFE7]/12 bg-[#0E0E12] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#FF4D1C]">
              ADMIN ACCESS &amp; CREDENTIALS
            </span>
            <h2 className="mt-1 font-serif text-3xl text-[#F3EFE7]">
              Change Password
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#A19B90]">
              Your updated password is stored securely as a salted scrypt hash in{" "}
              {storage.mode === "mongodb"
                ? "MongoDB"
                : "data/local-store.json"}{" "}
              and overrides the <code>ADMIN_PASSWORD</code> environment value.
            </p>
          </div>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#C8FF2E]/40 bg-[#C8FF2E]/10 text-[#C8FF2E]">
            <ShieldCheck className="h-5 w-5" />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#F3EFE7]/10 pt-5 sm:grid-cols-3">
          <div className="border border-[#F3EFE7]/10 bg-[#08080A] px-3.5 py-3">
            <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-[#656058]">
              Admin Email
            </span>
            <span className="mt-1 block truncate font-mono text-xs text-[#F3EFE7]">
              {email || "—"}
            </span>
          </div>
          <div className="border border-[#F3EFE7]/10 bg-[#08080A] px-3.5 py-3">
            <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-[#656058]">
              Password Source
            </span>
            <span className="mt-1 block font-mono text-xs text-[#34D399]">
              {hasCustomPassword
                ? storage.mode === "mongodb"
                  ? "Custom (MongoDB)"
                  : "Custom (Local Store)"
                : "Environment / Default"}
            </span>
          </div>
          <div className="border border-[#F3EFE7]/10 bg-[#08080A] px-3.5 py-3">
            <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-[#656058]">
              Last Changed
            </span>
            <span className="mt-1 block font-mono text-xs text-[#A19B90]">
              {formattedUpdatedAt || "Never updated in UI"}
            </span>
          </div>
        </div>
      </div>

      {/* Change Password Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5 border border-[#F3EFE7]/12 bg-[#0E0E12] p-6 sm:p-8"
      >
        <div>
          <label
            htmlFor="current-password"
            className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]"
          >
            Current Password
          </label>
          <div className="relative mt-1.5">
            <input
              id="current-password"
              name="currentPassword"
              type={showCurrent ? "text" : "password"}
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className="w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 pr-11 text-sm text-[#F3EFE7] placeholder-[#656058] outline-none focus:border-[#FF4D1C]"
            />
            <button
              type="button"
              onClick={() => setShowCurrent((prev) => !prev)}
              aria-label={
                showCurrent ? "Hide current password" : "Show current password"
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#656058] hover:text-[#F3EFE7] cursor-pointer"
            >
              {showCurrent ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="new-password"
              className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]"
            >
              New Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="new-password"
                name="newPassword"
                type={showNew ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 pr-11 text-sm text-[#F3EFE7] placeholder-[#656058] outline-none focus:border-[#FF4D1C]"
              />
              <button
                type="button"
                onClick={() => setShowNew((prev) => !prev)}
                aria-label={
                  showNew ? "Hide new password" : "Show new password"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#656058] hover:text-[#F3EFE7] cursor-pointer"
              >
                {showNew ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19B90]"
            >
              Confirm New Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="confirm-password"
                name="confirmPassword"
                type={showConfirm ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full border border-[#F3EFE7]/15 bg-[#08080A] px-3.5 py-2.5 pr-11 text-sm text-[#F3EFE7] placeholder-[#656058] outline-none focus:border-[#FF4D1C]"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={
                  showConfirm
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#656058] hover:text-[#F3EFE7] cursor-pointer"
              >
                {showConfirm ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Live Validation Hints */}
        <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-[#F3EFE7]/8 pt-4 font-mono text-[11px]">
          <span
            className={`inline-flex items-center gap-1.5 ${
              lengthOk ? "text-[#34D399]" : "text-[#656058]"
            }`}
          >
            <Check className="h-3.5 w-3.5" />
            <span>8+ characters</span>
          </span>
          <span
            className={`inline-flex items-center gap-1.5 ${
              matchesConfirm ? "text-[#34D399]" : "text-[#656058]"
            }`}
          >
            <Check className="h-3.5 w-3.5" />
            <span>Matches confirmation</span>
          </span>
          <span
            className={`inline-flex items-center gap-1.5 ${
              differentFromCurrent ? "text-[#34D399]" : "text-[#656058]"
            }`}
          >
            <Check className="h-3.5 w-3.5" />
            <span>Different from current</span>
          </span>
        </div>

        {error && (
          <div className="border border-[#FF4D1C]/50 bg-[#FF4D1C]/10 px-4 py-3 font-mono text-xs text-[#FF4D1C]">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="flex items-start gap-2 border border-[#34D399]/40 bg-[#34D399]/10 px-4 py-3 font-mono text-xs text-[#34D399]">
            <Check className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        <div className="flex items-center justify-end border-t border-[#F3EFE7]/10 pt-5">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-[#FF4D1C] px-7 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#08080A] hover:bg-[#F3EFE7] disabled:opacity-50 cursor-pointer"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>{saving ? "Updating..." : "Update Password"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
