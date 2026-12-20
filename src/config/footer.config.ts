import { tripTypes } from "./trip-types.config";

export type FooterLink = {
  label: string;
  href: string;
};

export type FooterColumn = {
  title: string;
  links: FooterLink[];
};

export const legalPolicies = [
  { slug: "terms", label: "Terms & conditions" },
  { slug: "privacy", label: "Privacy policy" },
  { slug: "cancellation-refund", label: "Cancellation & refund" },
  { slug: "payment", label: "Payment policy" },
  { slug: "booking", label: "Booking policy" },
  { slug: "safety", label: "Safety guidelines" },
  { slug: "insurance", label: "Insurance" },
] as const;

export type PolicySlug = (typeof legalPolicies)[number]["slug"];

export const footerColumns: FooterColumn[] = [
  {
    title: "Trips by type",
    links: tripTypes.filter((t) => t.showInFooter).map((t) => ({
      label: t.label,
      href: `/trips/${t.slug}`,
    })),
  },
  {
    title: "Services",
    links: [
      { label: "Stays", href: "/stays" },
      { label: "Cars & cabs", href: "/rentals" },
      { label: "Flights", href: "/enquiry?interested=custom" },
      { label: "Trains", href: "/enquiry?interested=custom" },
      { label: "Guides", href: "/enquiry?interested=custom" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Team", href: "/about#team" },
      { label: "Partner with us", href: "/contact" },
      { label: "Become a guide", href: "/contact" },
      { label: "Reviews", href: "/review" },
      { label: "FAQ", href: "/faq" },
      { label: "Admin", href: "/admin" },
      { label: "Developer", href: "#developer" },
    ],
  },
  {
    title: "Legal",
    links: [
      ...legalPolicies.map((p) => ({ label: p.label, href: `/${p.slug}` })),
      { label: "Contact", href: "/contact" },
    ],
  },
];

export const footerNote =
  "ID data is used only for trip safety, permits and insurance. Ask your lawyer to confirm the legal requirements for collecting ID in your jurisdiction.";
