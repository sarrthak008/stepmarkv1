import { NextResponse } from "next/server";
import { bookingSchema } from "@/lib/validators/schemas";

const WINDOW_MS = 60 * 60 * 1000;
const MAX_REQUESTS = 8;
const attempts = new Map<string, number[]>();

const rateLimited = (key: string): boolean => {
  const now = Date.now();
  const history = (attempts.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  if (history.length >= MAX_REQUESTS) {
    attempts.set(key, history);
    return true;
  }
  history.push(now);
  attempts.set(key, history);
  return false;
};

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = bookingSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the highlighted fields.", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  // Booking persistence requires configured Firebase Admin + secure ID handling.
  // Return a clear error when not configured instead of silently losing data.
  return NextResponse.json(
    { error: "Online booking is being set up. Please use the enquiry form and we’ll confirm your seats." },
    { status: 503 },
  );
}
