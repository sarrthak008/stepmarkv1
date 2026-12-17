import { addDoc, collection, deleteDoc, doc, getDocs, limit, query, serverTimestamp } from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";

export type MediaItem = {
  id: string;
  url: string;
  name: string;
  folder: string;
  createdAt: string;
};

export const getMediaItems = async (max = 200): Promise<MediaItem[]> => {
  const db = getDb();
  if (!db) return [];
  try {
    const snap = await getDocs(query(collection(db, "media"), limit(max)));
    return snap.docs
      .map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          url: String(data.url ?? ""),
          name: String(data.name ?? ""),
          folder: String(data.folder ?? "uploads"),
          createdAt: String(data.createdAt ?? ""),
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
};

export const saveMediaItem = async (item: Omit<MediaItem, "id">): Promise<string> => {
  const db = getDb();
  if (!db) throw new Error("Firebase is not configured.");
  const ref = await addDoc(collection(db, "media"), { ...item, _createdAt: serverTimestamp() });
  return ref.id;
};

export const deleteMediaItem = async (id: string): Promise<void> => {
  const db = getDb();
  if (!db) throw new Error("Firebase is not configured.");
  await deleteDoc(doc(db, "media", id));
};
