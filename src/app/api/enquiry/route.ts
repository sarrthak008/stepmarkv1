import { NextResponse } from "next/server";
import { enquirySchema } from "@/lib/validators/schemas";
import { createEnquiry } from "@/services/enquiries.service";

const WINDOW_MS = 60 * 60 * 1000;
const MAX_REQUESTS = 5;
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
    return NextResponse.json({ error: "Too many enquiries. Please try again later." }, { status: 429 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = enquirySchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the highlighted fields.", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  try {
    const result = await createEnquiry(parsed.data);
    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not save your enquiry. Please try again." }, { status: 503 });
  }
}
