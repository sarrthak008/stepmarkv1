import type { Trip } from "@/types/trip";
import { TripCard } from "./trip-card";

export const TripGrid = ({ trips, priorityCount = 0 }: { trips: Trip[]; priorityCount?: number }) => (
  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {trips.map((trip, index) => (
      <TripCard key={trip.id} trip={trip} priority={index < priorityCount} />
    ))}
  </div>
);
