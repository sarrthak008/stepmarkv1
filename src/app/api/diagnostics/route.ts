import { NextResponse } from "next/server";
import { collection, getDocs, limit, query, where } from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";
import { getRentals } from "@/services/rentals.service";
import { getStays } from "@/services/stays.service";
import { getTrips } from "@/services/trips.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const db = getDb();
  if (!db) {
    return NextResponse.json({
      readable: false,
      error: "Firebase is not configured. Check .env.local and restart the server.",
    });
  }

  try {
    // Probe one public document read. Denied Firestore rules surface here.
    await getDocs(query(collection(db, "trips"), where("status", "==", "published"), limit(1)));
  } catch (error) {
    return NextResponse.json({
      readable: false,
      error:
        error instanceof Error
          ? `${error.message.replace(/\.$/, "")}. Deploy firestore.rules (Firebase Console → Firestore → Rules) so published content is publicly readable.`
          : "Firestore denied public reads. Deploy firestore.rules.",
    });
  }

  const [trips, stays, rentals] = await Promise.all([
    getTrips(),
    getStays(),
    getRentals(),
  ]);

  return NextResponse.json({
    readable: true,
    published: { trips: trips.length, stays: stays.length, rentals: rentals.length },
  });
}
