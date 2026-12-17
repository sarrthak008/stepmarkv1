import type { SeoMeta } from "./trip";

export type RentalCategory =
  | "Self-drive car"
  | "Chauffeur car"
  | "Cab/airport transfer"
  | "SUV"
  | "Tempo Traveller"
  | "Bike"
  | "Scooter";

export type Rental = {
  id: string;
  name: string;
  slug: string;
  category: RentalCategory;
  model: string;
  seats: number;
  pricePerDay: number;
  pricePerKm: number;
  driverIncluded: boolean;
  location: string;
  description: string;
  images: string[];
  available: boolean;
  status: "draft" | "published";
  seo: SeoMeta;
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
  updatedAt: string;
};
