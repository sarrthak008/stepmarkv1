import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo/metadata";
import { getTripBySlug, getRecommendedTrips } from "@/services/trips.service";
import { getTypeById, getLabelById } from "@/config/trip-types.config";
import { formatCurrency, formatDate, formatDuration } from "@/lib/utils";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd, faqJsonLd, tripJsonLd } from "@/lib/seo/jsonld";
import { Icon } from "@/components/ui/icon";
import { EnquiryTrigger } from "@/components/forms/enquiry-trigger";
import { TripGrid } from "@/components/trips/trip-grid";
import { Reveal } from "@/components/motion/reveal";
import { sanitizeServerHtml } from "@/lib/sanitize.server";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const trip = await getTripBySlug(slug);
  if (!trip) return buildMetadata({ title: "Trip not found", path: `/trip/${slug}`, noIndex: true });
  const type = getTypeById(trip.typeId);
  return buildMetadata({
    title: trip.seo.title || `${trip.title} | ${type?.label ?? "Trip"}`,
    description: trip.seo.description || trip.summary,
    path: `/trip/${trip.slug}`,
    image: trip.seo.ogImage || trip.images[0] || "/brand/og-default.png",
    type: "article",
  });
}

export default async function TripDetailPage({ params }: Props) {
  const { slug } = await params;
  const trip = await getTripBySlug(slug);
  if (!trip) notFound();

  const type = getTypeById(trip.typeId);
  const typeLabel = getLabelById(trip.typeId, trip.subTypeId) || type?.label || "Trip";
  const recommended = await getRecommendedTrips({
    excludeId: trip.id,
    typeId: trip.typeId,
    subTypeId: trip.subTypeId,
    search: trip.title,
    count: 4,
  });
  const nextBatch = [...trip.batches].sort((a, b) => a.start.localeCompare(b.start))[0];
  const itineraryHtml = trip.itineraryHtml ? sanitizeServerHtml(trip.itineraryHtml) : "";

  return (
    <>
      <JsonLd data={tripJsonLd(trip, type?.label ?? "Trip")} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Trips", href: "/trips" },
          ...(type ? [{ name: type.label, href: `/trips/${type.slug}` }] : []),
          { name: trip.title, href: `/trip/${trip.slug}` },
        ])}
      />
      {trip.faqs.length > 0 && <JsonLd data={faqJsonLd(trip.faqs)} />}

      <section className="relative isolate min-h-[62dvh] overflow-hidden">
        <Image
          src={trip.images[0] ?? "/images/hero.jpg"}
          alt={`${trip.title} — ${trip.location || typeLabel}`}
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover"
        />
        <div className="hero-scrim -z-10 absolute inset-0" />
        <div className="container-page flex min-h-[62dvh] flex-col justify-end py-12 text-white">
          <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-caption text-white/80">
            <Link href="/trips" className="hover:text-white">Trips</Link>
            {type && (
              <>
                <Icon name="RiArrowRightSLine" size={14} />
                <Link href={`/trips/${type.slug}`} className="hover:text-white">{type.label}</Link>
              </>
            )}
          </nav>
          <p className="text-caption font-semibold uppercase tracking-[0.14em] text-white/80">{typeLabel}</p>
          <h1 className="mt-3 max-w-4xl text-display">{trip.title}</h1>
          <p className="mt-4 max-w-2xl text-callout text-white/85">{trip.summary}</p>
          <div className="mt-6 flex flex-wrap gap-4 text-callout text-white/90">
            {trip.location && <span className="flex items-center gap-2"><Icon name="RiMapPin2Line" size={18} />{trip.location}</span>}
            {trip.days.length > 0 && (
              <span className="flex items-center gap-2">
                <Icon name="RiTimeLine" size={18} />
                {formatDuration(trip.days.length, Math.max(0, trip.days.length - 1))}
              </span>
            )}
            {trip.difficulty && <span className="flex items-center gap-2"><Icon name="RiFocus3Line" size={18} />{trip.difficulty}</span>}
          </div>
        </div>
      </section>

      <div className="section-padding">
        <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0">
            <Reveal>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="surface-card p-5">
                  <p className="text-caption text-label-secondary">Duration</p>
                  <p className="mt-2 text-headline">
                    {trip.days.length ? formatDuration(trip.days.length, Math.max(0, trip.days.length - 1)) : "Flexible"}
                  </p>
                </div>
                <div className="surface-card p-5">
                  <p className="text-caption text-label-secondary">Group / seats</p>
                  <p className="mt-2 text-headline tabular">{trip.seatsAvailable} available</p>
                </div>
                <div className="surface-card p-5">
                  <p className="text-caption text-label-secondary">Next departure</p>
                  <p className="mt-2 text-headline">{nextBatch ? formatDate(nextBatch.start) : "On request"}</p>
                </div>
              </div>
            </Reveal>

            {trip.days.length > 0 && (
              <section className="mt-12" aria-labelledby="itinerary-title">
                <h2 id="itinerary-title" className="text-title-2">Day-by-day itinerary</h2>
                <div className="mt-6 flex flex-col gap-4">
                  {trip.days.map((day, index) => (
                    <details key={day.id || index} className="surface-card group p-0" open={index === 0}>
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5">
                        <div>
                          <p className="text-caption text-label-secondary">Day {index + 1}</p>
                          <h3 className="text-headline">{day.title || `Day ${index + 1}`}</h3>
                        </div>
                        <Icon name="RiArrowDownSLine" size={22} className="text-label-tertiary transition-transform group-open:rotate-180" />
                      </summary>
                      <div className="border-t border-separator px-5 py-5">
                        {day.html ? (
                          <div className="prose-itinerary" dangerouslySetInnerHTML={{ __html: sanitizeServerHtml(day.html) }} />
                        ) : (
                          <p className="text-callout text-label-secondary">Details will be shared before departure.</p>
                        )}
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {!trip.days.length && itineraryHtml && (
              <section className="mt-12" aria-labelledby="itinerary-title">
                <h2 id="itinerary-title" className="text-title-2">Itinerary</h2>
                <div className="surface-card prose-itinerary mt-6 p-6" dangerouslySetInnerHTML={{ __html: itineraryHtml }} />
              </section>
            )}

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              <section className="surface-card p-6" aria-labelledby="inclusions-title">
                <h2 id="inclusions-title" className="text-headline">Inclusions</h2>
                <ul className="mt-4 flex flex-col gap-3">
                  {(trip.inclusions.length ? trip.inclusions : ["Details shared on enquiry."]).map((item) => (
                    <li key={item} className="flex gap-3 text-callout text-label-secondary">
                      <Icon name="RiCheckLine" size={18} className="mt-0.5 text-success" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="surface-card p-6" aria-labelledby="exclusions-title">
                <h2 id="exclusions-title" className="text-headline">Exclusions</h2>
                <ul className="mt-4 flex flex-col gap-3">
                  {(trip.exclusions.length ? trip.exclusions : ["Personal expenses unless listed."]).map((item) => (
                    <li key={item} className="flex gap-3 text-callout text-label-secondary">
                      <Icon name="RiCloseLine" size={18} className="mt-0.5 text-label-tertiary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {trip.faqs.length > 0 && (
              <section className="mt-12" aria-labelledby="faq-title">
                <h2 id="faq-title" className="text-title-2">Good to know</h2>
                <div className="mt-6 flex flex-col gap-3">
                  {trip.faqs.map((faq) => (
                    <details key={faq.question} className="surface-card group p-0">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-headline">
                        {faq.question}
                        <Icon name="RiAddLine" size={20} className="text-label-tertiary transition-transform group-open:rotate-45" />
                      </summary>
                      <div className="border-t border-separator px-5 py-4 text-callout text-label-secondary">
                        {faq.answer}
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="surface-card p-6">
              <p className="text-caption text-label-secondary">From</p>
              <p className="mt-1 text-title-2 tabular">
                {formatCurrency(trip.price)} <span className="text-caption font-normal text-label-secondary">/ person</span>
              </p>
              {trip.offer?.label && (
                <p className="mt-3 inline-flex rounded-md bg-warning/10 px-3 py-1 text-footnote font-medium text-warning">
                  {trip.offer.label}
                </p>
              )}
              <div className="mt-6 flex flex-col gap-3 text-callout text-label-secondary">
                {nextBatch && <p className="flex items-center gap-2"><Icon name="RiCalendarLine" size={18} />Next: {formatDate(nextBatch.start)}</p>}
                <p className="flex items-center gap-2"><Icon name="RiGroupLine" size={18} />{trip.seatsAvailable} seats left</p>
                {trip.minAge > 0 && <p className="flex items-center gap-2"><Icon name="RiUser3Line" size={18} />Min age {trip.minAge}+</p>}
              </div>
              <div className="mt-6 flex flex-col gap-3">
                <EnquiryTrigger
                  variant="primary"
                  size="lg"
                  className="w-full"
                  iconRight="RiArrowRightLine"
                  context={{ interestedIn: "trip", interestedId: trip.slug, name: trip.title }}
                >
                  Enquire now
                </EnquiryTrigger>
                <Link
                  href={`/review/${trip.slug}`}
                  className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-separator bg-bg text-[13px] font-medium text-label transition-colors hover:bg-bg-secondary"
                >
                  <Icon name="RiStarLine" size={15} /> Review this trip
                </Link>
                <p className="text-center text-footnote text-label-tertiary">
                  No payment needed. We’ll confirm dates and availability.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {recommended.length > 0 && (
        <section className="section-padding bg-bg-secondary" aria-labelledby="related-title">
          <div className="container-page">
            <h2 id="related-title" className="text-title-2">More like this</h2>
            <p className="mt-2 text-callout text-label-secondary">Similar trips you might enjoy.</p>
            <div className="mt-8">
              <TripGrid trips={recommended} />
            </div>
          </div>
        </section>
      )}
    </>
  );
}
