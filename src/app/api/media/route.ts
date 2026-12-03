import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { saveMedia } from "@/lib/store";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/avif",
]);
const ALLOWED_DOC_TYPES = new Set(["application/pdf"]);
// Vercel Serverless Functions enforce a 4.5MB request body cap, so cap uploads at 4MB.
const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4MB
const MAX_PDF_BYTES = 4 * 1024 * 1024; // 4MB

export async function POST(request: Request) {
  try {
    const auth = await isAdminAuthenticated();
    if (!auth.authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach a file." },
        { status: 400 }
      );
    }

    const isImage = ALLOWED_IMAGE_TYPES.has(file.type);
    const isPdf = ALLOWED_DOC_TYPES.has(file.type);

    if (!isImage && !isPdf) {
      return NextResponse.json(
        {
          error:
            "Unsupported format. Upload PNG, JPG, WEBP, GIF, AVIF, or PDF.",
        },
        { status: 400 }
      );
    }

    const maxBytes = isPdf ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
    if (file.size > maxBytes) {
      return NextResponse.json(
        {
          error: isPdf
            ? "PDF must be smaller than 4MB."
            : "Image must be smaller than 4MB.",
        },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const saved = await saveMedia({
      filename: file.name || (isPdf ? "resume.pdf" : "project-cover"),
      mimeType: file.type,
      buffer,
    });

    return NextResponse.json({ ok: true, ...saved }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/media]", err);
    return NextResponse.json(
      { error: "Failed to upload file." },
      { status: 500 }
    );
  }
}
