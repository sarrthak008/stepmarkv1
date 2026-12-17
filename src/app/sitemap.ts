import type { MetadataRoute } from "next";
import { brand } from "@/config/brand.config";
import { getTripTypes } from "@/config/trip-types.config";
import { getTrips } from "@/services/trips.service";
import { getStays } from "@/services/stays.service";
import { getRentals } from "@/services/rentals.service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = brand.domain;
  const staticRoutes = [
    "",
    "/trips",
    "/stays",
    "/rentals",
    "/review",
    "/about",
    "/contact",
    "/enquiry",
    "/faq",
    "/terms",
    "/privacy",
    "/cancellation-refund",
    "/payment",
    "/booking",
    "/safety",
    "/insurance",
  ].map((path) => ({ url: `${base}${path}`, changeFrequency: "weekly" as const, priority: path === "" ? 1 : 0.7 }));

  const typeRoutes = getTripTypes().flatMap((type) => [
    { url: `${base}/trips/${type.slug}`, changeFrequency: "weekly" as const, priority: 0.8 },
    ...type.subTypes.map((sub) => ({
      url: `${base}/trips/${type.slug}/${sub.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ]);

  const [trips, stays, rentals] = await Promise.all([getTrips(), getStays(), getRentals()]);

  return [
    ...staticRoutes,
    ...typeRoutes,
    ...trips.map((trip) => ({ url: `${base}/trip/${trip.slug}`, lastModified: trip.updatedAt || undefined, changeFrequency: "weekly" as const, priority: 0.9 })),
    ...stays.map((stay) => ({ url: `${base}/stays/${stay.slug}`, lastModified: stay.updatedAt || undefined, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...rentals.map((rental) => ({ url: `${base}/rentals/${rental.slug}`, lastModified: rental.updatedAt || undefined, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
