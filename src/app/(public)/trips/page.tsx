import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import { getTrips } from "@/services/trips.service";
import { getNavTripTypes } from "@/config/trip-types.config";
import { TripGrid } from "@/components/trips/trip-grid";
import { Reveal } from "@/components/motion/reveal";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";

export const dynamic = "force-dynamic";
export const metadata: Metadata = buildMetadata({
  title: "Trips",
  description: "Browse treks, bike rides, safaris, tours and more. Find your next StepMark adventure.",
  path: "/trips",
});

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function TripsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const search = typeof sp.search === "string" ? sp.search : undefined;
  const type = typeof sp.type === "string" ? sp.type : undefined;
  const dateFrom = typeof sp.dateFrom === "string" ? sp.dateFrom : undefined;
  const trips = await getTrips({ search, typeSlug: type, dateFrom, sort: "newest" });
  const types = getNavTripTypes();

  return (
    <div className="section-padding">
      <div className="container-page">
        <Reveal>
          <p className="text-caption font-semibold uppercase tracking-[0.14em] text-label">Explore</p>
          <h1 className="mt-3 text-title-1">All trips</h1>
          <p className="mt-3 max-w-2xl text-callout text-label-secondary">
            {search
              ? `Showing results for “${search}”.`
              : "Treks, rides, safaris, tours and getaways — planned with care."}
          </p>
        </Reveal>

        <div className="mt-8 flex flex-wrap gap-2">
          <Link href="/trips" className={`chip ${!type ? "bg-bg-tertiary text-label" : ""}`}>All</Link>
          {types.map((t) => (
            <Link
              key={t.id}
              href={`/trips/${t.slug}`}
              className={`chip ${type === t.slug ? "bg-bg-tertiary text-label" : ""}`}
            >
              <Icon name={t.icon} size={14} />
              {t.label}
            </Link>
          ))}
        </div>

        <div className="mt-10">
          {trips.length > 0 ? (
            <TripGrid trips={trips} priorityCount={4} />
          ) : (
            <div className="surface-card flex flex-col items-center gap-4 p-12 text-center">
              <Icon name="RiCompass3Line" size={32} className="text-label-tertiary" />
              <h2 className="text-headline">No trips found</h2>
              <p className="max-w-sm text-callout text-label-secondary">
                {search
                  ? "Try a different destination or trip type."
                  : "New departures are being added. Tell us what you’re looking for and we’ll plan it for you."}
              </p>
              <Link href="/enquiry" className="text-callout font-semibold text-label hover:underline">
                Plan a custom trip →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
