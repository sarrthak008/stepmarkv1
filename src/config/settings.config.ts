import { contact } from "./contact.config";
import { notificationEvents } from "./notifications.config";
import { brand } from "./brand.config";
import { seo } from "./seo.config";
import { accentNames, theme, type AccentName, type ThemePreference } from "./theme.config";
import { getTripTypes } from "./trip-types.config";

export type SettingRowKind =
  | "segmented"
  | "toggle"
  | "text"
  | "textarea"
  | "number"
  | "select"
  | "color"
  | "action"
  | "info"
  | "link";

export type SettingRow = {
  id: string;
  title: string;
  description?: string;
  icon: string;
  kind: SettingRowKind;
  key?: string;
  options?: { label: string; value: string }[];
  action?: string;
  href?: string;
};

export type SettingGroup = {
  id: string;
  title: string;
  description: string;
  icon: string;
  rows: SettingRow[];
};

export type AppSettings = {
  appearance: {
    theme: ThemePreference;
    accent: AccentName;
    density: "comfortable" | "compact";
    reduceMotion: boolean;
    fontSize: "small" | "medium" | "large";
  };
  branding: {
    siteName: string;
    tagline: string;
  };
  tripTypes: {
    nav: Record<string, boolean>;
    footer: Record<string, boolean>;
    order: string[];
  };
  notifications: {
    master: boolean;
    sound: boolean;
    quietHours: { enabled: boolean; start: string; end: string };
    emailCopy: boolean;
    events: Record<string, boolean>;
  };
  contact: {
    phone: string;
    whatsappNumber: string;
    whatsappDefaultMessage: string;
    email: string;
    address: string;
    hours: string;
  };
  search: {
    debounceMs: number;
    maxResults: number;
    closeOnSelect: boolean;
    showTripTypes: boolean;
  };
  bookingRules: {
    maxSeatsPerBooking: number;
    holdTimeMinutes: number;
    autoConfirm: boolean;
    aadhaarRequired: boolean;
    retentionDays: number;
    cancellationWindowHours: number;
  };
  reviews: {
    autoApprove: boolean;
    requireBooking: boolean;
    showOnHome: boolean;
  };
  seo: {
    defaultTitle: string;
    defaultDescription: string;
    googleAnalyticsId: string;
    searchConsoleId: string;
    robotsIndex: boolean;
  };
  homepage: {
    sections: Record<string, boolean>;
    heroTipCount: number;
  };
  team: {
    twoFactorRequired: boolean;
    sessionTimeoutHours: number;
  };
  data: {
    exportEnabled: boolean;
    backupNote: string;
  };
};

export const homeSectionIds = [
  "hero",
  "tripTypes",
  "trending",
  "offers",
  "calendar",
  "destinations",
  "why",
  "reviews",
  "services",
  "cta",
] as const;

export const defaultAppSettings: AppSettings = {
  appearance: {
    theme: theme.defaultTheme,
    accent: "blue",
    density: "comfortable",
    reduceMotion: false,
    fontSize: "medium",
  },
  branding: {
    siteName: brand.name,
    tagline: brand.tagline,
  },
  tripTypes: {
    nav: Object.fromEntries(getTripTypes().map((t) => [t.id, t.showInNav])),
    footer: Object.fromEntries(getTripTypes().map((t) => [t.id, t.showInFooter])),
    order: getTripTypes().map((t) => t.id),
  },
  notifications: {
    master: true,
    sound: true,
    quietHours: { enabled: false, start: "22:00", end: "08:00" },
    emailCopy: false,
    events: Object.fromEntries(notificationEvents.map((e) => [e.id, e.defaultEnabled])),
  },
  contact: {
    phone: contact.phone,
    whatsappNumber: contact.whatsappNumber,
    whatsappDefaultMessage: contact.whatsappDefaultMessage,
    email: contact.email,
    address: contact.address,
    hours: contact.workingHours,
  },
  search: {
    debounceMs: 300,
    maxResults: 6,
    closeOnSelect: true,
    showTripTypes: true,
  },
  bookingRules: {
    maxSeatsPerBooking: 10,
    holdTimeMinutes: 15,
    autoConfirm: false,
    aadhaarRequired: true,
    retentionDays: 90,
    cancellationWindowHours: 48,
  },
  reviews: {
    autoApprove: false,
    requireBooking: true,
    showOnHome: true,
  },
  seo: {
    defaultTitle: seo.defaultTitle,
    defaultDescription: seo.defaultDescription,
    googleAnalyticsId: "",
    searchConsoleId: "",
    robotsIndex: true,
  },
  homepage: {
    sections: Object.fromEntries(homeSectionIds.map((id) => [id, true])),
    heroTipCount: 8,
  },
  team: {
    twoFactorRequired: false,
    sessionTimeoutHours: 24,
  },
  data: {
    exportEnabled: true,
    backupNote: "Backups are retained for 30 days. Export before deleting any collection.",
  },
};

