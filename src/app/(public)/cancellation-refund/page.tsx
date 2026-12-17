import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import { contact } from "@/config/contact.config";

export const metadata: Metadata = buildMetadata({ title: "Cancellation & refund", path: "/cancellation-refund" });

export default function CancellationRefundPage() {
  return (
    <div className="section-padding">
      <div className="container-page max-w-[860px]">
        <p className="text-caption font-semibold uppercase tracking-[0.14em] text-label">Legal</p>
        <h1 className="mt-3 text-title-1">Cancellation & refund</h1>
        <div className="prose-itinerary mt-8 flex flex-col gap-4 text-label-secondary">
          <p>Cancellation and refund terms depend on the trip, vendor and timing. The specific policy for your booking is shared at confirmation.</p>
          <h2>General guidelines</h2>
          <p>Early cancellations may be eligible for partial refunds after deducting booking and vendor charges. Last-minute cancellations and no-shows are typically non-refundable.</p>
          <h2>Trip changes by StepMark</h2>
          <p>If we cancel or significantly change a trip due to weather, safety or operational reasons, we’ll offer an alternative date, credit or refund as applicable.</p>
          <h2>How to request</h2>
          <p>To cancel or reschedule, contact us at {contact.email} or {contact.phone} with your booking reference.</p>
          <p className="text-footnote text-label-tertiary">This page is a general template. Confirm final refund rules with your lawyer and vendors.</p>
        </div>
      </div>
    </div>
  );
}
