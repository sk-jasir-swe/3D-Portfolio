import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { createMessage, listMessages } from "@/lib/store";
import { createMessageSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await isAdminAuthenticated();
    if (!auth.authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const messages = await listMessages();
    return NextResponse.json({ messages });
  } catch (err) {
    console.error("[GET /api/messages]", err);
    return NextResponse.json(
      { error: "Failed to load inbox messages." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check your form details.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const message = await createMessage(parsed.data);
    return NextResponse.json(
      {
        ok: true,
        referenceCode: message.referenceCode,
        id: message.id,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/messages]", err);
    return NextResponse.json(
      { error: "Unable to send your message right now." },
      { status: 500 }
    );
  }
}
