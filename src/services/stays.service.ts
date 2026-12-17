import { collection, getDocs, limit, query, where } from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";
import type { Stay } from "@/types/stay";

const normalizeDate = (value: unknown): string => {
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  if (value && typeof (value as { toDate?: () => Date }).toDate === "function") {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return "";
};

const emptyStay = (id: string): Stay => ({
  id,
  name: "",
  slug: "",
  category: "Budget",
  location: "",
  summary: "",
  description: "",
  amenities: [],
  images: [],
  rooms: [],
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

export const normalizeStay = (id: string, data: Record<string, unknown>): Stay => ({
  ...emptyStay(id),
  ...toPlainData(data),
  id,
  images: Array.isArray(data.images) ? (data.images as string[]) : [],
  amenities: Array.isArray(data.amenities) ? (data.amenities as string[]) : [],
  rooms: Array.isArray(data.rooms) ? (data.rooms as Stay["rooms"]) : [],
  seo: (data.seo as Stay["seo"]) ?? emptyStay(id).seo,
  createdAt: normalizeDate(data.createdAt) || normalizeDate(data._createdAt),
  updatedAt: normalizeDate(data.updatedAt) || normalizeDate(data.createdAt),
});

export const getStays = async (options: { category?: string; search?: string } = {}): Promise<Stay[]> => {
  const db = getDb();
  if (!db) return [];
  try {
    const snapshot = await getDocs(query(collection(db, "stays"), where("status", "==", "published"), limit(300)));
    let stays = snapshot.docs
      .map((item) => normalizeStay(item.id, item.data() as Record<string, unknown>))
      .filter((stay) => stay.status === "published")
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (options.category) stays = stays.filter((stay) => stay.category === options.category);
    if (options.search) {
      const words = options.search.toLowerCase().split(/\s+/).filter(Boolean);
      stays = stays.filter((stay) => {
        const haystack = `${stay.name} ${stay.location} ${stay.summary}`.toLowerCase();
        return words.every((word) => haystack.includes(word));
      });
    }
    return stays;
  } catch {
    return [];
  }
};

export const getStayBySlug = async (slug: string): Promise<Stay | null> => {
  const db = getDb();
  if (!db) return null;
  try {
    const snapshot = await getDocs(query(collection(db, "stays"), where("status", "==", "published"), limit(300)));
    const item = snapshot.docs.find((doc) => doc.data().slug === slug);
    if (!item) return null;
    const stay = normalizeStay(item.id, item.data() as Record<string, unknown>);
    return stay.status === "published" ? stay : null;
  } catch {
    return null;
  }
};
