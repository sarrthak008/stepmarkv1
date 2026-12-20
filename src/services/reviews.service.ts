import { addDoc, collection, getDocs, limit, query, serverTimestamp, updateDoc, doc, where } from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";
import type { ReviewInput } from "@/lib/validators/schemas";
import type { RatingBreakdown, Review } from "@/types/review";

const normalizeDate = (value: unknown): string => {
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  if (value && typeof (value as { toDate?: () => Date }).toDate === "function") {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return "";
};

export const normalizeReview = (id: string, data: Record<string, unknown>): Review => ({
  id,
  userId: (data.userId as string | null) ?? null,
  tripId: (data.tripId as string | null) ?? null,
  tripSlug: (data.tripSlug as string | null) ?? null,
  bookingId: (data.bookingId as string | null) ?? null,
  bookingReference: (data.bookingReference as string | null) ?? null,
  rating: Number(data.rating ?? 0),
  title: String(data.title ?? ""),
  text: String(data.text ?? ""),
  name: String(data.name ?? ""),
  photoUrl: (data.photoUrl as string | null) ?? null,
  status: (data.status as Review["status"]) ?? "pending",
  featured: Boolean(data.featured),
  reply: (data.reply as string | null) ?? null,
  createdAt: normalizeDate(data.createdAt) || normalizeDate(data._createdAt),
  updatedAt: normalizeDate(data.updatedAt) || normalizeDate(data.createdAt),
});

export const getApprovedReviews = async (count = 20): Promise<Review[]> => {
  const db = getDb();
  if (!db) return [];
  try {
    const snapshot = await getDocs(
      query(collection(db, "reviews"), where("status", "==", "approved"), limit(count)),
    );
    return snapshot.docs
      .map((item) => normalizeReview(item.id, item.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
};

export const getAllReviews = async (): Promise<Review[]> => {
  const db = getDb();
  if (!db) return [];
  try {
    const snapshot = await getDocs(query(collection(db, "reviews"), limit(500)));
    return snapshot.docs
      .map((item) => normalizeReview(item.id, item.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
};

export const getTripReviews = async (tripId: string): Promise<Review[]> => {
  const reviews = await getApprovedReviews(500);
  return reviews.filter((review) => review.tripId === tripId);
};

export const getRatingBreakdown = (reviews: Review[]): RatingBreakdown => {
  const distribution: RatingBreakdown["distribution"] = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const review of reviews) {
    const key = Math.min(5, Math.max(1, Math.round(review.rating))) as 1 | 2 | 3 | 4 | 5;
    distribution[key] += 1;
  }
  const count = reviews.length;
  const average = count
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / count
    : 0;
  return { average: Math.round(average * 10) / 10, count, distribution };
};

export const createReview = async (input: ReviewInput, userId: string | null): Promise<string> => {
  const db = getDb();
  if (!db) throw new Error("Firebase is not configured.");
  const now = new Date().toISOString();
  const result = await addDoc(collection(db, "reviews"), {
    ...input,
    userId,
    photoUrl: input.photoUrl ?? null,
    status: "pending",
    featured: false,
    reply: null,
    createdAt: now,
    updatedAt: now,
    _createdAt: serverTimestamp(),
  });
  return result.id;
};

export const updateReview = async (id: string, values: Partial<Review>): Promise<void> => {
  const db = getDb();
  if (!db) throw new Error("Firebase is not configured.");
  await updateDoc(doc(db, "reviews", id), { ...values, updatedAt: new Date().toISOString() });
};
