import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo/metadata";
import { getTrips } from "@/services/trips.service";
import { findTripType, findSubType } from "@/config/trip-types.config";
import { TripGrid } from "@/components/trips/trip-grid";
import { Reveal } from "@/components/motion/reveal";
import { Icon } from "@/components/ui/icon";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { JsonLd } from "@/components/seo/json-ld";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ type: string; subType: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { type, subType } = await params;
  const t = findTripType(type);
  const s = findSubType(type, subType);
  if (!t || !s) return buildMetadata({ title: "Trips", path: "/trips" });
  return buildMetadata({
    title: `${s.label} | ${t.label}`,
    description: `Book ${s.label.toLowerCase()} packages with StepMark. Day-wise itineraries, expert guides and clear pricing.`,
    path: `/trips/${t.slug}/${s.slug}`,
  });
}

export default async function SubTypePage({ params }: Props) {
  const { type, subType } = await params;
  const tripType = findTripType(type);
  const sub = findSubType(type, subType);
  if (!tripType || !sub) notFound();

  const trips = await getTrips({ typeSlug: tripType.slug, subTypeSlug: sub.slug, sort: "newest" });

  return (
    <div className="section-padding">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Trips", href: "/trips" },
          { name: tripType.label, href: `/trips/${tripType.slug}` },
          { name: sub.label, href: `/trips/${tripType.slug}/${sub.slug}` },
        ])}
      />
      <div className="container-page">
        <Reveal>
          <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-caption text-label-secondary">
            <Link href="/trips" className="hover:text-label">Trips</Link>
            <Icon name="RiArrowRightSLine" size={14} />
            <Link href={`/trips/${tripType.slug}`} className="hover:text-label">{tripType.label}</Link>
            <Icon name="RiArrowRightSLine" size={14} />
            <span className="text-label">{sub.label}</span>
          </nav>
          <h1 className="text-title-1">{sub.label}</h1>
          <p className="mt-3 max-w-2xl text-callout text-label-secondary">
            {sub.description ?? `Explore ${sub.label.toLowerCase()} experiences planned by StepMark.`}
          </p>
        </Reveal>

        <div className="mt-10">
          {trips.length > 0 ? (
            <TripGrid trips={trips} priorityCount={4} />
          ) : (
            <div className="surface-card flex flex-col items-center gap-4 p-12 text-center">
              <Icon name={tripType.icon} size={32} className="text-label-tertiary" />
              <h2 className="text-headline">Coming soon</h2>
              <p className="max-w-sm text-callout text-label-secondary">
                We’re adding {sub.label.toLowerCase()} packages. Send an enquiry and we’ll tailor one for you.
              </p>
              <Link href="/enquiry" className="text-callout font-semibold text-label hover:underline">
                Plan this trip →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
