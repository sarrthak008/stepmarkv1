import { NextResponse } from "next/server";
import { getRecommendedTrips } from "@/services/trips.service";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const trips = await getRecommendedTrips({
    excludeId: params.get("excludeId") ?? undefined,
    typeId: params.get("typeId") ?? undefined,
    subTypeId: params.get("subTypeId") ?? undefined,
    search: params.get("search") ?? undefined,
    count: Math.min(8, Math.max(1, Number(params.get("count") ?? 4))),
  });
  return NextResponse.json({ trips });
}
