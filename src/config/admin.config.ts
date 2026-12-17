// The email allowed to use /admin. Set NEXT_PUBLIC_ADMIN_EMAIL in .env.local.
export const adminEmail = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "").trim().toLowerCase();

export const isAdminEmail = (email?: string | null): boolean =>
  Boolean(adminEmail) && Boolean(email) && email!.trim().toLowerCase() === adminEmail;

export const adminNav = [
  { label: "Dashboard", href: "/admin/dashboard", icon: "RiHome5Line" },
  { label: "Trips", href: "/admin/trips", icon: "RiLandscapeLine" },
  { label: "Stays", href: "/admin/stays", icon: "RiHotelBedLine" },
  { label: "Cars & cabs", href: "/admin/rentals", icon: "RiCarLine" },
  { label: "Enquiries", href: "/admin/enquiries", icon: "RiMailLine" },
  { label: "Reviews", href: "/admin/reviews", icon: "RiStarLine" },
  { label: "Gallery", href: "/admin/gallery", icon: "RiImageLine" },
  { label: "Settings", href: "/admin/settings", icon: "RiSettings3Line" },
] as const;
