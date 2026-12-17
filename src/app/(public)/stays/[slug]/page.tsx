import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { buildMetadata } from "@/lib/seo/metadata";
import { getStayBySlug } from "@/services/stays.service";
import { formatCurrency } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { EnquiryTrigger } from "@/components/forms/enquiry-trigger";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const stay = await getStayBySlug(slug);
  if (!stay) return buildMetadata({ title: "Stay not found", path: `/stays/${slug}`, noIndex: true });
  return buildMetadata({
    title: stay.seo.title || stay.name,
    description: stay.seo.description || stay.summary,
    path: `/stays/${stay.slug}`,
    image: stay.seo.ogImage || stay.images[0],
  });
}

export default async function StayDetailPage({ params }: Props) {
  const { slug } = await params;
  const stay = await getStayBySlug(slug);
  if (!stay) notFound();
  const price = stay.rooms[0]?.pricePerNight;

  return (
    <div className="section-padding">
      <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div>
          <div className="relative aspect-[16/9] overflow-hidden rounded-md bg-bg-tertiary">
            <Image src={stay.images[0] ?? "/images/stay.jpg"} alt={stay.name} fill priority sizes="(max-width:1024px) 100vw, 70vw" className="object-cover" />
          </div>
          <p className="mt-6 text-caption font-semibold uppercase tracking-[0.14em] text-label">{stay.category}</p>
          <h1 className="mt-2 text-title-1">{stay.name}</h1>
          <p className="mt-2 flex items-center gap-2 text-callout text-label-secondary"><Icon name="RiMapPin2Line" size={18} />{stay.location}</p>
          <p className="mt-6 text-body text-label-secondary">{stay.summary || stay.description}</p>

          {stay.amenities.length > 0 && (
            <section className="mt-10" aria-labelledby="amenities-title">
              <h2 id="amenities-title" className="text-title-3">Amenities</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {stay.amenities.map((a) => <li key={a} className="chip">{a}</li>)}
              </ul>
            </section>
          )}

          {stay.rooms.length > 0 && (
            <section className="mt-10" aria-labelledby="rooms-title">
              <h2 id="rooms-title" className="text-title-3">Rooms</h2>
              <div className="mt-4 flex flex-col gap-3">
                {stay.rooms.map((room) => (
                  <div key={room.id} className="surface-card flex items-center justify-between gap-4 p-5">
                    <div>
                      <p className="text-headline">{room.type}</p>
                      <p className="text-caption text-label-secondary">Up to {room.capacity} guests</p>
                    </div>
                    <p className="text-headline tabular">{formatCurrency(room.pricePerNight)}<span className="text-caption font-normal text-label-secondary">/night</span></p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="surface-card p-6">
            {price !== undefined && (
              <>
                <p className="text-caption text-label-secondary">From</p>
                <p className="mt-1 text-title-2 tabular">{formatCurrency(price)} <span className="text-caption font-normal text-label-secondary">/ night</span></p>
              </>
            )}
            <p className="mt-4 text-callout text-label-secondary">Tell us your dates and group size. We’ll confirm availability.</p>
            <div className="mt-6">
              <EnquiryTrigger variant="primary" size="lg" className="w-full" iconRight="RiArrowRightLine" context={{ interestedIn: "stay", interestedId: stay.slug, name: stay.name }}>
                Enquire now
              </EnquiryTrigger>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
