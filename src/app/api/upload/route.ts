import { NextResponse } from "next/server";
import { getAdminAuth, isAdminConfigured } from "@/lib/firebase/admin";
import { isCloudinaryConfigured, uploadToCloudinary } from "@/lib/cloudinary";
import { media, type UploadFolder } from "@/config/media.config";

export const runtime = "nodejs"

export async function POST(request: Request) {
  if (!isCloudinaryConfigured() || !isAdminConfigured()) {
    return NextResponse.json({ error: "Media upload is not configured." }, { status: 503 });
  }
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ error: "Sign in to upload." }, { status: 401 });
  try {
    const auth = await getAdminAuth();
    if (!auth) {
      return NextResponse.json({ error: "Media upload is not configured." }, { status: 503 });
    }
    const decoded = await auth.verifyIdToken(token);
    if (!decoded.admin) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
 // update code
    const form = await request.formData();
    const file = form.get("file");
    const rawFolder = String(form.get("folder") ?? "trips");
    const folder: UploadFolder = rawFolder in media.folders ? (rawFolder as UploadFolder) : "trips";
    if (!(file instanceof File)) return NextResponse.json({ error: "No file received." }, { status: 400 });
    if (!media.acceptedTypes.includes(file.type as (typeof media.acceptedTypes)[number])) {
      return NextResponse.json({ error: "Unsupported file type." }, { status: 415 });
    }
    if (file.size > media.maxFileBytes) {
      return NextResponse.json({ error: "File is larger than 8 MB." }, { status: 413 });
    }

    const uploaded = await uploadToCloudinary(file, folder);
    return NextResponse.json(uploaded, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}