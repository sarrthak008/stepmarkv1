import { NextResponse } from "next/server";
import { isDevAuthed } from "@/lib/dev-auth";

export async function GET() {
  return NextResponse.json({ ok: true, authed: await isDevAuthed() });
}
