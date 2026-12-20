import { NextResponse } from "next/server";
import { collection, getDocs, limit, query, where } from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";
import { getTrips } from "@/services/trips.service";
import { getStays } from "@/services/stays.service";
import { getRentals } from "@/services/rentals.service";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const q = params.get("q")?.trim() ?? "";
  const requestedMax = Number(params.get("max") ?? 6);
  const max = Number.isFinite(requestedMax) ? Math.max(1, Math.min(12, Math.round(requestedMax))) : 6;
  if (!q) return NextResponse.json({ results: [] });

  const db = getDb();
  if (!db) {
    return NextResponse.json({
      results: [],
      error: "Firebase is not configured. Check the site environment and restart the server.",
    });
  }
  try {
    await getDocs(query(collection(db, "trips"), where("status", "==", "published"), limit(1)));
  } catch (error) {
    return NextResponse.json({
      results: [],
      error:
        error instanceof Error
          ? `${error.message.replace(/\.$/, "")}. Ask the admin to publish firestore.rules so published trips are publicly readable.`
          : "Firestore denied public reads. Ask the admin to publish firestore.rules.",
    });
  }

  const [trips, stays, rentals] = await Promise.all([
    getTrips({ search: q, maxResults: max }),
    getStays({ search: q }),
    getRentals({ search: q }),
  ]);

  const results = [
    ...trips.slice(0, max).map((trip) => ({
      id: `trip-${trip.id}`,
      title: trip.title,
      subtitle: trip.location || "Trip",
      href: `/trip/${trip.slug}`,
      kind: "trip" as const,
    })),
    ...stays.slice(0, max).map((stay) => ({
      id: `stay-${stay.id}`,
      title: stay.name,
      subtitle: stay.location || "Stay",
      href: `/stays/${stay.slug}`,
      kind: "stay" as const,
    })),
    ...rentals.slice(0, max).map((rental) => ({
      id: `rental-${rental.id}`,
      title: rental.name,
      subtitle: rental.location || "Car & cab",
      href: `/rentals/${rental.slug}`,
      kind: "rental" as const,
    })),
  ];

  return NextResponse.json({ results });
}
