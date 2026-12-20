import { doc, getDoc, setDoc } from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";
import { defaultAppSettings, type AppSettings } from "@/config/settings.config";

const merge = (stored: Partial<AppSettings>): AppSettings => ({
  ...defaultAppSettings,
  ...stored,
  appearance: { ...defaultAppSettings.appearance, ...stored.appearance },
  branding: { ...defaultAppSettings.branding, ...stored.branding },
  tripTypes: { ...defaultAppSettings.tripTypes, ...stored.tripTypes },
  notifications: {
    ...defaultAppSettings.notifications,
    ...stored.notifications,
    quietHours: { ...defaultAppSettings.notifications.quietHours, ...stored.notifications?.quietHours },
    events: { ...defaultAppSettings.notifications.events, ...stored.notifications?.events },
  },
  contact: { ...defaultAppSettings.contact, ...stored.contact },
  search: { ...defaultAppSettings.search, ...stored.search },
  bookingRules: { ...defaultAppSettings.bookingRules, ...stored.bookingRules },
  reviews: { ...defaultAppSettings.reviews, ...stored.reviews },
  seo: { ...defaultAppSettings.seo, ...stored.seo },
  homepage: {
    ...defaultAppSettings.homepage,
    ...stored.homepage,
    sections: { ...defaultAppSettings.homepage.sections, ...stored.homepage?.sections },
  },
  team: { ...defaultAppSettings.team, ...stored.team },
  data: { ...defaultAppSettings.data, ...stored.data },
});

export const getAppSettingsClient = async (): Promise<AppSettings> => {
  const db = getDb();
  if (!db) return defaultAppSettings;
  const snap = await getDoc(doc(db, "settings", "app"));
  if (!snap.exists()) return defaultAppSettings;
  return merge(snap.data() as Partial<AppSettings>);
};

export const saveAppSettingsClient = async (settings: AppSettings): Promise<void> => {
  const db = getDb();
  if (!db) throw new Error("Firebase is not configured.");
  await setDoc(doc(db, "settings", "app"), settings, { merge: true });
};
