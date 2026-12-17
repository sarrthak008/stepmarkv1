import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import type { EnquiryInput } from "@/lib/validators/schemas";

export const metadata: Metadata = buildMetadata({
  title: "Plan a trip",
  description: "Send your travel plan to StepMark. We’ll help with trips, stays, cabs and custom itineraries.",
  path: "/enquiry",
});

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function EnquiryPage({ searchParams }: Props) {
  const sp = await searchParams;
  const interested = sp.interested;
  const interestedIn: EnquiryInput["interestedIn"] =
    interested === "trip" || interested === "stay" || interested === "rental" || interested === "custom"
      ? interested
      : "custom";

  return (
    <div className="section-padding">
      <div className="container-page max-w-[760px]">
        <p className="text-caption font-semibold uppercase tracking-[0.14em] text-label">Plan a trip</p>
        <h1 className="mt-3 text-title-1">Tell us what you have in mind.</h1>
        <p className="mt-3 mb-8 text-callout text-label-secondary">
          Share a few details and we’ll get back with options, availability and pricing.
        </p>
        <div className="surface-card p-6 md:p-8">
          <EnquiryForm defaults={{ interestedIn }} />
        </div>
      </div>
    </div>
  );
}
