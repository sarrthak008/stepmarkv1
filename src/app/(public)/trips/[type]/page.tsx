import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo/metadata";
import { getTrips } from "@/services/trips.service";
import { findTripType, getNavTripTypes } from "@/config/trip-types.config";
import { TripGrid } from "@/components/trips/trip-grid";
import { Reveal } from "@/components/motion/reveal";
import { Icon } from "@/components/ui/icon";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { JsonLd } from "@/components/seo/json-ld";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ type: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { type } = await params;
  const t = findTripType(type);
  if (!t) return buildMetadata({ title: "Trips", path: "/trips" });
  return buildMetadata({
    title: t.label,
    description: `Explore ${t.label.toLowerCase()} packages by StepMark. ${t.subTypes
      .slice(0, 4)
      .map((s) => s.label)
      .join(", ")} and more.`,
    path: `/trips/${t.slug}`,
  });
}

export default async function TripTypePage({ params }: Props) {
  const { type } = await params;
  const tripType = findTripType(type);
  if (!tripType) notFound();

  const trips = await getTrips({ typeSlug: tripType.slug, sort: "newest" });
  const allTypes = getNavTripTypes();

  return (
    <div className="section-padding">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Trips", href: "/trips" },
          { name: tripType.label, href: `/trips/${tripType.slug}` },
        ])}
      />
      <div className="container-page">
        <Reveal>
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-caption text-label-secondary">
            <Link href="/trips" className="hover:text-label">Trips</Link>
            <Icon name="RiArrowRightSLine" size={14} />
            <span className="text-label">{tripType.label}</span>
          </nav>
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-md bg-bg-tertiary text-label">
              <Icon name={tripType.icon} size={24} />
            </span>
            <h1 className="text-title-1">{tripType.label}</h1>
          </div>
          <p className="mt-3 max-w-2xl text-callout text-label-secondary">
            Handpicked {tripType.label.toLowerCase()} experiences across India and beyond.
          </p>
        </Reveal>

        <div className="mt-8 flex flex-wrap gap-2">
          <Link href="/trips" className="chip">All trips</Link>
          {allTypes.map((t) => (
            <Link
              key={t.id}
              href={`/trips/${t.slug}`}
              className={`chip ${t.slug === tripType.slug ? "bg-bg-tertiary text-label" : ""}`}
            >
              {t.label}
            </Link>
          ))}
        </div>

        {tripType.subTypes.length > 0 && (
          <div className="mt-10">
            <h2 className="text-headline">Explore by category</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {tripType.subTypes.map((sub) => (
                <Link
                  key={sub.id}
                  href={`/trips/${tripType.slug}/${sub.slug}`}
                  className="chip hover:bg-bg-tertiary hover:text-label"
                >
                  {sub.label}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-10">
          {trips.length > 0 ? (
            <TripGrid trips={trips} priorityCount={4} />
          ) : (
            <div className="surface-card flex flex-col items-center gap-4 p-12 text-center">
              <Icon name={tripType.icon} size={32} className="text-label-tertiary" />
              <h2 className="text-headline">No {tripType.label.toLowerCase()} trips yet</h2>
              <p className="max-w-sm text-callout text-label-secondary">
                We’re curating this collection. Tell us what you want and we’ll plan it.
              </p>
              <Link href="/enquiry" className="text-callout font-semibold text-label hover:underline">
                Plan a trip →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
