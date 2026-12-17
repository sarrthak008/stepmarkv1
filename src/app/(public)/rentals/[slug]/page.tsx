import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { buildMetadata } from "@/lib/seo/metadata";
import { getRentalBySlug } from "@/services/rentals.service";
import { formatCurrency } from "@/lib/utils";
import { EnquiryTrigger } from "@/components/forms/enquiry-trigger";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const rental = await getRentalBySlug(slug);
  if (!rental) return buildMetadata({ title: "Rental not found", path: `/rentals/${slug}`, noIndex: true });
  return buildMetadata({
    title: rental.seo.title || rental.name,
    description: rental.seo.description || rental.description,
    path: `/rentals/${rental.slug}`,
    image: rental.seo.ogImage || rental.images[0],
  });
}

export default async function RentalDetailPage({ params }: Props) {
  const { slug } = await params;
  const rental = await getRentalBySlug(slug);
  if (!rental) notFound();

  return (
    <div className="section-padding">
      <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div>
          <div className="relative aspect-[16/9] overflow-hidden rounded-md bg-bg-tertiary">
            <Image src={rental.images[0] ?? "/images/rental.jpg"} alt={rental.name} fill priority sizes="(max-width:1024px) 100vw, 70vw" className="object-cover" />
          </div>
          <p className="mt-6 text-caption font-semibold uppercase tracking-[0.14em] text-label">{rental.category}</p>
          <h1 className="mt-2 text-title-1">{rental.name}</h1>
          <p className="mt-2 text-callout text-label-secondary">{[rental.model, rental.location].filter(Boolean).join(" · ")}</p>
          {rental.description && <p className="mt-6 text-body text-label-secondary">{rental.description}</p>}

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="surface-card p-5"><p className="text-caption text-label-secondary">Seats</p><p className="mt-2 text-headline">{rental.seats}</p></div>
            <div className="surface-card p-5"><p className="text-caption text-label-secondary">Driver</p><p className="mt-2 text-headline">{rental.driverIncluded ? "Included" : "Self-drive"}</p></div>
            <div className="surface-card p-5"><p className="text-caption text-label-secondary">Availability</p><p className="mt-2 text-headline">{rental.available ? "Available" : "On request"}</p></div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="surface-card p-6">
            <p className="text-caption text-label-secondary">From</p>
            <p className="mt-1 text-title-2 tabular">{formatCurrency(rental.pricePerDay)} <span className="text-caption font-normal text-label-secondary">/ day</span></p>
            {rental.pricePerKm > 0 && <p className="mt-2 text-caption text-label-secondary tabular">{formatCurrency(rental.pricePerKm)} / km</p>}
            <p className="mt-4 text-callout text-label-secondary">Share your dates and pickup point. We’ll confirm the best option.</p>
            <div className="mt-6">
              <EnquiryTrigger variant="primary" size="lg" className="w-full" iconRight="RiArrowRightLine" context={{ interestedIn: "rental", interestedId: rental.slug, name: rental.name }}>
                Enquire now
              </EnquiryTrigger>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
