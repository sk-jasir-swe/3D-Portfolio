import { NextResponse } from "next/server";
import { getAdminConfig, isAdminAuthenticated } from "@/lib/auth";
import { getAdminAuthRecord, getStorageMeta } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const [session, storage, storedAuth] = await Promise.all([
    isAdminAuthenticated(),
    getStorageMeta(),
    getAdminAuthRecord(),
  ]);
  const cfg = getAdminConfig();
  const hasCustomPassword = Boolean(storedAuth?.passwordHash);
  const isDefaultCredentials = cfg.isDefaultCredentials && !hasCustomPassword;

  return NextResponse.json({
    authenticated: session.authenticated,
    email: session.authenticated ? session.email : undefined,
    isDefaultCredentials,
    defaultEmailHint: isDefaultCredentials ? cfg.email : undefined,
    hasCustomPassword: session.authenticated ? hasCustomPassword : undefined,
    passwordUpdatedAt: session.authenticated ? storedAuth?.updatedAt : undefined,
    storage,
  });
}
