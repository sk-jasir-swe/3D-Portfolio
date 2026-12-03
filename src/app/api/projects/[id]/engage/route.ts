import { NextResponse } from "next/server";
import { engageProject } from "@/lib/store";
import { engageProjectSchema } from "@/lib/validators";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = engageProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid engagement action." },
        { status: 400 }
      );
    }

    const updated = await engageProject(id, parsed.data.action);
    if (!updated) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, metrics: updated });
  } catch (err) {
    console.error("[POST /api/projects/[id]/engage]", err);
    return NextResponse.json(
      { error: "Failed to record project engagement." },
      { status: 500 }
    );
  }
}
