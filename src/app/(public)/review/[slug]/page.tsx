import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/seo/metadata";
import { getTripBySlug } from "@/services/trips.service";
import { getRatingBreakdown, getTripReviews } from "@/services/reviews.service";
import { Icon } from "@/components/ui/icon";
import { Reveal } from "@/components/motion/reveal";
import { StarRating } from "@/components/reviews/star-rating";
import { ReviewCard } from "@/components/reviews/review-card";
import { ReviewForm } from "@/components/reviews/review-form";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const trip = await getTripBySlug(slug);
  if (!trip) return buildMetadata({ title: "Trip not found", path: `/review/${slug}`, noIndex: true });
  return buildMetadata({
    title: `Reviews for ${trip.title}`,
    description: `Read and share traveller reviews for ${trip.title} with StepMark.`,
    path: `/review/${trip.slug}`,
    image: trip.images[0] || "/brand/og-default.png",
  });
}

export default async function TripReviewsPage({ params }: Props) {
  const { slug } = await params;
  const trip = await getTripBySlug(slug);
  if (!trip) notFound();

  const reviews = await getTripReviews(trip.id);
  const rating = getRatingBreakdown(reviews);

  return (
    <>
      <section className="relative isolate min-h-[52dvh] overflow-hidden">
        <Image
          src={trip.images[0] ?? "/images/hero.jpg"}
          alt={`${trip.title} reviews`}
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover"
        />
        <div className="hero-scrim -z-10 absolute inset-0" />
        <div className="container-page relative z-10 flex min-h-[52dvh] flex-col justify-center py-16 text-white">
          <Link href={`/trip/${trip.slug}`} className="inline-flex w-fit items-center gap-2 text-[13px] text-white/80 hover:text-white">
            <Icon name="RiArrowLeftLine" size={16} /> Back to trip
          </Link>
          <p className="mt-8 text-[12px] font-semibold uppercase tracking-[0.18em] text-white/75">Traveller reviews</p>
          <h1 className="mt-3 max-w-3xl text-display">{trip.title}</h1>
          <p className="mt-4 text-[16px] text-white/85">{trip.location || "Adventure with StepMark"}</p>
          {reviews.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="text-title-2 tabular">{rating.average.toFixed(1)}</span>
              <StarRating value={Math.round(rating.average)} size={18} label="Average rating" readOnly />
              <span className="text-[13px] text-white/75">from {rating.count} reviews</span>
            </div>
          )}
        </div>
      </section>

      <div className="section-padding">
        <div className="container-page grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0">
            <Reveal>
              <h2 className="text-title-2">Stories from this trip</h2>
              <p className="mt-2 text-callout text-label-secondary">
                Honest feedback from travellers who travelled with StepMark.
              </p>
            </Reveal>

            {reviews.length > 0 ? (
              <>
                <div className="surface-card mt-6 p-5">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="text-title-1 tabular">{rating.average.toFixed(1)}</span>
                    <div>
                      <StarRating value={Math.round(rating.average)} size={18} label="Average rating" readOnly />
                      <p className="mt-1 text-caption text-label-secondary">{rating.count} reviews</p>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-col gap-2">
                    {([5, 4, 3, 2, 1] as const).map((star) => {
                      const count = rating.distribution[star];
                      const percent = rating.count ? Math.round((count / rating.count) * 100) : 0;
                      return (
                        <div key={star} className="flex items-center gap-3 text-[12px] text-label-secondary">
                          <span className="w-8 tabular">{star} ★</span>
                          <span className="h-1.5 flex-1 overflow-hidden rounded-md bg-bg-tertiary">
                            <span className="block h-full rounded-md bg-label transition-[width] duration-700" style={{ width: `${percent}%` }} />
                          </span>
                          <span className="w-6 text-end tabular">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {reviews.map((review, index) => (
                    <div key={review.id} className="animate-review-in" style={{ animationDelay: `${index * 60}ms` }}>
                      <ReviewCard review={review} />
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="surface-card mt-6 flex flex-col items-center gap-3 p-10 text-center">
                <Icon name="RiStarLine" size={28} className="text-label-tertiary" />
                <h3 className="text-headline">Be the first to review</h3>
                <p className="max-w-sm text-callout text-label-secondary">
                  Share your experience using the form. Your review appears here after approval.
                </p>
              </div>
            )}
          </div>

          <aside className="h-fit lg:sticky lg:top-20">
            <ReviewForm trip={{ id: trip.id, slug: trip.slug, title: trip.title }} />
            <div className="surface-card mt-4 p-5">
              <p className="text-caption font-semibold text-label">Share this review link</p>
              <p className="mt-2 break-all text-[12px] text-label-secondary">/review/{trip.slug}</p>
              <p className="mt-2 text-[12px] text-label-tertiary">
                This is the same link shown as a QR code in the admin trips list.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
