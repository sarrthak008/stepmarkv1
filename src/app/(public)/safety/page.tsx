import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({ title: "Safety guidelines", path: "/safety" });

export default function SafetyPage() {
  return (
    <div className="section-padding">
      <div className="container-page max-w-[860px]">
        <p className="text-caption font-semibold uppercase tracking-[0.14em] text-label">Legal</p>
        <h1 className="mt-3 text-title-1">Safety guidelines</h1>
        <div className="prose-itinerary mt-8 flex flex-col gap-4 text-label-secondary">
          <p>Your safety comes first. Follow guide instructions and the trip briefing at all times.</p>
          <h2>Before the trip</h2>
          <p>Share accurate health information, carry required medication, and pack the recommended gear. Check fitness requirements for treks and rides.</p>
          <h2>During the trip</h2>
          <p>Stay with the group, respect local rules and nature, and avoid risky behaviour. Weather and terrain can change quickly.</p>
          <h2>Emergency</h2>
          <p>In case of emergency, inform the trip lead immediately. Emergency contact details are shared with confirmed travellers.</p>
        </div>
      </div>
    </div>
  );
}
