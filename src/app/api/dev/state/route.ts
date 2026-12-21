import { NextResponse } from "next/server";
import { getAdminAuth, getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { isDevAuthed } from "@/lib/dev-auth";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { v2 as cloudinary } from "cloudinary";

type Metric = {
  label: string;
  used: number;
  limit: number | null;
  unit: "count" | "bytes" | "credits" | "percent";
};

const n = (v: unknown): number | null => {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
  return null;
};

const metric = (label: string, used: unknown, limit: unknown, unit: Metric["unit"]): Metric | null => {
  const u = n(used);
  if (u === null) return null;
  return { label, used: u, limit: n(limit), unit };
};

export async function GET() {
  if (!(await isDevAuthed())) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  let firebaseUsers: number | null = null;
  let firebaseError: string | null = null;
  try {
    const auth = await getAdminAuth();
    if (!auth) {
      firebaseError = "Firebase Admin is not configured.";
    } else {
      const result = await auth.listUsers(1000);
      firebaseUsers = result.users.length;
      if (result.pageToken) firebaseError = "Showing first 1000 users.";
    }
  } catch (e) {
    firebaseError = e instanceof Error ? e.message : "Could not load Firebase users.";
  }

  let cloudinaryMetrics: Metric[] = [];
  let cloudinaryPlan: string | null = null;
  let cloudinaryError: string | null = null;
  try {
    if (!isCloudinaryConfigured()) {
      cloudinaryError = "Cloudinary is not configured.";
    } else {
      const usage = (await cloudinary.api.usage()) as Record<string, unknown>;
      cloudinaryPlan = typeof usage.plan === "string" ? usage.plan : null;

      const credits = (usage.credits as Record<string, unknown> | undefined) ?? {};
      const storage = (usage.storage as Record<string, unknown> | undefined) ?? {};
      const bandwidth = (usage.bandwidth as Record<string, unknown> | undefined) ?? {};
      const mediaLimits = (usage.media_limits as Record<string, unknown> | undefined) ?? {};
      const requests = usage.requests;
      const resources = usage.resources;
      const derived = usage.derived_resources;
      const transformations = (usage.transformations as Record<string, unknown> | undefined) ?? (usage.transformations_usage as Record<string, unknown> | undefined) ?? {};

      const items: Array<Metric | null> = [
        metric("Credits used", credits.usage ?? credits.used, credits.limit, "credits"),
        metric("Credits used %", credits.used_percent, 100, "percent"),
        metric("Storage used", storage.usage, storage.quota ?? storage.limit, "bytes"),
        metric("Bandwidth used", bandwidth.usage, bandwidth.quota ?? bandwidth.limit, "bytes"),
        metric("Resources", resources, usage.resources_limit ?? mediaLimits.resources, "count"),
        metric("Derived resources", derived, null, "count"),
        metric("Requests", requests, usage.requests_limit, "count"),
        metric("Transformations", transformations.usage ?? transformations, transformations.limit, "count"),
      ];

      // de-dupe labels and drop empty/duplicate percent if credits already clear
      const seen = new Set<string>();
      cloudinaryMetrics = items.filter((m): m is Metric => {
        if (!m) return false;
        if (m.label === "Credits used %" && items.some((x) => x?.label === "Credits used" && x.limit !== null)) return false;
        if (seen.has(m.label)) return false;
        seen.add(m.label);
        return true;
      });
    }
  } catch (e) {
    cloudinaryError = e instanceof Error ? e.message : "Could not load Cloudinary usage.";
  }

  let issueCount: number | null = null;
  try {
    const db = getAdminDb();
    if (db) {
      const snap = await db.collection("devIssues").count().get();
      issueCount = snap.data().count;
    }
  } catch {
    // ignore
  }

  return NextResponse.json({
    ok: true,
    firebase: { configured: isAdminConfigured(), users: firebaseUsers, error: firebaseError },
    cloudinary: { configured: isCloudinaryConfigured(), plan: cloudinaryPlan, metrics: cloudinaryMetrics, error: cloudinaryError },
    issues: { count: issueCount },
  });
}
