import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo/metadata";
import { getApprovedReviews, getRatingBreakdown } from "@/services/reviews.service";
import { getTrips } from "@/services/trips.service";
import { ReviewCarousel } from "@/components/reviews/review-carousel";
import { ReviewForm } from "@/components/reviews/review-form";
import { Reveal } from "@/components/motion/reveal";
import { Icon } from "@/components/ui/icon";
import { EnquiryTrigger } from "@/components/forms/enquiry-trigger";

export const dynamic = "force-dynamic";
export const metadata: Metadata = buildMetadata({
  title: "Reviews",
  description: "Read real traveller reviews from StepMark trips, treks, tours and getaways.",
  path: "/review",
});

export default async function ReviewsPage() {
  const [reviews, trips] = await Promise.all([
    getApprovedReviews(50),
    getTrips({ maxResults: 100 }),
  ]);
  const rating = getRatingBreakdown(reviews);

  return (
    <div className="section-padding">
      <div className="container-page">
        <Reveal>
          <p className="text-caption font-semibold uppercase tracking-[0.14em] text-label">Reviews</p>
          <h1 className="mt-3 text-title-1">Loved by travellers.</h1>
          <p className="mt-3 max-w-2xl text-callout text-label-secondary">
            Real stories from people who travelled with StepMark.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0">
            {reviews.length > 0 ? (
              <ReviewCarousel reviews={reviews} average={rating.average} />
            ) : (
              <div className="surface-card flex flex-col items-center gap-4 p-12 text-center">
                <Icon name="RiStarLine" size={32} className="text-label-tertiary" />
                <h2 className="text-headline">Reviews are on the way</h2>
                <p className="max-w-sm text-callout text-label-secondary">
                  We’re collecting stories from recent trips. In the meantime, plan yours.
                </p>
                <EnquiryTrigger variant="primary" iconRight="RiArrowRightLine">Plan a trip</EnquiryTrigger>
              </div>
            )}

            {trips.length > 0 && (
              <div className="mt-10">
                <h2 className="text-title-3">Review a specific trip</h2>
                <p className="mt-2 text-callout text-label-secondary">
                  Open a trip’s review page or share its link with other travellers.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {trips.map((trip) => (
                    <Link
                      key={trip.id}
                      href={`/review/${trip.slug}`}
                      className="inline-flex h-9 items-center gap-2 rounded-md border border-separator bg-bg px-3 text-[13px] text-label transition-colors hover:bg-bg-secondary"
                    >
                      <Icon name="RiStarLine" size={14} />
                      {trip.title}
                      <Icon name="RiArrowRightLine" size={14} />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="h-fit lg:sticky lg:top-20">
            <ReviewForm trips={trips.map((trip) => ({ id: trip.id, slug: trip.slug, title: trip.title }))} />
          </aside>
        </div>
      </div>
    </div>
  );
}
