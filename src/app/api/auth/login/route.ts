import { NextResponse } from "next/server";
import { setAdminSessionCookie, verifyAdminCredentials } from "@/lib/auth";
import { loginSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email and password." },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const verification = await verifyAdminCredentials(email, password);
    if (!verification.valid) {
      return NextResponse.json(
        { error: "Invalid studio credentials." },
        { status: 401 }
      );
    }

    await setAdminSessionCookie(email, verification.passwordVersion);
    return NextResponse.json({ ok: true, email });
  } catch (err) {
    console.error("[POST /api/auth/login]", err);
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
