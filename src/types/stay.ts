import type { SeoMeta } from "./trip";

export type StayCategory =
  | "Budget"
  | "Luxury"
  | "Resort & Villa"
  | "Homestay"
  | "Adventure Camp"
  | "Farm Stay";

export type Room = {
  id: string;
  type: string;
  pricePerNight: number;
  capacity: number;
  amenities: string[];
  images: string[];
  available: boolean;
};

export type Stay = {
  id: string;
  name: string;
  slug: string;
  category: StayCategory;
  location: string;
  summary: string;
  description: string;
  amenities: string[];
  images: string[];
  rooms: Room[];
  status: "draft" | "published";
  seo: SeoMeta;
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
  updatedAt: string;
};
