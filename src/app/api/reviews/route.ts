import { NextResponse } from "next/server";
import { z } from "zod";
import { reviewSchema } from "@/lib/validators/schemas";
import { createReview, updateReview } from "@/services/reviews.service";
import { getAppSettingsClient } from "@/services/settings-client.service";

const publicReviewSchema = reviewSchema.extend({
  honeypot: z.string().max(0, "Spam detected.").optional(),
});

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 20;
const SUBMISSION_TTL_MS = 60 * 60 * 1000;

type CachedResult = { id: string; pending: boolean; at: number };

const attempts = new Map<string, number[]>();
const completed = new Map<string, CachedResult>();

const requestIp = (request: Request): string | null => {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const real = request.headers.get("x-real-ip")?.trim();
  const ip = forwarded || real || null;
  if (!ip || ip === "local" || ip === "127.0.0.1" || ip === "::1" || ip === "::ffff:127.0.0.1") {
    return null;
  }
  return ip;
};

const isRateLimited = (key: string | null): boolean => {
  if (!key) return false;
  const now = Date.now();
  const history = (attempts.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  if (history.length >= MAX_REQUESTS) {
    attempts.set(key, history);
    return true;
  }
  return false;
};

const recordSubmission = (key: string | null): void => {
  if (!key) return;
  const now = Date.now();
  const history = (attempts.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  history.push(now);
  attempts.set(key, history);
};

const cachedResult = (submissionId?: string): CachedResult | null => {
  if (!submissionId) return null;
  const entry = completed.get(submissionId);
  if (!entry) return null;
  if (Date.now() - entry.at > SUBMISSION_TTL_MS) {
    completed.delete(submissionId);
    return null;
  }
  return entry;
};

const rememberResult = (submissionId: string | undefined, id: string, pending: boolean): void => {
  if (!submissionId) return;
  completed.set(submissionId, { id, pending, at: Date.now() });
  if (completed.size <= 500) return;
  const cutoff = Date.now() - SUBMISSION_TTL_MS;
  for (const [key, value] of completed) {
    if (value.at < cutoff) completed.delete(key);
  }
};

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = publicReviewSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the highlighted fields.", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const { honeypot, submissionId, ...values } = parsed.data;
  if (honeypot) return NextResponse.json({ error: "Spam detected." }, { status: 400 });

  const cached = cachedResult(submissionId);
  if (cached) {
    return NextResponse.json({ id: cached.id, pending: cached.pending, duplicate: true }, { status: 201 });
  }

  const ip = requestIp(request);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "You have sent several reviews recently. Please wait a few minutes and try again." },
      { status: 429 },
    );
  }

  try {
    const id = await createReview(values, null);
    let pending = true;
    const settings = await getAppSettingsClient().catch(() => null);
    if (settings?.reviews.autoApprove) {
      try {
        await updateReview(id, { status: "approved" });
        pending = false;
      } catch {
        // The review is saved as pending; moderation can still approve it later.
      }
    }

    recordSubmission(ip);
    rememberResult(submissionId, id, pending);
    return NextResponse.json({ id, pending }, { status: 201 });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "";
    return NextResponse.json({
      error: /permission/i.test(detail)
        ? "Reviews are blocked by Firestore rules. Ask the admin to publish firestore.rules."
        : "Could not save your review. Please try again.",
    }, { status: 503 });
  }
}
