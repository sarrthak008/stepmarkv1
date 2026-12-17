"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useWishlistStore } from "@/store/wishlist.store";
import { getTrips } from "@/services/trips.service";
import type { Trip } from "@/types/trip";
import { TripGrid } from "@/components/trips/trip-grid";
import { Icon } from "@/components/ui/icon";

export default function WishlistPage() {
  const ids = useWishlistStore((s) => s.ids);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const all = await getTrips({ includeDrafts: false, sort: "newest" });
      if (!mounted) return;
      setTrips(all.filter((t) => ids.includes(t.id)));
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [ids]);

  return (
    <div className="container-page">
      <p className="text-caption font-semibold uppercase tracking-[0.14em] text-label">Account</p>
      <h1 className="mt-3 text-title-1">Wishlist</h1>
      <p className="mt-3 text-callout text-label-secondary">Trips you’ve saved for later.</p>
      <div className="mt-10">
        {loading ? (
          <p className="text-callout text-label-secondary">Loading…</p>
        ) : trips.length > 0 ? (
          <TripGrid trips={trips} />
        ) : (
          <div className="surface-card flex flex-col items-center gap-4 p-12 text-center">
            <Icon name="RiHeart3Line" size={32} className="text-label-tertiary" />
            <h2 className="text-headline">No saved trips yet</h2>
            <p className="max-w-sm text-callout text-label-secondary">Save trips you like and come back when you’re ready.</p>
            <Link href="/trips" className="text-callout font-semibold text-label hover:underline">Browse trips →</Link>
          </div>
        )}
      </div>
    </div>
  );
}
