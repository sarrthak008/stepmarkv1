export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";
export type AccentName = "blue" | "green" | "orange" | "indigo" | "teal" | "pink";

export type AccentPalette = {
  light: { accent: string; hover: string; pressed: string; soft: string };
  dark: { accent: string; hover: string; pressed: string; soft: string };
};

export const theme = {
  defaultTheme: "system" as ThemePreference,
  storageKey: "stepmark-theme",
  accentKey: "stepmark-accent",
  radius: {
    xs: 4,
    sm: 5,
    md: 6,
    lg: 7,
    xl: 7,
    full: 7,
  },
  fontScale: {
    small: 0.94,
    medium: 1,
    large: 1.06,
  },
  metaThemeColor: {
    light: "#FFFFFF",
    dark: "#0B0B0B",
  },
  // Hero-only sky palette (the only allowed gradient surface).
  sky: {
    light: {
      top: "#6FB7F2",
      mid: "#A9D4F5",
      bottom: "#E8F2FB",
      cloudStroke: "rgba(255,255,255,0.85)",
      cloudFill: "rgba(255,255,255,0.85)",
      flightLine: "rgba(255,255,255,0.75)",
    },
    dark: {
      top: "#0B1B3A",
      mid: "#12264A",
      bottom: "#1A2F5A",
      cloudStroke: "rgba(255,255,255,0.25)",
      cloudFill: "rgba(255,255,255,0.08)",
      flightLine: "rgba(255,255,255,0.30)",
    },
  },
} as const;

// StepMark uses a monochrome (black & white) palette.
// Accent names are kept for backwards compatibility with saved preferences,
// but every option resolves to the same neutral ink/soft surface.
const neutral = {
  light: {
    accent: "#111111",
    hover: "#2A2A2A",
    pressed: "#000000",
    soft: "rgba(0,0,0,0.06)",
  },
  dark: {
    accent: "#F5F5F5",
    hover: "#FFFFFF",
    pressed: "#D9D9D9",
    soft: "rgba(255,255,255,0.10)",
  },
} satisfies AccentPalette;

export const accents: Record<AccentName, AccentPalette> = {
  blue: neutral,
  green: neutral,
  orange: neutral,
  indigo: neutral,
  teal: neutral,
  pink: neutral,
};

export const accentNames = Object.keys(accents) as AccentName[];
