import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({ title: "Insurance", path: "/insurance" });

export default function InsurancePage() {
  return (
    <div className="section-padding">
      <div className="container-page max-w-[860px]">
        <p className="text-caption font-semibold uppercase tracking-[0.14em] text-label">Legal</p>
        <h1 className="mt-3 text-title-1">Insurance</h1>
        <div className="prose-itinerary mt-8 flex flex-col gap-4 text-label-secondary">
          <p>Some trips may include or require travel insurance. Coverage details, when applicable, are shared during booking.</p>
          <h2>What to check</h2>
          <p>Confirm coverage for adventure activities, medical emergencies, evacuation, delays and personal belongings. Carry your policy details during travel.</p>
          <h2>Recommendation</h2>
          <p>We recommend appropriate travel/accident insurance for treks, bike expeditions and high-altitude or remote travel.</p>
          <p className="text-footnote text-label-tertiary">This page is a general template. Confirm insurance requirements with your lawyer and insurer.</p>
        </div>
      </div>
    </div>
  );
}
