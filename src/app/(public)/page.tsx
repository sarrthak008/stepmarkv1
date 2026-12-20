import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import type { Metadata } from "next";
import { getNavTripTypes } from "@/config/trip-types.config";
import { homeCopy, popularDestinations, whyPoints } from "@/constants/home";
import { buildMetadata } from "@/lib/seo/metadata";
import { faqJsonLd } from "@/lib/seo/jsonld";
import { getOfferTrips, getPinnedTrips, getTrendingTrips, getUpcomingTrips } from "@/services/trips.service";
import { getApprovedReviews, getRatingBreakdown } from "@/services/reviews.service";
import { getAppSettingsClient } from "@/services/settings-client.service";
import { JsonLd } from "@/components/seo/json-ld";
import { Reveal } from "@/components/motion/reveal";
import { Counter } from "@/components/motion/counter";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { HeroSearch } from "@/components/trips/hero-search";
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

  const [upcoming, trending, offers, reviews, pinned] = await Promise.all([
    getUpcomingTrips(heroCount),
    getTrendingTrips(heroCount),
    getOfferTrips(heroCount),
    getApprovedReviews(12),
    getPinnedTrips(heroCount),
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

  const pinnedTrips = pinned.slice(0, heroCount);

  return (
    <>
      {/* ---------- HERO ---------- */}
      <section className="relative isolate overflow-hidden bg-[#7CB9EA] text-[#142029]">
        {/* Sky blue to airy horizon gradient */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#5BA3E2_0%,#8DC5F0_34%,#C7E3F7_68%,#EFF6FA_100%)]" />
        {/* Soft warm glow shades */}
        <div className="absolute inset-x-0 bottom-0 h-72 bg-[radial-gradient(ellipse_at_bottom,#F7DFC8_0%,rgba(247,223,200,0.45)_38%,rgba(247,223,200,0)_76%)]" />
        <div className="absolute -right-24 top-10 h-72 w-72 rounded-full bg-[#F5D6BC]/40 blur-3xl" />

        {/* Animated dashed clouds */}
        {/* Animated dashed clouds (CSS only, no extra file needed) */}
        <style>{`
          .sky-a { animation: sky-in 1.4s ease-out both, sky-drift-a 10s ease-in-out 1.4s infinite alternate; }
          .sky-b { animation: sky-in 1.4s ease-out 0.2s both, sky-drift-b 8s ease-in-out 1.6s infinite alternate; }
          .sky-c { animation: sky-in 1.4s ease-out 0.4s both, sky-drift-c 11s ease-in-out 1.8s infinite alternate; }
          .sky-d { animation: sky-in 1.4s ease-out 0.6s both, sky-drift-d 13s ease-in-out 2s infinite alternate; }
          .sky-dash-main { animation: sky-dash-main 6s linear infinite; }
          .sky-dash-fine { animation: sky-dash-fine 8s linear infinite; }
          @keyframes sky-in { from { opacity: 0; } to { opacity: 1; } }
          @keyframes sky-drift-a { to { transform: translate(26px, -5px); } }
          @keyframes sky-drift-b { to { transform: translate(18px, 6px); } }
          @keyframes sky-drift-c { to { transform: translate(-24px, 5px); } }
          @keyframes sky-drift-d { to { transform: translate(-14px, 4px); } }
          @keyframes sky-dash-main { to { stroke-dashoffset: -18; } }
          @keyframes sky-dash-fine { to { stroke-dashoffset: -12; } }
          @media (prefers-reduced-motion: reduce) {
            .sky-a, .sky-b, .sky-c, .sky-d, .sky-dash-main, .sky-dash-fine { animation: none; }
          }
        `}</style>
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 520"
          className="pointer-events-none absolute inset-0 h-full w-full"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          {/* Left mid-upper dashed cloud */}
          <g className="sky-a" stroke="rgba(255,255,255,0.65)" strokeWidth="1.5" strokeLinecap="round">
            <path
              className="sky-dash-main"
              strokeDasharray="4 5"
              d="M92 276H246C266 276 282 260 282 240C282 222 269 207 251 205C247 177 223 156 194 156C167 156 144 174 138 200C134 198 129 197 124 197C100 197 80 217 80 241C80 261 95 276 92 276Z"
            />
            <path
              className="sky-dash-fine"
              strokeDasharray="2 4"
              opacity="0.55"
              d="M114 264H232C246 264 258 252 258 238C258 225 248 214 235 213C231 193 214 178 193 178C174 178 158 191 153 209C149 207 145 206 140 206C123 206 109 220 109 237C109 252 120 264 114 264Z"
            />
          </g>

          {/* Left small floating dashed cloud */}
          <g className="sky-b">
            <path
              className="sky-dash-fine"
              d="M34 188H102C111 188 119 180 119 171C119 162 112 155 103 154C100 142 89 133 76 133C64 133 54 141 51 152C40 152 31 160 31 171C31 180 39 188 34 188Z"
              stroke="rgba(255,255,255,0.5)"
              strokeWidth="1.25"
              strokeDasharray="3 4"
              strokeLinecap="round"
            />
          </g>

          {/* Top-right dashed cloud */}
          <g className="sky-c" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" strokeLinecap="round">
            <path
              className="sky-dash-main"
              strokeDasharray="4 5"
              d="M1068 152H1212C1231 152 1246 137 1246 118C1246 101 1233 87 1216 85C1211 60 1189 41 1162 41C1137 41 1116 58 1110 81C1086 81 1066 100 1066 124C1066 140 1078 152 1068 152Z"
            />
            <path
              className="sky-dash-fine"
              strokeDasharray="2 4"
              opacity="0.55"
              d="M1092 140H1198C1211 140 1222 129 1222 116C1222 104 1212 94 1200 93C1196 75 1180 62 1161 62C1143 62 1129 74 1125 90C1108 90 1094 103 1094 120C1094 131 1102 140 1092 140Z"
            />
          </g>

          {/* Right subtle warm-tinted lower cloud */}
          <g className="sky-d">
            <path
              d="M1190 470C1190 442 1212 420 1240 420C1245 420 1250 421 1255 422C1264 393 1291 372 1323 372C1362 372 1394 404 1394 443C1394 445 1394 448 1393 450C1414 453 1430 471 1430 493V520H1170V498C1170 484 1179 473 1190 470Z"
              fill="#F6E3D2"
              opacity="0.45"
            />
          </g>
        </svg>

        {/* Soft blurry white fade at the bottom of the hero */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-44 sm:h-56">
          <div className="absolute inset-0 backdrop-blur-md [-webkit-mask-image:linear-gradient(to_top,black_0%,transparent_100%)] [mask-image:linear-gradient(to_top,black_0%,transparent_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_top,#FFFFFF_0%,rgba(255,255,255,0.85)_28%,rgba(255,255,255,0.4)_62%,rgba(255,255,255,0)_100%)] [[data-theme=dark]_&]:bg-[linear-gradient(to_top,#000000_0%,rgba(0,0,0,0.85)_28%,rgba(0,0,0,0.4)_62%,rgba(0,0,0,0)_100%)]" />
        </div>

        <div className="container-page relative z-10 flex min-h-[62dvh] flex-col justify-center pb-24 pt-28 sm:min-h-[72dvh] sm:pb-32">
          <div className="max-w-3xl">
            <p className="inline-flex items-center rounded-full border border-white/80 bg-white/75 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2c4a60] shadow-sm backdrop-blur-sm">
              {settings.branding.tagline || "Plan your next escape"}
            </p>
            <h1 className="mt-5 text-[40px] font-semibold leading-[1.05] tracking-[-0.03em] text-[#10202b] sm:text-[56px] lg:text-[72px]">
              {homeCopy.heroTitle}
            </h1>
            <p className="mt-5 max-w-2xl text-[16px] leading-7 text-[#2f495c] sm:text-[18px]">
              {homeCopy.heroTagline}
            </p>
          </div>
        </div>
      </section>

      {/* ---------- SEARCH ---------- */}
      <section className="relative z-20 -mt-10 sm:-mt-12" aria-label={homeCopy.searchTitle}>
        <div className="container-page">
          <div className="rounded-xl border border-separator bg-bg p-2 shadow-3 sm:p-3">
            <HeroSearch />
          </div>
          <p className="mt-3 text-center text-[12px] text-label-tertiary">
            Search by destination, trip type, or date.
          </p>
        </div>
      </section>

      {pinnedTrips.length > 0 && (
        <section className="section-padding bg-bg" aria-labelledby="picked-title">
          <div className="container-page">
            <Reveal>
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-label-tertiary">Handpicked by StepMark</p>
                  <h2 id="picked-title" className="mt-2 text-title-1">Trips worth planning for</h2>
                  <p className="mt-3 max-w-2xl text-callout text-label-secondary">
                    Explore curated trips selected by our team.
                  </p>
                </div>
                <Link href="/trips" className="hidden items-center gap-1 text-[13px] font-medium text-label-secondary hover:text-label sm:inline-flex">
                  View all trips <Icon name="RiArrowRightLine" size={16} />
                </Link>
              </div>
            </Reveal>
            <div className="mt-10">
              <TripGrid trips={pinnedTrips} priorityCount={4} />
            </div>
          </div>
        </section>
      )}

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