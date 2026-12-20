import { NextResponse } from "next/server";
import { clearDevCookie, devPasswordMatches, isDevPasswordConfigured, setDevCookie } from "@/lib/dev-auth";

export async function POST(request: Request) {
  if (!isDevPasswordConfigured()) {
    return NextResponse.json({ ok: false, error: "Developer password is not configured (DEVELOPER_PANEL_PASSWORD)." }, { status: 503 });
  }
  const body = (await request.json().catch(() => ({}))) as { password?: string };
  const password = String(body.password ?? "");
  if (!devPasswordMatches(password)) {
    return NextResponse.json({ ok: false, error: "Wrong password." }, { status: 401 });
  }
  await setDevCookie();
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  await clearDevCookie();
  return NextResponse.json({ ok: true });
}
