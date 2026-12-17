import { addDoc, collection, getDocs, limit, orderBy, query, updateDoc, doc } from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";
import type { EnquiryInput } from "@/lib/validators/schemas";

export type Enquiry = EnquiryInput & {
  id: string;
  status: "new" | "contacted" | "converted" | "closed";
  assignedTo: string | null;
  notes: string[];
  reference: string;
  createdAt: string;
};

export const createEnquiry = async (input: EnquiryInput): Promise<{ id: string; reference: string }> => {
  const db = getDb();
  if (!db) throw new Error("Firebase is not configured.");
  const now = new Date().toISOString();
  const reference = `SM${Date.now().toString(36).toUpperCase()}`;
  const result = await addDoc(collection(db, "enquiries"), {
    ...input,
    status: "new",
    assignedTo: null,
    notes: [],
    reference,
    createdAt: now,
  });
  return { id: result.id, reference };
};

export const getEnquiries = async (): Promise<Enquiry[]> => {
  const db = getDb();
  if (!db) return [];
  try {
    const snapshot = await getDocs(query(collection(db, "enquiries"), orderBy("createdAt", "desc"), limit(500)));
    return snapshot.docs.map((item) => ({
      ...(item.data() as Omit<Enquiry, "id">),
      id: item.id,
    }));
  } catch {
    return [];
  }
};

export const updateEnquiry = async (id: string, values: Partial<Enquiry>): Promise<void> => {
  const db = getDb();
  if (!db) throw new Error("Firebase is not configured.");
  await updateDoc(doc(db, "enquiries", id), values);
};
