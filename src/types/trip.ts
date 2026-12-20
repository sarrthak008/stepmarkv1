export type TripStatus = "draft" | "published" | "scheduled";

export type TripBatch = {
  id: string;
  start: string;
  end: string;
  seatsAvailable: number;
};

export type ItineraryDay = {
  id: string;
  title: string;
  duration?: string;
  distance?: string;
  html: string;
  order: number;
};

export type Faq = {
  question: string;
  answer: string;
};

export type TripOffer = {
  label: string;
  discountPercent?: number;
  validUntil?: string;
};

export type SeoMeta = {
  title: string;
  description: string;
  focusKeyword: string;
  ogImage: string;
};

export type Trip = {
  id: string;
  title: string;
  slug: string;
  typeId: string;
  subTypeId: string;
  summary: string;
  itineraryHtml: string;
  itineraryJson: string | null;
  days: ItineraryDay[];
  price: number;
  currency: string;
  seatsTotal: number;
  seatsAvailable: number;
  batches: TripBatch[];
  difficulty: string;
  minAge: number;
  pickupPoints: string[];
  location: string;
  images: string[];
  inclusions: string[];
  exclusions: string[];
  thingsToCarry: string[];
  faqs: Faq[];
  tags: string[];
  seo: SeoMeta;
  status: TripStatus;
  isTrending: boolean;
  isFeatured: boolean;
  heroPinned: boolean;
  offer: TripOffer | null;
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
};
