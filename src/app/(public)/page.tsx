import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import type { Metadata } from "next";
import { getNavTripTypes } from "@/config/trip-types.config";
import { homeCopy, popularDestinations, whyPoints } from "@/constants/home";
import { buildMetadata } from "@/lib/seo/metadata";
import { faqJsonLd } from "@/lib/seo/jsonld";
import { getNewestTrips, getOfferTrips, getTrendingTrips, getUpcomingTrips } from "@/services/trips.service";
import { getApprovedReviews, getRatingBreakdown } from "@/services/reviews.service";
import { getAppSettingsClient } from "@/services/settings-client.service";
import { JsonLd } from "@/components/seo/json-ld";
import { Reveal } from "@/components/motion/reveal";
import { Counter } from "@/components/motion/counter";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { HeroSearch } from "@/components/trips/hero-search";
import { HeroStrip } from "@/components/trips/hero-strip";
import { HeroSwiper } from "@/components/trips/hero-swiper";
import { TripGrid } from "@/components/trips/trip-grid";
import { RecommendedTrips } from "@/components/trips/recommended-trips";
import { ReviewCarousel } from "@/components/reviews/review-carousel";
import { EnquiryTrigger } from "@/components/forms/enquiry-trigger";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({ path: "/" });

export default async function HomePage() {
  const settings = await getAppSettingsClient();
  const heroCount = Math.max(1, Math.min(settings.homepage.heroTipCount, 12));
  const sections = settings.homepage.sections;

  const [newest, upcoming, trending, offers, reviews] = await Promise.all([
    getNewestTrips(heroCount),
    getUpcomingTrips(heroCount),
    getTrendingTrips(heroCount),
    getOfferTrips(heroCount),
    getApprovedReviews(12),
  ]);
  const rating = getRatingBreakdown(reviews);
  const tripTypes = getNavTripTypes();

  const departures = upcoming
    .flatMap((trip) => trip.batches.map((batch) => ({ trip, batch })))
    .sort((a, b) => a.batch.start.localeCompare(b.batch.start))
    .slice(0, 12);
  const grouped = new Map<string, typeof departures>();
  for (const departure of departures) {
    const month = format(new Date(departure.batch.start), "MMMM yyyy");
    grouped.set(month, [...(grouped.get(month) ?? []), departure]);
  }

  const pinned = [...newest, ...trending, ...upcoming].filter((t, i, arr) => arr.findIndex((x) => x.id === t.id) === i).filter((t) => t.isFeatured || t.isTrending).slice(0, 6);
  const heroTrips = (pinned.length > 0 ? pinned : newest).slice(0, heroCount);

  return (
    <>
      <section className="relative isolate flex min-h-[92dvh] flex-col justify-center overflow-hidden">
        <HeroSwiper trips={heroTrips} />
        <div className="container-page relative z-10 py-20 text-white">
          <div className="mx-auto max-w-4xl text-center">
            <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-white/80">
              {settings.branding.tagline}
            </p>
            <h1 className="text-display">{homeCopy.heroTitle}</h1>
            <p className="mx-auto mt-5 max-w-2xl text-[16px] leading-7 text-white/85 sm:text-[18px]">
              {homeCopy.heroTagline}
            </p>
            <div className="mt-8">
              <HeroSearch />
            </div>
          </div>
          <HeroStrip newlyAdded={newest} upcoming={upcoming} />
        </div>
      </section>

      {sections.tripTypes !== false && (
      <section className="section-padding" aria-labelledby="types-title">
        <div className="container-page">
          <Reveal>
            <h2 id="types-title" className="text-title-1">
              Explore by trip type
            </h2>
            <p className="mt-3 max-w-xl text-callout text-label-secondary">
              From weekend trails to international expeditions — find your kind of adventure.
            </p>
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {tripTypes.map((type, index) => (
              <Reveal key={type.id} delay={index * 0.04}>
                <Link
                  href={`/trips/${type.slug}`}
                  className="surface-card flex h-full flex-col gap-4 p-5 transition-[transform,box-shadow] hover:-translate-y-1 hover:shadow-2"
                >
                  <span className="grid size-12 place-items-center rounded-md bg-bg-tertiary text-label">
                    <Icon name={type.icon} size={24} />
                  </span>
                  <span className="text-headline">{type.label}</span>
                  <span className="mt-auto flex items-center gap-1 text-caption text-label-secondary">
                    {type.subTypes.length} options
                    <Icon name="RiArrowRightLine" size={16} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      )}

      {sections.trending !== false && trending.length > 0 && (
        <section className="section-padding bg-bg-secondary" aria-labelledby="trending-title">
          <div className="container-page">
            <Reveal>
              <h2 id="trending-title" className="text-title-1">{homeCopy.trendingTitle}</h2>
              <p className="mt-3 text-callout text-label-secondary">{homeCopy.trendingSubtitle}</p>
            </Reveal>
            <div className="mt-10"><TripGrid trips={trending.slice(0, 4)} /></div>
          </div>
        </section>
      )}

      {sections.offers !== false && offers.length > 0 && (
        <section className="section-padding" aria-labelledby="offers-title">
          <div className="container-page">
            <Reveal>
              <h2 id="offers-title" className="text-title-1">{homeCopy.offersTitle}</h2>
              <p className="mt-3 text-callout text-label-secondary">{homeCopy.offersSubtitle}</p>
            </Reveal>
            <div className="mt-10"><TripGrid trips={offers.slice(0, 4)} /></div>
          </div>
        </section>
      )}

      {sections.calendar !== false && grouped.size > 0 && (
        <section className="section-padding bg-bg-secondary" aria-labelledby="calendar-title">
          <div className="container-page grid gap-10 lg:grid-cols-[1fr_2fr]">
            <Reveal>
              <h2 id="calendar-title" className="text-title-1">{homeCopy.calendarTitle}</h2>
              <p className="mt-3 text-callout text-label-secondary">{homeCopy.calendarSubtitle}</p>
            </Reveal>
            <div className="flex flex-col gap-8">
              {Array.from(grouped.entries()).map(([month, items]) => (
                <div key={month}>
                  <h3 className="mb-3 text-headline">{month}</h3>
                  <ul className="grouped-list divide-y divide-separator">
                    {items.map(({ trip, batch }) => (
                      <li key={`${trip.id}-${batch.id}`}>
                        <Link
                          href={`/trip/${trip.slug}`}
                          className="grouped-row justify-between gap-4 hover:bg-bg-tertiary"
                        >
                          <span className="flex items-center gap-3">
                            <span className="grid size-10 place-items-center rounded-sm bg-bg-tertiary text-caption font-semibold text-label tabular">
                              {format(new Date(batch.start), "dd")}
                            </span>
                            <span className="text-callout font-medium">{trip.title}</span>
                          </span>
                          <Icon name="RiArrowRightLine" size={18} className="text-label-tertiary transition-transform group-hover:translate-x-1" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {sections.destinations !== false && (
      <section className="section-padding" aria-labelledby="destinations-title">
        <div className="container-page">
          <Reveal>
            <h2 id="destinations-title" className="text-title-1">{homeCopy.destinationsTitle}</h2>
            <p className="mt-3 text-callout text-label-secondary">{homeCopy.destinationsSubtitle}</p>
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {popularDestinations.map((destination) => (
              <Link
                key={destination.name}
                href={destination.href}
                className="group relative aspect-[4/5] overflow-hidden rounded-lg"
              >
                <Image
                  src={destination.image}
                  alt={`${destination.name} — travel with StepMark`}
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="theme-image object-cover transition-transform duration-[600ms] group-hover:scale-105"
                />
                <span className="hero-scrim absolute inset-0" />
                <span className="absolute inset-x-4 bottom-4 text-headline text-white">{destination.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      )}

      {sections.why !== false && (
      <section className="section-padding bg-bg-secondary" aria-labelledby="why-title">
        <div className="container-page">
          <Reveal>
            <h2 id="why-title" className="text-title-1">{homeCopy.whyTitle}</h2>
            <p className="mt-3 text-callout text-label-secondary">{homeCopy.whySubtitle}</p>
          </Reveal>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whyPoints.map((point) => (
              <Reveal key={point.title} className="surface-card p-6">
                <Icon name={point.icon} size={24} className="text-label" />
                <p className="mt-5 text-title-2">
                  <Counter value={point.metric} suffix={point.suffix} />
                </p>
                <p className="text-caption text-label-tertiary">{point.metricLabel}</p>
                <h3 className="mt-4 text-headline">{point.title}</h3>
                <p className="mt-1 text-callout text-label-secondary">{point.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      )}

      {sections.reviews !== false && settings.reviews.showOnHome !== false && reviews.length > 0 && (
      <section className="section-padding" aria-labelledby="reviews-title">
        <div className="container-page">
          <Reveal>
            <h2 id="reviews-title" className="text-title-1">{homeCopy.reviewsTitle}</h2>
            <p className="mt-3 text-callout text-label-secondary">{homeCopy.reviewsSubtitle}</p>
          </Reveal>
          <div className="mt-10">
            <ReviewCarousel reviews={reviews} average={rating.average} />
          </div>
        </div>
      </section>
      )}

      {sections.services !== false && (
      <section className="section-padding bg-bg-secondary" aria-labelledby="services-title">
        <div className="container-page">
          <Reveal>
            <h2 id="services-title" className="text-title-1">{homeCopy.servicesTitle}</h2>
            <p className="mt-3 text-callout text-label-secondary">{homeCopy.servicesSubtitle}</p>
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {[
              { href: "/stays", image: "/images/stay.jpg", title: "Stays", text: "Rooms, homestays, camps and farm stays.", icon: "RiHotelBedLine" },
              { href: "/rentals", image: "/images/rental.jpg", title: "Cars & cabs", text: "Self-drive, cabs and tempo travellers.", icon: "RiCarLine" },
            ].map((service) => (
              <Link key={service.href} href={service.href} className="surface-card group grid grid-cols-[1fr_1.2fr] overflow-hidden">
                <div className="relative h-full min-h-48">
                  <Image src={service.image} alt={`${service.title} by StepMark`} fill sizes="(max-width: 768px) 40vw, 25vw" className="theme-image object-cover" />
                </div>
                <div className="flex flex-col gap-3 p-6">
                  <Icon name={service.icon} size={24} className="text-label" />
                  <h3 className="text-title-3">{service.title}</h3>
                  <p className="text-callout text-label-secondary">{service.text}</p>
                  <span className="mt-auto flex items-center gap-1 text-caption font-semibold text-label">
                    Explore
                    <Icon name="RiArrowRightLine" size={16} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      )}

      {sections.cta !== false && (
      <section className="section-padding" aria-labelledby="cta-title">
        <div className="container-page">
          <Reveal className="surface-card flex flex-col items-start gap-6 p-8 text-center md:items-center md:p-12">
            <h2 id="cta-title" className="text-title-1">{homeCopy.ctaTitle}</h2>
            <p className="max-w-xl text-callout text-label-secondary">{homeCopy.ctaSubtitle}</p>
            <EnquiryTrigger variant="primary" size="lg" iconRight="RiArrowRightLine">
              Plan a trip
            </EnquiryTrigger>
          </Reveal>
        </div>
      </section>
      )}

      <RecommendedTrips count={4} />
      {reviews.length > 0 && (
        <JsonLd data={faqJsonLd([
          { question: "How do I book a StepMark trip?", answer: "Choose a trip, select a date and seats, then complete the booking form. Our team confirms by call or WhatsApp." },
          { question: "Are itineraries shared before booking?", answer: "Yes. Every trip page includes a complete day-by-day itinerary, inclusions and exclusions." },
        ])} />
      )}
      <ButtonLink href="/trips" className="sr-only">Browse all trips</ButtonLink>
    </>
  );
}