export const settingsGroups: SettingGroup[] = [
  {
    id: "appearance",
    title: "Appearance",
    description: "Theme, accent, density and motion.",
    icon: "RiPaintBrushLine",
    rows: [
      {
        id: "theme",
        title: "Theme",
        description: "Choose light, dark or follow your system.",
        icon: "RiMoonLine",
        kind: "segmented",
        key: "appearance.theme",
        options: [
          { label: "Light", value: "light" },
          { label: "Dark", value: "dark" },
          { label: "System", value: "system" },
        ],
      },
      {
        id: "accent",
        title: "Accent color",
        icon: "RiPaletteLine",
        kind: "select",
        key: "appearance.accent",
        options: accentNames.map((name) => ({ label: name, value: name })),
      },
      {
        id: "density",
        title: "Density",
        icon: "RiLayoutRowLine",
        kind: "segmented",
        key: "appearance.density",
        options: [
          { label: "Comfortable", value: "comfortable" },
          { label: "Compact", value: "compact" },
        ],
      },
      {
        id: "fontSize",
        title: "Font size",
        icon: "RiText",
        kind: "segmented",
        key: "appearance.fontSize",
        options: [
          { label: "Small", value: "small" },
          { label: "Medium", value: "medium" },
          { label: "Large", value: "large" },
        ],
      },
      {
        id: "reduceMotion",
        title: "Reduce motion",
        description: "Disable parallax and movement effects.",
        icon: "RiMagicLine",
        kind: "toggle",
        key: "appearance.reduceMotion",
      },
    ],
  },
  {
    id: "branding",
    title: "Branding",
    description: "Logo preview and brand copy.",
    icon: "RiSparklingLine",
    rows: [
      {
        id: "logo",
        title: "Logo",
        description: "Loaded from brand.config.ts — changing the path updates it everywhere.",
        icon: "RiImageLine",
        kind: "info",
      },
      { id: "siteName", title: "Site name", icon: "RiText", kind: "text", key: "branding.siteName" },
      { id: "tagline", title: "Tagline", icon: "RiQuoteText", kind: "text", key: "branding.tagline" },
    ],
  },
  {
    id: "tripTypes",
    title: "Trip types & sub types",
    description: "Visibility and ordering from the config file.",
    icon: "RiCompass3Line",
    rows: [
      {
        id: "types",
        title: "Types",
        description: "Reorder and show or hide types in nav and footer.",
        icon: "RiListOrdered",
        kind: "info",
        href: "/admin/settings/trip-types",
      },
    ],
  },
  {
    id: "notifications",
    title: "Notifications",
    description: "Push, sound, quiet hours and event rules.",
    icon: "RiBellLine",
    rows: [
      {
        id: "master",
        title: "Push notifications",
        icon: "RiNotification3Line",
        kind: "toggle",
        key: "notifications.master",
      },
      ...notificationEvents.map((event) => ({
        id: event.id,
        title: event.label,
        icon: event.icon,
        kind: "toggle" as const,
        key: `notifications.events.${event.id}`,
      })),
      { id: "sound", title: "Sound", icon: "RiVolumeUpLine", kind: "toggle", key: "notifications.sound" },
      {
        id: "emailCopy",
        title: "Email copy",
        description: "Send an email with each push.",
        icon: "RiMailLine",
        kind: "toggle",
        key: "notifications.emailCopy",
      },
      {
        id: "testPush",
        title: "Send test push",
        icon: "RiSendPlaneLine",
        kind: "action",
        action: "testPush",
      },
    ],
  },
  {
    id: "contact",
    title: "Contact",
    description: "Phone, WhatsApp, email and hours.",
    icon: "RiContactsLine",
    rows: [
      { id: "phone", title: "Phone", icon: "RiPhoneLine", kind: "text", key: "contact.phone" },
      {
        id: "whatsappNumber",
        title: "WhatsApp number",
        description: "Digits only, with country code.",
        icon: "RiWhatsappLine",
        kind: "text",
        key: "contact.whatsappNumber",
      },
      {
        id: "whatsappDefaultMessage",
        title: "Default WhatsApp message",
        icon: "RiChat3Line",
        kind: "textarea",
        key: "contact.whatsappDefaultMessage",
      },
      { id: "email", title: "Email", icon: "RiMailLine", kind: "text", key: "contact.email" },
      { id: "address", title: "Address", icon: "RiMapPin2Line", kind: "text", key: "contact.address" },
      { id: "hours", title: "Working hours", icon: "RiTimeLine", kind: "text", key: "contact.hours" },
    ],
  },
  {
    id: "search",
    title: "Search",
    description: "Debounce, result limits and keyboard behaviour.",
    icon: "RiSearchLine",
    rows: [
      {
        id: "debounceMs",
        title: "Typing delay (ms)",
        description: "Wait after the last keystroke before searching. 100–2000 ms.",
        icon: "RiTimerLine",
        kind: "number",
        key: "search.debounceMs",
      },
      {
        id: "maxResults",
        title: "Results per section",
        icon: "RiListCheck",
        kind: "number",
        key: "search.maxResults",
      },
      {
        id: "closeOnSelect",
        title: "Close after opening a result",
        icon: "RiCloseLine",
        kind: "toggle",
        key: "search.closeOnSelect",
      },
      {
        id: "showTripTypes",
        title: "Show matching trip types",
        icon: "RiCompass3Line",
        kind: "toggle",
        key: "search.showTripTypes",
      },
    ],
  },
  {
    id: "bookingRules",
    title: "Booking rules",
    description: "Seats, holds, ID documents and cancellation.",
    icon: "RiCalendarCheckLine",
    rows: [
      {
        id: "maxSeatsPerBooking",
        title: "Max seats per booking",
        icon: "RiGroupLine",
        kind: "number",
        key: "bookingRules.maxSeatsPerBooking",
      },
      {
        id: "holdTimeMinutes",
        title: "Seat hold time (minutes)",
        icon: "RiTimerLine",
        kind: "number",
        key: "bookingRules.holdTimeMinutes",
      },
      {
        id: "autoConfirm",
        title: "Auto-confirm bookings",
        icon: "RiCheckboxCircleLine",
        kind: "toggle",
        key: "bookingRules.autoConfirm",
      },
      {
        id: "aadhaarRequired",
        title: "Require ID for Indian guests",
        icon: "RiShieldCheckLine",
        kind: "toggle",
        key: "bookingRules.aadhaarRequired",
      },
      {
        id: "retentionDays",
        title: "ID data retention (days)",
        description: "Encrypted ID data is deleted this many days after trip end.",
        icon: "RiDeleteBinLine",
        kind: "number",
        key: "bookingRules.retentionDays",
      },
      {
        id: "cancellationWindowHours",
        title: "Free cancellation window (hours)",
        icon: "RiTimeLine",
        kind: "number",
        key: "bookingRules.cancellationWindowHours",
      },
    ],
  },
  {
    id: "reviews",
    title: "Reviews",
    description: "Approval and display rules.",
    icon: "RiStarLine",
    rows: [
      {
        id: "autoApprove",
        title: "Auto-approve reviews",
        icon: "RiCheckboxCircleLine",
        kind: "toggle",
        key: "reviews.autoApprove",
      },
      {
        id: "requireBooking",
        title: "Require a booking reference",
        icon: "RiTicketLine",
        kind: "toggle",
        key: "reviews.requireBooking",
      },
      {
        id: "showOnHome",
        title: "Show on home page",
        icon: "RiHome5Line",
        kind: "toggle",
        key: "reviews.showOnHome",
      },
    ],
  },
  {
    id: "seo",
    title: "SEO",
    description: "Metadata, analytics and robots.",
    icon: "RiSearchLine",
    rows: [
      { id: "defaultTitle", title: "Default title", icon: "RiText", kind: "text", key: "seo.defaultTitle" },
      {
        id: "defaultDescription",
        title: "Default description",
        icon: "RiFileTextLine",
        kind: "textarea",
        key: "seo.defaultDescription",
      },
      {
        id: "googleAnalyticsId",
        title: "Google Analytics ID",
        icon: "RiBarChartLine",
        kind: "text",
        key: "seo.googleAnalyticsId",
      },
      {
        id: "searchConsoleId",
        title: "Search Console verification",
        icon: "RiShieldCheckLine",
        kind: "text",
        key: "seo.searchConsoleId",
      },
      {
        id: "robotsIndex",
        title: "Allow search indexing",
        icon: "RiRobotLine",
        kind: "toggle",
        key: "seo.robotsIndex",
      },
    ],
  },
  {
    id: "homepage",
    title: "Homepage",
    description: "Section visibility and hero strip size.",
    icon: "RiLayoutGridLine",
    rows: [
      ...homeSectionIds.map((id) => ({
        id,
        title: id.charAt(0).toUpperCase() + id.slice(1),
        icon: "RiCheckboxLine",
        kind: "toggle" as const,
        key: `homepage.sections.${id}`,
      })),
      {
        id: "heroTipCount",
        title: "Trips in hero strip",
        icon: "RiFilmLine",
        kind: "number",
        key: "homepage.heroTipCount",
      },
    ],
  },
  {
    id: "team",
    title: "Team & security",
    description: "Admins, roles, sessions and audit log.",
    icon: "RiShieldUserLine",
    rows: [
      {
        id: "admins",
        title: "Admin users",
        icon: "RiTeamLine",
        kind: "link",
        href: "/admin/settings/team",
      },
      {
        id: "twoFactorRequired",
        title: "Require two-step verification",
        icon: "RiLockLine",
        kind: "toggle",
        key: "team.twoFactorRequired",
      },
      {
        id: "sessionTimeoutHours",
        title: "Session timeout (hours)",
        icon: "RiTimerLine",
        kind: "number",
        key: "team.sessionTimeoutHours",
      },
      {
        id: "auditLog",
        title: "Audit log",
        icon: "RiHistoryLine",
        kind: "link",
        href: "/admin/settings/audit",
      },
      {
        id: "signOutAll",
        title: "Sign out all sessions",
        icon: "RiLogoutBoxLine",
        kind: "action",
        action: "signOutAll",
      },
    ],
  },
  {
    id: "data",
    title: "Data",
    description: "Export and backup.",
    icon: "RiDatabaseLine",
    rows: [
      {
        id: "exportEnabled",
        title: "Enable CSV export",
        icon: "RiDownloadLine",
        kind: "toggle",
        key: "data.exportEnabled",
      },
      {
        id: "backupNote",
        title: "Backup note",
        icon: "RiInformationLine",
        kind: "textarea",
        key: "data.backupNote",
      },
      { id: "export", title: "Export all data", icon: "RiFileDownloadLine", kind: "link", href: "/admin/settings/export" },
    ],
  },
];

export const getSettingValue = (settings: AppSettings, key: string): unknown =>
  key.split(".").reduce<unknown>((value, part) => {
    if (typeof value !== "object" || value === null) return undefined;
    return (value as Record<string, unknown>)[part];
  }, settings);

export const setSettingValue = (settings: AppSettings, key: string, value: unknown): AppSettings => {
  const next = structuredClone(settings) as Record<string, unknown>;
  const parts = key.split(".");
  let cursor = next;
  for (const part of parts.slice(0, -1)) {
    const child = cursor[part];
    if (typeof child !== "object" || child === null) return settings;
    cursor = child as Record<string, unknown>;
  }
  const last = parts.at(-1);
  if (!last) return settings;
  cursor[last] = value;
  return next as AppSettings;
};
