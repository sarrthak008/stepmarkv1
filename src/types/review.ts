export type ReviewStatus = "pending" | "approved" | "rejected";

export type Review = {
  id: string;
  userId: string | null;
  tripId: string | null;
  tripSlug: string | null;
  bookingId: string | null;
  bookingReference: string | null;
  rating: number;
  title: string;
  text: string;
  name: string;
  photoUrl: string | null;
  status: ReviewStatus;
  featured: boolean;
  reply: string | null;
  createdAt: string;
  updatedAt: string;
};

export type RatingBreakdown = {
  average: number;
  count: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
};
