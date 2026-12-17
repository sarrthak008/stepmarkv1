import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({ title: "Booking policy", path: "/booking" });

export default function BookingPolicyPage() {
  return (
    <div className="section-padding">
      <div className="container-page max-w-[860px]">
        <p className="text-caption font-semibold uppercase tracking-[0.14em] text-label">Legal</p>
        <h1 className="mt-3 text-title-1">Booking policy</h1>
        <div className="prose-itinerary mt-8 flex flex-col gap-4 text-label-secondary">
          <p>Bookings are subject to availability and confirmation by the StepMark team.</p>
          <h2>Confirmation</h2>
          <p>After you send an enquiry or booking request, we confirm seats, dates, pricing and inclusions. Please review details carefully before paying.</p>
          <h2>Changes</h2>
          <p>Date or name changes may be possible depending on vendor rules and availability. Additional charges may apply.</p>
          <h2>Documents</h2>
          <p>Some trips require valid government ID, permits or medical declarations. You’ll be informed in advance when applicable.</p>
          <p className="text-footnote text-label-tertiary">This page is a general template. Have your lawyer confirm the final booking terms.</p>
        </div>
      </div>
    </div>
  );
}
