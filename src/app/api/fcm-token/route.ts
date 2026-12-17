import { NextResponse } from "next/server";

export async function POST() {
  // Token storage requires Firebase Admin configuration and auth verification.
  return NextResponse.json({ ok: false, error: "Notifications are not configured." }, { status: 503 });
}
