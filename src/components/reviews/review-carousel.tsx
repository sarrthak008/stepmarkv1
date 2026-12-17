"use client";

import { useRef } from "react";
import type { Review } from "@/types/review";
import { Icon } from "@/components/ui/icon";
import { StarRating } from "./star-rating";
import { ReviewCard } from "./review-card";

export const ReviewCarousel = ({ reviews, average }: { reviews: Review[]; average: number }) => {
  const trackRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: -1 | 1) => {
    const card = trackRef.current?.firstElementChild as HTMLElement | null;
    trackRef.current?.scrollBy({ left: direction * ((card?.clientWidth ?? 320) + 24), behavior: "smooth" });
  };

  if (reviews.length === 0) return null;

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center gap-4">
        <span className="text-title-2 tabular">{average.toFixed(1)}</span>
        <StarRating value={Math.round(average)} size={20} label="Average rating" readOnly />
        <span className="text-caption text-label-secondary">from {reviews.length} reviews</span>
      </div>
      <div className="relative">
        <div
          ref={trackRef}
          className="-mx-5 flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-4 lg:mx-0 lg:px-0"
        >
          {reviews.map((review) => (
            <div key={review.id} className="w-[85vw] max-w-sm shrink-0 snap-start sm:w-[45vw] lg:w-[360px]">
              <ReviewCard review={review} />
            </div>
          ))}
        </div>
        <div className="mt-4 hidden justify-end gap-2 lg:flex">
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Previous reviews"
            className="grid size-11 place-items-center rounded-md bg-bg-tertiary hover:text-label"
          >
            <Icon name="RiArrowLeftLine" />
          </button>
          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Next reviews"
            className="grid size-11 place-items-center rounded-md bg-bg-tertiary hover:text-label"
          >
            <Icon name="RiArrowRightLine" />
          </button>
        </div>
      </div>
    </div>
  );
};
