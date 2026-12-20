import { collection, doc, getDoc, getDocs, limit, query, where } from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";
import type { Trip } from "@/types/trip";

export type TripSort = "newest" | "upcoming" | "price" | "rating";

export type TripFilters = {
  typeSlug?: string;
  subTypeSlug?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  priceMin?: number;
  priceMax?: number;
  duration?: number;
  difficulty?: string;
  minRating?: number;
  seatsAvailable?: number;
  sort?: TripSort;
  maxResults?: number;
  includeDrafts?: boolean;
};

const normalizeDate = (value: unknown): string => {
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  if (value && typeof (value as { toDate?: () => Date }).toDate === "function") {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return "";
};

const emptyTrip = (id: string): Trip => ({
  id,
  title: "",
  slug: "",
  typeId: "",
  subTypeId: "",
  summary: "",
  itineraryHtml: "",
  itineraryJson: null,
  days: [],
  price: 0,
  currency: "INR",
  seatsTotal: 0,
  seatsAvailable: 0,
  batches: [],
  difficulty: "",
  minAge: 0,
  pickupPoints: [],
  location: "",
  images: [],
  inclusions: [],
  exclusions: [],
  thingsToCarry: [],
  faqs: [],
  tags: [],
  seo: { title: "", description: "", focusKeyword: "", ogImage: "" },
  status: "draft",
  isTrending: false,
  isFeatured: false,
  heroPinned: false,
  offer: null,
  ratingAvg: 0,
  ratingCount: 0,
  createdAt: "",
  updatedAt: "",
  createdBy: "",
});

const toPlainData = (data: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(data).filter(
      ([key, value]) =>
        !["_createdAt", "_updatedAt"].includes(key) &&
        !(value && typeof (value as { toDate?: unknown }).toDate === "function"),
    ),
  );

export const normalizeTrip = (id: string, data: Record<string, unknown>): Trip => ({
  ...emptyTrip(id),
  ...toPlainData(data),
  id,
  images: Array.isArray(data.images) ? (data.images as string[]) : [],
  days: Array.isArray(data.days) ? (data.days as Trip["days"]) : [],
  batches: Array.isArray(data.batches) ? (data.batches as Trip["batches"]) : [],
  inclusions: Array.isArray(data.inclusions) ? (data.inclusions as string[]) : [],
  exclusions: Array.isArray(data.exclusions) ? (data.exclusions as string[]) : [],
  thingsToCarry: Array.isArray(data.thingsToCarry) ? (data.thingsToCarry as string[]) : [],
  faqs: Array.isArray(data.faqs) ? (data.faqs as Trip["faqs"]) : [],
  tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
  pickupPoints: Array.isArray(data.pickupPoints) ? (data.pickupPoints as string[]) : [],
  seo: (data.seo as Trip["seo"]) ?? emptyTrip(id).seo,
  createdAt: normalizeDate(data.createdAt) || normalizeDate(data._createdAt),
  updatedAt: normalizeDate(data.updatedAt) || normalizeDate(data.createdAt),
});

const readAllTrips = async (): Promise<Trip[]> => {
  const db = getDb();
  if (!db) return [];
  try {
    const snapshot = await getDocs(query(collection(db, "trips"), where("status", "==", "published"), limit(500)));
    return snapshot.docs
      .map((item) => normalizeTrip(item.id, item.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
};

const startOfDay = (value: string): number => {
  const parsed = new Date(value).getTime();
  return Number.isNaN(parsed) ? Number.NEGATIVE_INFINITY : parsed;
};

export const getTrips = async (filters: TripFilters = {}): Promise<Trip[]> => {
  let trips = await readAllTrips();
  if (!filters.includeDrafts) trips = trips.filter((trip) => trip.status === "published");

  if (filters.typeSlug) trips = trips.filter((trip) => trip.typeId === filters.typeSlug);
  if (filters.subTypeSlug) trips = trips.filter((trip) => trip.subTypeId === filters.subTypeSlug);
  if (filters.difficulty) trips = trips.filter((trip) => trip.difficulty === filters.difficulty);
  if (filters.priceMin !== undefined) trips = trips.filter((trip) => trip.price >= filters.priceMin!);
  if (filters.priceMax !== undefined) trips = trips.filter((trip) => trip.price <= filters.priceMax!);
  if (filters.duration !== undefined) {
    trips = trips.filter((trip) => trip.days.length === filters.duration);
  }
  if (filters.minRating !== undefined) {
    trips = trips.filter((trip) => trip.ratingAvg >= filters.minRating!);
  }
  if (filters.seatsAvailable !== undefined) {
    trips = trips.filter((trip) => trip.seatsAvailable >= filters.seatsAvailable!);
  }
  if (filters.dateFrom) {
    const from = startOfDay(filters.dateFrom);
    trips = trips.filter((trip) =>
      trip.batches.some((batch) => startOfDay(batch.start) >= from),
    );
  }
  if (filters.dateTo) {
    const to = startOfDay(filters.dateTo);
    trips = trips.filter((trip) =>
      trip.batches.some((batch) => startOfDay(batch.start) <= to),
    );
  }
  if (filters.search) {
    const words = filters.search.toLowerCase().split(/\s+/).filter(Boolean);
    trips = trips.filter((trip) => {
      const haystack = [trip.title, trip.summary, trip.location, ...trip.tags]
        .join(" ")
        .toLowerCase();
      return words.every((word) => haystack.includes(word));
    });
  }

  const today = new Date().toISOString();
  switch (filters.sort) {
    case "upcoming":
      trips.sort((a, b) => {
        const aDate = a.batches.map((batch) => batch.start).sort()[0] ?? "9999";
        const bDate = b.batches.map((batch) => batch.start).sort()[0] ?? "9999";
        return aDate.localeCompare(bDate);
      });
      break;
    case "price":
      trips.sort((a, b) => a.price - b.price);
      break;
    case "rating":
      trips.sort((a, b) => b.ratingAvg - a.ratingAvg);
      break;
    default:
      trips.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  if (filters.sort === "upcoming") {
    trips = trips.filter((trip) => trip.batches.some((batch) => batch.start >= today));
  }

  return filters.maxResults ? trips.slice(0, filters.maxResults) : trips;
};

export const getTripBySlug = async (slug: string): Promise<Trip | null> => {
  const db = getDb();
  if (!db) return null;
  try {
    const snapshot = await getDocs(query(collection(db, "trips"), where("status", "==", "published"), limit(500)));
    const item = snapshot.docs.find((doc) => doc.data().slug === slug);
    if (!item) return null;
    return normalizeTrip(item.id, item.data() as Record<string, unknown>);
  } catch {
    return null;
  }
};

export const getTripById = async (id: string): Promise<Trip | null> => {
  const db = getDb();
  if (!db) return null;
  try {
    const snapshot = await getDoc(doc(db, "trips", id));
    return snapshot.exists() ? normalizeTrip(snapshot.id, snapshot.data() as Record<string, unknown>) : null;
  } catch {
    return null;
  }
};

export const getNewestTrips = (count = 8): Promise<Trip[]> =>
  getTrips({ sort: "newest", maxResults: count });

export const getUpcomingTrips = (count = 8): Promise<Trip[]> =>
  getTrips({ sort: "upcoming", maxResults: count });

export const getTrendingTrips = async (count = 8): Promise<Trip[]> => {
  const trips = await getTrips({ sort: "rating" });
  return [...trips.filter((trip) => trip.isTrending), ...trips]
    .filter((trip, index, list) => list.findIndex((item) => item.id === trip.id) === index)
    .slice(0, count);
};

export const getPinnedTrips = async (count = 8): Promise<Trip[]> => {
  const trips = await getTrips({ sort: "newest" });
  return trips.filter((trip) => trip.heroPinned).slice(0, count);
};

export const getOfferTrips = async (count = 8): Promise<Trip[]> => {
  const trips = await getTrips();
  return trips.filter((trip) => trip.offer !== null).slice(0, count);
};

export const getRecommendedTrips = async (params: {
  excludeId?: string;
  typeId?: string;
  subTypeId?: string;
  search?: string;
  count?: number;
}): Promise<Trip[]> => {
  const all = await getTrips({ sort: "rating" });
  const candidates = all.filter((trip) => trip.id !== params.excludeId);
  const words = (params.search ?? "")
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word.length > 2);

  const score = (trip: Trip): number => {
    let value = 0;
    if (params.typeId && trip.typeId === params.typeId) value += 4;
    if (params.subTypeId && trip.subTypeId === params.subTypeId) value += 3;
    if (trip.isTrending) value += 2;
    if (trip.isFeatured) value += 1;
    const haystack = [trip.title, trip.summary, trip.location, ...trip.tags].join(" ").toLowerCase();
    if (words.some((word) => haystack.includes(word))) value += 2;
    return value;
  };

  return candidates.sort((a, b) => score(b) - score(a)).slice(0, params.count ?? 4);
};

export const getAllTripSlugs = async (): Promise<{ slug: string; updatedAt: string }[]> => {
  const trips = await getTrips();
  return trips.map((trip) => ({ slug: trip.slug, updatedAt: trip.updatedAt }));
};
