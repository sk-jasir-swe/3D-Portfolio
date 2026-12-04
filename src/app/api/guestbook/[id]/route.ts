import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteGuestbookEntry, updateGuestbookEntry } from "@/lib/store";
import { updateGuestbookSchema } from "@/lib/validators";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await isAdminAuthenticated();
    if (!auth.authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateGuestbookSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update." }, { status: 400 });
    }

    const entry = await updateGuestbookEntry(id, parsed.data.approved);
    if (!entry) {
      return NextResponse.json({ error: "Entry not found" }, { status: 404 });
    }
    revalidatePath("/");
    return NextResponse.json({ entry });
  } catch (err) {
    console.error("[PATCH /api/guestbook/[id]]", err);
    return NextResponse.json(
      { error: "Failed to update guestbook entry." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await isAdminAuthenticated();
    if (!auth.authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const deleted = await deleteGuestbookEntry(id);
    if (!deleted) {
      return NextResponse.json({ error: "Entry not found" }, { status: 404 });
    }
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/guestbook/[id]]", err);
    return NextResponse.json(
      { error: "Failed to delete guestbook entry." },
      { status: 500 }
    );
  }
}
