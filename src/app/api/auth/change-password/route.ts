import { NextResponse } from "next/server";
import {
  hashPassword,
  isAdminAuthenticated,
  setAdminSessionCookie,
  verifyAdminPassword,
} from "@/lib/auth";
import { saveAdminPasswordHash } from "@/lib/store";
import { changePasswordSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const auth = await isAdminAuthenticated();
    if (!auth.authenticated || !auth.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue =
        parsed.error.issues[0]?.message || "Invalid password input.";
      return NextResponse.json(
        {
          error: firstIssue,
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { currentPassword, newPassword } = parsed.data;
    const currentCheck = await verifyAdminPassword(currentPassword);
    if (!currentCheck.valid) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(newPassword);
    const saved = await saveAdminPasswordHash(passwordHash);
    await setAdminSessionCookie(auth.email, saved.passwordVersion);

    return NextResponse.json({
      ok: true,
      updatedAt: saved.updatedAt,
    });
  } catch (err) {
    console.error("[POST /api/auth/change-password]", err);
    return NextResponse.json(
      { error: "Unable to update password right now." },
      { status: 500 }
    );
  }
}
