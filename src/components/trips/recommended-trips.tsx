"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import type { Trip } from "@/types/trip";
import { TripGrid } from "./trip-grid";
import { Icon } from "@/components/ui/icon";
import { TripGridSkeleton } from "@/components/ui/skeleton";

const fetchRecommended = async (
  params: Record<string, string | number | undefined>,
): Promise<Trip[]> => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => value && search.set(key, String(value)));
  const response = await fetch(`/api/recommended?${search.toString()}`);
  if (!response.ok) return [];
  return ((await response.json()) as { trips: Trip[] }).trips;
};

export const RecommendedTrips = (params: {
  excludeId?: string;
  typeId?: string;
  subTypeId?: string;
  search?: string;
  count?: number;
}) => {
  const { data, isLoading } = useQuery({
    queryKey: ["recommended", params],
    queryFn: () => fetchRecommended(params),
    staleTime: 5 * 60 * 1000,
  });

  if (!isLoading && (!data || data.length === 0)) return null;

  return (
    <section className="section-padding" aria-labelledby="recommended-title">
      <div className="container-page">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <h2 id="recommended-title" className="text-title-2">
              You may also like
            </h2>
            <p className="mt-2 text-callout text-label-secondary">
              More trips chosen for your interests.
            </p>
          </div>
          <Link href="/trips" className="flex items-center gap-1 text-callout font-semibold text-label">
            All trips
            <Icon name="RiArrowRightLine" size={18} />
          </Link>
        </div>
        {isLoading ? <TripGridSkeleton count={4} /> : <TripGrid trips={data ?? []} />}
      </div>
    </section>
  );
};
