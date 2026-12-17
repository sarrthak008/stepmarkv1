import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { buildMetadata } from "@/lib/seo/metadata";
import { getRentals } from "@/services/rentals.service";
import { Reveal } from "@/components/motion/reveal";
import { Icon } from "@/components/ui/icon";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = buildMetadata({
  title: "Cars & cabs",
  description: "Self-drive cars, cabs, tempo travellers and bikes for your trips. Book with StepMark.",
  path: "/rentals",
});

export default async function RentalsPage() {
  const rentals = await getRentals();
  return (
    <div className="section-padding">
      <div className="container-page">
        <Reveal>
          <p className="text-caption font-semibold uppercase tracking-[0.14em] text-label">Cars & cabs</p>
          <h1 className="mt-3 text-title-1">Wheels for every plan</h1>
          <p className="mt-3 max-w-2xl text-callout text-label-secondary">
            Self-drive cars, chauffeur cabs, tempo travellers and bikes — reliable rides for the road ahead.
          </p>
        </Reveal>
        <div className="mt-10">
          {rentals.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rentals.map((rental) => (
                <Link key={rental.id} href={`/rentals/${rental.slug}`} className="surface-card group overflow-hidden transition-[transform,box-shadow] hover:-translate-y-1 hover:shadow-2">
                  <div className="relative aspect-[4/3]">
                    <Image src={rental.images[0] ?? "/images/rental.jpg"} alt={rental.name} fill sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw" className="theme-image object-cover transition-transform duration-[600ms] group-hover:scale-[1.04]" />
                    <span className="chip absolute start-3 top-3 bg-[var(--nav-bg)] backdrop-blur">{rental.category}</span>
                  </div>
                  <div className="p-5">
                    <h2 className="text-headline">{rental.name}</h2>
                    <p className="mt-1 text-caption text-label-secondary">{[rental.model, rental.location].filter(Boolean).join(" · ")}</p>
                    <div className="mt-4 flex items-end justify-between gap-3">
                      <p className="text-headline tabular">
                        {formatCurrency(rental.pricePerDay)} <span className="text-caption font-normal text-label-secondary">/ day</span>
                      </p>
                      <span className="text-caption text-label-secondary">{rental.seats} seats</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="surface-card flex flex-col items-center gap-4 p-12 text-center">
              <Icon name="RiCarLine" size={32} className="text-label-tertiary" />
              <h2 className="text-headline">Rentals coming soon</h2>
              <p className="max-w-sm text-callout text-label-secondary">Tell us your route and dates — we’ll arrange the right vehicle.</p>
              <Link href="/enquiry" className="text-callout font-semibold text-label hover:underline">Enquire about a cab →</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
