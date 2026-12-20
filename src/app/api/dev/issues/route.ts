import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { isDevAuthed } from "@/lib/dev-auth";

type IssueInput = {
  message?: string;
  page?: string;
  userAgent?: string;
  screenshotDataUrl?: string | null;
};

export async function GET() {
  if (!(await isDevAuthed())) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  const db = getAdminDb();
  if (!db) return NextResponse.json({ ok: false, error: "Firebase Admin is not configured." }, { status: 503 });
  const snap = await db.collection("devIssues").orderBy("createdAt", "desc").limit(100).get();
  const issues = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }));
  return NextResponse.json({ ok: true, issues });
}

export async function POST(request: Request) {
  const db = getAdminDb();
  if (!db) return NextResponse.json({ ok: false, error: "Firebase Admin is not configured." }, { status: 503 });
  const body = (await request.json().catch(() => ({}))) as IssueInput;
  const message = String(body.message ?? "").trim();
  if (message.length < 5) return NextResponse.json({ ok: false, error: "Please describe the issue (min 5 chars)." }, { status: 400 });

  const doc = {
    message: message.slice(0, 2000),
    page: String(body.page ?? "").slice(0, 500),
    userAgent: String(body.userAgent ?? "").slice(0, 500),
    screenshotDataUrl: typeof body.screenshotDataUrl === "string" && body.screenshotDataUrl.startsWith("data:image/")
      ? body.screenshotDataUrl.slice(0, 2_000_000)
      : null,
    status: "open",
    createdAt: new Date().toISOString(),
  };
  const ref = await db.collection("devIssues").add(doc);
  return NextResponse.json({ ok: true, id: ref.id });
}

export async function PATCH(request: Request) {
  if (!(await isDevAuthed())) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  const db = getAdminDb();
  if (!db) return NextResponse.json({ ok: false, error: "Firebase Admin is not configured." }, { status: 503 });
  const body = (await request.json().catch(() => ({}))) as { id?: string; status?: string };
  const id = String(body.id ?? "");
  if (!id) return NextResponse.json({ ok: false, error: "Missing id" }, { status: 400 });
  await db.collection("devIssues").doc(id).set({ status: String(body.status ?? "open"), updatedAt: new Date().toISOString() }, { merge: true });
  return NextResponse.json({ ok: true });
}
