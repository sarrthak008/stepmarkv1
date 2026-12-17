export type NavItem = {
  label: string;
  href: string;
  icon: string;
};

export const navItems: NavItem[] = [
  { label: "Home", href: "/", icon: "RiHome5Line" },
  { label: "Trips", href: "/trips", icon: "RiCompass3Line" },
  { label: "Stays", href: "/stays", icon: "RiHotelBedLine" },
  { label: "Cars & Cabs", href: "/rentals", icon: "RiCarLine" },
  { label: "Reviews", href: "/review", icon: "RiStarLine" },
  { label: "About", href: "/about", icon: "RiInformationLine" },
  { label: "Contact", href: "/contact", icon: "RiMailLine" },
];

export const accountMenu: NavItem[] = [
  { label: "My bookings", href: "/my-bookings", icon: "RiCalendarCheckLine" },
  { label: "Wishlist", href: "/wishlist", icon: "RiHeart3Line" },
  { label: "Profile", href: "/profile", icon: "RiUser3Line" },
  { label: "Sign out", href: "/login", icon: "RiLogoutBoxLine" },
];

export const primaryCta = {
  label: "Plan a trip",
  href: "/enquiry",
};

export const legalHrefBase = "/";
