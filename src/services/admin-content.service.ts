import { addDoc, collection, deleteDoc, doc, getDocs, limit, query, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";
import type { Trip } from "@/types/trip";
import type { Stay } from "@/types/stay";
import type { Rental } from "@/types/rental";
import { normalizeTrip } from "./trips.service";
import { normalizeStay } from "./stays.service";
import { normalizeRental } from "./rentals.service";

const nowIso = () => new Date().toISOString();

export const listAllTrips = async (): Promise<Trip[]> => {
  const db = getDb();
  if (!db) return [];
  const snap = await getDocs(query(collection(db, "trips"), limit(500)));
  return snap.docs
    .map((d) => normalizeTrip(d.id, d.data() as Record<string, unknown>))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

export const saveTrip = async (data: Partial<Trip> & { id?: string }) => {
  const db = getDb();
  if (!db) throw new Error("Firebase is not configured.");
  const payload = { ...data, updatedAt: nowIso(), ...(data.id ? {} : { createdAt: nowIso(), _createdAt: serverTimestamp() }) };
  if (data.id) {
    const { id, ...rest } = payload as Record<string, unknown> & { id: string };
    await setDoc(doc(db, "trips", id), rest, { merge: true });
    return id;
  }
  const ref = await addDoc(collection(db, "trips"), payload);
  return ref.id;
};

export const deleteTrip = async (id: string) => {
  const db = getDb();
  if (!db) throw new Error("Firebase is not configured.");
  await deleteDoc(doc(db, "trips", id));
};

export const listAllStays = async (): Promise<Stay[]> => {
  const db = getDb();
  if (!db) return [];
  const snap = await getDocs(query(collection(db, "stays"), limit(500)));
  return snap.docs
    .map((d) => normalizeStay(d.id, d.data() as Record<string, unknown>))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

export const saveStay = async (data: Partial<Stay> & { id?: string }) => {
  const db = getDb();
  if (!db) throw new Error("Firebase is not configured.");
  const payload = { ...data, updatedAt: nowIso(), ...(data.id ? {} : { createdAt: nowIso(), _createdAt: serverTimestamp() }) };
  if (data.id) {
    const { id, ...rest } = payload as Record<string, unknown> & { id: string };
    await setDoc(doc(db, "stays", id), rest, { merge: true });
    return id;
  }
  const ref = await addDoc(collection(db, "stays"), payload);
  return ref.id;
};

export const deleteStay = async (id: string) => {
  const db = getDb();
  if (!db) throw new Error("Firebase is not configured.");
  await deleteDoc(doc(db, "stays", id));
};

export const listAllRentals = async (): Promise<Rental[]> => {
  const db = getDb();
  if (!db) return [];
  const snap = await getDocs(query(collection(db, "rentals"), limit(500)));
  return snap.docs
    .map((d) => normalizeRental(d.id, d.data() as Record<string, unknown>))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

export const saveRental = async (data: Partial<Rental> & { id?: string }) => {
  const db = getDb();
  if (!db) throw new Error("Firebase is not configured.");
  const payload = { ...data, updatedAt: nowIso(), ...(data.id ? {} : { createdAt: nowIso(), _createdAt: serverTimestamp() }) };
  if (data.id) {
    const { id, ...rest } = payload as Record<string, unknown> & { id: string };
    await setDoc(doc(db, "rentals", id), rest, { merge: true });
    return id;
  }
  const ref = await addDoc(collection(db, "rentals"), payload);
  return ref.id;
};

export const deleteRental = async (id: string) => {
  const db = getDb();
  if (!db) throw new Error("Firebase is not configured.");
  await deleteDoc(doc(db, "rentals", id));
};

export const deleteReview = async (id: string) => {
  const db = getDb();
  if (!db) throw new Error("Firebase is not configured.");
  await deleteDoc(doc(db, "reviews", id));
};

export const setReviewStatus = async (id: string, status: "pending" | "approved" | "rejected") => {
  const db = getDb();
  if (!db) throw new Error("Firebase is not configured.");
  await updateDoc(doc(db, "reviews", id), { status, updatedAt: nowIso() });
};
