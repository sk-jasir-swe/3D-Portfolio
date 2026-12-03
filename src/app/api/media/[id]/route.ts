import { NextResponse } from "next/server";
import { readMedia } from "@/lib/store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const media = await readMedia(id);
    if (!media) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const safeFilename = media.filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    const headers: Record<string, string> = {
      "Content-Type": media.mimeType,
      "Cache-Control": "public, max-age=31536000, immutable",
    };
    if (media.mimeType === "application/pdf") {
      headers["Content-Disposition"] = `inline; filename="${safeFilename}"`;
    }

    return new NextResponse(new Uint8Array(media.buffer), {
      status: 200,
      headers,
    });
  } catch (err) {
    console.error("[GET /api/media/[id]]", err);
    return NextResponse.json(
      { error: "Unable to load media" },
      { status: 500 }
    );
  }
}
