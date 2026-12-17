import { formatDate, getInitials } from "@/lib/utils";
import type { Review } from "@/types/review";
import { StarRating } from "./star-rating";

export const ReviewCard = ({ review }: { review: Review }) => (
  <article className="surface-card flex h-full flex-col gap-4 p-6">
    <StarRating value={review.rating} size={16} label={`${review.name} rating`} readOnly />
    <h3 className="text-headline">{review.title}</h3>
    <p className="text-callout text-label-secondary">{review.text}</p>
    <div className="mt-auto flex items-center gap-3 border-t border-separator pt-4">
      <span className="grid size-9 place-items-center rounded-md bg-bg-tertiary text-caption font-semibold text-label">
        {getInitials(review.name)}
      </span>
      <div>
        <p className="text-caption font-semibold text-label">{review.name}</p>
        <p className="text-footnote text-label-tertiary">
          {review.createdAt ? formatDate(review.createdAt) : "Verified traveller"}
        </p>
      </div>
    </div>
  </article>
);
