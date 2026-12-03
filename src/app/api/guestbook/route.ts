import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { createGuestbookEntry, listGuestbook } from "@/lib/store";
import { createGuestbookSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const wantAll = searchParams.get("all") === "true";

    let includePending = false;
    if (wantAll) {
      const auth = await isAdminAuthenticated();
      if (auth.authenticated) {
        includePending = true;
      }
    }

    const entries = await listGuestbook({ includePending });
    return NextResponse.json({ entries });
  } catch (err) {
    console.error("[GET /api/guestbook]", err);
    return NextResponse.json(
      { error: "Failed to load guestbook entries." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createGuestbookSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue =
        parsed.error.issues[0]?.message || "Please check your entry.";
      return NextResponse.json(
        {
          error: firstIssue,
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const created = await createGuestbookEntry(parsed.data);
    return NextResponse.json({ ok: true, entry: created }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/guestbook]", err);
    return NextResponse.json(
      { error: "Unable to submit guestbook entry." },
      { status: 500 }
    );
  }
}
