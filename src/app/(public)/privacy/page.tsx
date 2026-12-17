import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import { brand } from "@/config/brand.config";
import { contact } from "@/config/contact.config";

export const metadata: Metadata = buildMetadata({ title: "Privacy policy", path: "/privacy" });

export default function PrivacyPage() {
  return (
    <div className="section-padding">
      <div className="container-page max-w-[860px]">
        <p className="text-caption font-semibold uppercase tracking-[0.14em] text-label">Legal</p>
        <h1 className="mt-3 text-title-1">Privacy policy</h1>
        <div className="prose-itinerary mt-8 flex flex-col gap-4 text-label-secondary">
          <p>{brand.name} collects only the information needed to plan and manage your trips, enquiries and bookings.</p>
          <h2>What we collect</h2>
          <p>Contact details you submit (name, phone, email), trip preferences, and booking details. ID data may be collected only when required for permits, safety or insurance.</p>
          <h2>How we use it</h2>
          <p>We use your information to respond to enquiries, confirm bookings, share trip updates and meet legal/safety requirements. We do not sell personal data.</p>
          <h2>ID data</h2>
          <p>Government ID details are handled securely, used only for the stated purpose, and retained only as long as required. Ask your lawyer to confirm the legal requirements for collecting ID in your jurisdiction.</p>
          <h2>Contact</h2>
          <p>For privacy requests, contact {contact.email}.</p>
          <p className="text-footnote text-label-tertiary">This page is a general template. Please have your lawyer review final privacy terms for your jurisdiction.</p>
        </div>
      </div>
    </div>
  );
}
