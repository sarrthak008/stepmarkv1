import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import { getApprovedReviews, getRatingBreakdown } from "@/services/reviews.service";
import { ReviewCarousel } from "@/components/reviews/review-carousel";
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
  const reviews = await getApprovedReviews(50);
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

        <div className="mt-10">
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
        </div>
      </div>
    </div>
  );
}
