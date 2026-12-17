import { collection, getDocs, limit, query, where } from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";
import type { Rental } from "@/types/rental";

const normalizeDate = (value: unknown): string => {
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  if (value && typeof (value as { toDate?: () => Date }).toDate === "function") {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return "";
};

const emptyRental = (id: string): Rental => ({
  id,
  name: "",
  slug: "",
  category: "Self-drive car",
  model: "",
  seats: 4,
  pricePerDay: 0,
  pricePerKm: 0,
  driverIncluded: false,
  location: "",
  description: "",
  images: [],
  available: true,
  status: "draft",
  seo: { title: "", description: "", focusKeyword: "", ogImage: "" },
  ratingAvg: 0,
  ratingCount: 0,
  createdAt: "",
  updatedAt: "",
});

const toPlainData = (data: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(data).filter(
      ([key, value]) =>
        !["_createdAt", "_updatedAt"].includes(key) &&
        !(value && typeof (value as { toDate?: unknown }).toDate === "function"),
    ),
  );

export const normalizeRental = (id: string, data: Record<string, unknown>): Rental => ({
  ...emptyRental(id),
  ...toPlainData(data),
  id,
  images: Array.isArray(data.images) ? (data.images as string[]) : [],
  seo: (data.seo as Rental["seo"]) ?? emptyRental(id).seo,
  createdAt: normalizeDate(data.createdAt) || normalizeDate(data._createdAt),
  updatedAt: normalizeDate(data.updatedAt) || normalizeDate(data.createdAt),
});

export const getRentals = async (
  options: { category?: string; search?: string } = {},
): Promise<Rental[]> => {
  const db = getDb();
  if (!db) return [];
  try {
    const snapshot = await getDocs(query(collection(db, "rentals"), where("status", "==", "published"), limit(300)));
    let rentals = snapshot.docs
      .map((item) => normalizeRental(item.id, item.data() as Record<string, unknown>))
      .filter((rental) => rental.status === "published")
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (options.category) rentals = rentals.filter((rental) => rental.category === options.category);
    if (options.search) {
      const words = options.search.toLowerCase().split(/\s+/).filter(Boolean);
      rentals = rentals.filter((rental) => {
        const haystack = `${rental.name} ${rental.model} ${rental.location}`.toLowerCase();
        return words.every((word) => haystack.includes(word));
      });
    }
    return rentals;
  } catch {
    return [];
  }
};

export const getRentalBySlug = async (slug: string): Promise<Rental | null> => {
  const db = getDb();
  if (!db) return null;
  try {
    const snapshot = await getDocs(query(collection(db, "rentals"), where("status", "==", "published"), limit(300)));
    const item = snapshot.docs.find((doc) => doc.data().slug === slug);
    if (!item) return null;
    const rental = normalizeRental(item.id, item.data() as Record<string, unknown>);
    return rental.status === "published" ? rental : null;
  } catch {
    return null;
  }
};
