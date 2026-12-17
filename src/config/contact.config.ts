import { brand } from "./brand.config";

export const contact = {
  phone: "+91 98220 12345",
  whatsappNumber: "919822012345",
  whatsappDefaultMessage:
    "Hi StepMark! I'd like help planning a trip. Please share available dates and packages.",
  email: "hello@stepmark.in",
  address: "Pune, Maharashtra, India",
  workingHours: "Mon–Sat, 9:00 AM – 7:00 PM IST",
} as const;

export const whatsappLink = (message: string = contact.whatsappDefaultMessage): string =>
  `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message)}`;

export const tripWhatsappMessage = (tripName: string, href: string): string =>
  `Hi ${brand.name}! I'm interested in ${tripName}. ${brand.domain}${href}. Please share dates, price and availability.`;
