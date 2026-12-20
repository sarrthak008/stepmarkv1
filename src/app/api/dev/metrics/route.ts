import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import { isDevAuthed } from "@/lib/dev-auth";

type DevPanelDoc = {
  maintenanceEnabled?: boolean;
  maintenanceMessage?: string;
  visits?: number;
  visitsByDay?: Record<string, number>;
  lockdownEnabled?: boolean;
  lockdownUntil?: string;
  lockdownMessage?: string;
};

const defaults = {
  maintenanceEnabled: false,
  maintenanceMessage: "We’re doing a quick update. Please check back soon.",
  visits: 0,
  lockdownEnabled: false,
  lockdownUntil: "",
  lockdownMessage: "Service will start soon.",
};

const dayKey = (d: Date) => d.toISOString().slice(0, 10);
const lastNDays = (n: number) => {
  const out: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    d.setUTCDate(d.getUTCDate() - i);
    out.push(dayKey(d));
  }
  return out;
};

function shape(data: DevPanelDoc) {
  const visitsByDay = data.visitsByDay ?? {};
  const days = lastNDays(7);
  const visitsLast7Days = days.map((date) => ({ date, count: Number(visitsByDay[date] ?? 0) }));
  const today = dayKey(new Date());
  return {
    maintenanceEnabled: Boolean(data.maintenanceEnabled),
    maintenanceMessage:
      typeof data.maintenanceMessage === "string" && data.maintenanceMessage.trim()
        ? data.maintenanceMessage
        : defaults.maintenanceMessage,
    visits: typeof data.visits === "number" ? data.visits : 0,
    visitsToday: Number(visitsByDay[today] ?? 0),
    visitsLast7Days,
    lockdownEnabled: Boolean(data.lockdownEnabled),
    lockdownUntil: typeof data.lockdownUntil === "string" ? data.lockdownUntil : "",
    lockdownMessage:
      typeof data.lockdownMessage === "string" && data.lockdownMessage.trim()
        ? data.lockdownMessage
        : defaults.lockdownMessage,
  };
}

async function getDoc() {
  const db = getAdminDb();
  if (!db) return { db: null as null, ref: null as null, data: defaults as DevPanelDoc };
  const ref = db.collection("settings").doc("devPanel");
  const snap = await ref.get();
  const data = (snap.exists ? (snap.data() as DevPanelDoc) : {}) ?? {};
  return { db, ref, data };
}

export async function GET() {
  const { data } = await getDoc();
  return NextResponse.json({ ok: true, ...shape(data) });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    type?: string;
    maintenanceEnabled?: boolean;
    maintenanceMessage?: string;
    lockdownEnabled?: boolean;
    lockdownUntil?: string;
    lockdownMessage?: string;
  };
  const { db, ref } = await getDoc();
  if (!db || !ref) return NextResponse.json({ ok: false, error: "Firebase Admin is not configured." }, { status: 503 });

  if (body.type === "visit") {
    const today = dayKey(new Date());
    await ref.set(
      {
        visits: FieldValue.increment(1),
        [`visitsByDay.${today}`]: FieldValue.increment(1),
        updatedAt: new Date().toISOString(),
      },
      { merge: true },
    );
    const snap = await ref.get();
    return NextResponse.json({ ok: true, ...shape((snap.data() as DevPanelDoc | undefined) ?? {}) });
  }

  if (!(await isDevAuthed())) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const patch: Record<string, unknown> = { updatedAt: new Date().toISOString() };
  if (typeof body.maintenanceEnabled === "boolean") patch.maintenanceEnabled = body.maintenanceEnabled;
  if (typeof body.maintenanceMessage === "string") patch.maintenanceMessage = body.maintenanceMessage.slice(0, 500);
  if (typeof body.lockdownEnabled === "boolean") patch.lockdownEnabled = body.lockdownEnabled;
  if (typeof body.lockdownUntil === "string") patch.lockdownUntil = body.lockdownUntil;
  if (typeof body.lockdownMessage === "string") patch.lockdownMessage = body.lockdownMessage.slice(0, 200);
  await ref.set(patch, { merge: true });
  const snap = await ref.get();
  return NextResponse.json({ ok: true, ...shape((snap.data() as DevPanelDoc | undefined) ?? {}) });
}
