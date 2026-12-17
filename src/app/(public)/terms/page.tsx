import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import { brand } from "@/config/brand.config";
import { contact } from "@/config/contact.config";

export const metadata: Metadata = buildMetadata({ title: "Terms & conditions", path: "/terms" });

export default function TermsPage() {
  return (
    <div className="section-padding">
      <div className="container-page max-w-[860px]">
        <p className="text-caption font-semibold uppercase tracking-[0.14em] text-label">Legal</p>
        <h1 className="mt-3 text-title-1">Terms & conditions</h1>
        <div className="prose-itinerary mt-8 flex flex-col gap-4 text-label-secondary">
          <p>By using {brand.name} and booking our services, you agree to these terms. Please read them carefully before making a booking.</p>
          <h2>Bookings</h2>
          <p>Bookings are confirmed only after you receive confirmation from our team. Itineraries, prices and availability may change due to weather, permits, local conditions or supplier changes.</p>
          <h2>Traveller responsibilities</h2>
          <p>Travellers must provide accurate information, carry valid ID where required, follow guide instructions and respect local laws and environments.</p>
          <h2>Liability</h2>
          <p>Adventure travel involves inherent risks. {brand.name} takes reasonable safety measures but cannot be responsible for events beyond our control, including weather, natural events, delays or third-party actions.</p>
          <h2>Contact</h2>
          <p>For questions, contact us at {contact.email} or {contact.phone}.</p>
          <p className="text-footnote text-label-tertiary">This page is a general template. Please have your lawyer review final terms for your jurisdiction and business model.</p>
        </div>
      </div>
    </div>
  );
}
