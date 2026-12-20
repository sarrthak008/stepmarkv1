import Image from "next/image";
import Link from "next/link";
import { getLabelById } from "@/config/trip-types.config";
import { cn, formatCurrency, formatDate, formatDuration } from "@/lib/utils";
import type { Trip } from "@/types/trip";
import { Icon } from "@/components/ui/icon";
import { WishlistButton } from "./wishlist-button";

const isNew = (createdAt: string): boolean => {
  const created = new Date(createdAt).getTime();
  return !Number.isNaN(created) && Date.now() - created < 30 * 24 * 60 * 60 * 1000;
};

const isUpcoming = (trip: Trip): boolean =>
  trip.batches.some((batch) => new Date(batch.start).getTime() >= Date.now());

export const TripCard = ({ trip, priority = false }: { trip: Trip; priority?: boolean }) => {
  const typeLabel = getLabelById(trip.typeId, trip.subTypeId);
  const image = trip.images[0] ?? "/images/hero.jpg";
  const soldOut = trip.seatsAvailable <= 0;
  const fewSeats = trip.seatsAvailable > 0 && trip.seatsAvailable <= trip.seatsTotal * 0.2;
  const date = trip.batches.map((batch) => batch.start).sort()[0];

  return (
    <article className="group surface-card flex h-full flex-col overflow-hidden transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-2">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Link href={`/trip/${trip.slug}`} aria-label={`View ${trip.title}`}>
          <Image
            src={image}
            alt={trip.images[0] ? `${trip.title} — ${trip.location || typeLabel}` : `${typeLabel} adventure with StepMark`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            priority={priority}
            className="theme-image object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.04]"
          />
        </Link>
        <div className="absolute inset-x-3 top-3 flex items-start justify-end gap-2">
          <span className={`chip bg-[var(--nav-bg)] text-label backdrop-blur ${trip.heroPinned ? "me-10" : ""}`}>{typeLabel}</span>
          <WishlistButton id={trip.id} title={trip.title} />
        </div>
        {trip.heroPinned && (
          <div className="absolute start-3 top-3 z-10">
            <span className="inline-flex items-center gap-1 rounded-md border border-black/10 bg-white/92 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#1f2933] shadow-sm backdrop-blur">
              <Icon name="RiPushpin2Fill" size={12} className="text-[#6b7280]" />
              Pinned
            </span>
          </div>
        )}
        <div className="absolute bottom-3 start-3 flex flex-wrap gap-2">
          {soldOut && <span className="chip bg-bg-tertiary text-label-tertiary">Sold out</span>}
          {fewSeats && <span className="chip bg-warning/10 text-warning">Few seats left</span>}
          {!soldOut && isUpcoming(trip) && <span className="chip bg-success/10 text-success">Upcoming</span>}
          {isNew(trip.createdAt) && <span className="chip bg-bg-tertiary text-label">New</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <Link href={`/trip/${trip.slug}`} className="text-headline hover:text-label">
          {trip.title}
        </Link>
        <p className="text-caption text-label-secondary">
          {[trip.location, trip.days.length ? formatDuration(trip.days.length, Math.max(0, trip.days.length - 1)) : null]
            .filter(Boolean)
            .join(" · ") || typeLabel}
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          <div>
            <span className="text-footnote text-label-tertiary">From</span>
            <p className={cn("text-headline tabular", soldOut && "text-label-tertiary")}>
              {formatCurrency(trip.price)} <span className="text-caption font-normal">/ person</span>
            </p>
          </div>
          <div className="flex items-center gap-1 text-caption text-label-secondary">
            <Icon name="RiStarFill" size={14} className="text-star" />
            <span className="tabular">{trip.ratingCount ? trip.ratingAvg.toFixed(1) : "New"}</span>
          </div>
        </div>
        {date && <p className="text-footnote text-label-tertiary">{formatDate(date)}</p>}
      </div>
    </article>
  );
};
