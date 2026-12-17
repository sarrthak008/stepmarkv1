import { collection, doc, getDocs, limit, orderBy, query, updateDoc, where } from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";
import { bookingSchema, type BookingInput } from "@/lib/validators/schemas";
import type { Booking } from "@/types/booking";

export const normalizeBooking = (id: string, data: Record<string, unknown>): Booking => ({
  id,
  reference: String(data.reference ?? id.slice(0, 8).toUpperCase()),
  userId: (data.userId as string | null) ?? null,
  item: (data.item as Booking["item"]) ?? { kind: "trip", id: "", name: "" },
  batchId: data.batchId as string | undefined,
  startDate: data.startDate as string | undefined,
  seats: Number(data.seats ?? 0),
  travellers: Array.isArray(data.travellers) ? (data.travellers as Booking["travellers"]) : [],
  contact: (data.contact as Booking["contact"]) ?? { name: "", mobile: "", email: "" },
  total: Number(data.total ?? 0),
  status: (data.status as Booking["status"]) ?? "pending",
  payment: (data.payment as Booking["payment"]) ?? { status: "not_required" },
  consentAt: String(data.consentAt ?? ""),
  notes: Array.isArray(data.notes) ? (data.notes as string[]) : [],
  createdAt: String(data.createdAt ?? ""),
  updatedAt: String(data.updatedAt ?? ""),
});

export const createBookingRequest = async (
  input: BookingInput,
  idToken: string | null,
): Promise<{ id: string; reference: string }> => {
  const parsed = bookingSchema.parse(input);
  const response = await fetch("/api/booking", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
    },
    body: JSON.stringify(parsed),
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? "Could not create the booking.");
  }
  return (await response.json()) as { id: string; reference: string };
};

export const getMyBookings = async (userId: string): Promise<Booking[]> => {
  const db = getDb();
  if (!db) return [];
  try {
    const snapshot = await getDocs(query(collection(db, "bookings"), where("userId", "==", userId)));
    return snapshot.docs
      .map((item) => normalizeBooking(item.id, item.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
};

export const getBookingsByReference = async (reference: string): Promise<Booking[]> => {
  const db = getDb();
  if (!db) return [];
  try {
    const snapshot = await getDocs(
      query(collection(db, "bookings"), where("reference", "==", reference), limit(10)),
    );
    return snapshot.docs.map((item) => normalizeBooking(item.id, item.data() as Record<string, unknown>));
  } catch {
    return [];
  }
};

export const getAllBookings = async (): Promise<Booking[]> => {
  const db = getDb();
  if (!db) return [];
  try {
    const snapshot = await getDocs(query(collection(db, "bookings"), orderBy("createdAt", "desc"), limit(500)));
    return snapshot.docs.map((item) => normalizeBooking(item.id, item.data() as Record<string, unknown>));
  } catch {
    return [];
  }
};

export const updateBookingStatus = async (id: string, status: Booking["status"]): Promise<void> => {
  const db = getDb();
  if (!db) throw new Error("Firebase is not configured.");
  await updateDoc(doc(db, "bookings", id), {
    status,
    updatedAt: new Date().toISOString(),
  });
};
