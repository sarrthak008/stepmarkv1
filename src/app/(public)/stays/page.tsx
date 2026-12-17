import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { buildMetadata } from "@/lib/seo/metadata";
import { getStays } from "@/services/stays.service";
import { Reveal } from "@/components/motion/reveal";
import { Icon } from "@/components/ui/icon";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = buildMetadata({
  title: "Stays",
  description: "Homestays, resorts, camps and farm stays curated by StepMark for your next getaway.",
  path: "/stays",
});

export default async function StaysPage() {
  const stays = await getStays();
  return (
    <div className="section-padding">
      <div className="container-page">
        <Reveal>
          <p className="text-caption font-semibold uppercase tracking-[0.14em] text-label">Stays</p>
          <h1 className="mt-3 text-title-1">Places to unwind</h1>
          <p className="mt-3 max-w-2xl text-callout text-label-secondary">
            Homestays, camps, villas and farm stays — picked for comfort and character.
          </p>
        </Reveal>
        <div className="mt-10">
          {stays.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {stays.map((stay) => {
                const price = stay.rooms[0]?.pricePerNight;
                return (
                  <Link key={stay.id} href={`/stays/${stay.slug}`} className="surface-card group overflow-hidden transition-[transform,box-shadow] hover:-translate-y-1 hover:shadow-2">
                    <div className="relative aspect-[4/3]">
                      <Image src={stay.images[0] ?? "/images/stay.jpg"} alt={stay.name} fill sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw" className="theme-image object-cover transition-transform duration-[600ms] group-hover:scale-[1.04]" />
                      <span className="chip absolute start-3 top-3 bg-[var(--nav-bg)] backdrop-blur">{stay.category}</span>
                    </div>
                    <div className="p-5">
                      <h2 className="text-headline">{stay.name}</h2>
                      <p className="mt-1 text-caption text-label-secondary">{stay.location}</p>
                      {price !== undefined && (
                        <p className="mt-4 text-headline tabular">{formatCurrency(price)} <span className="text-caption font-normal text-label-secondary">/ night</span></p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="surface-card flex flex-col items-center gap-4 p-12 text-center">
              <Icon name="RiHotelBedLine" size={32} className="text-label-tertiary" />
              <h2 className="text-headline">Stays coming soon</h2>
              <p className="max-w-sm text-callout text-label-secondary">We’re curating stays. Tell us where you want to go and we’ll find the right place.</p>
              <Link href="/enquiry" className="text-callout font-semibold text-label hover:underline">Enquire about a stay →</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
