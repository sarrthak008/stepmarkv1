import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import { faqJsonLd } from "@/lib/seo/jsonld";
import { JsonLd } from "@/components/seo/json-ld";
import { Icon } from "@/components/ui/icon";

export const metadata: Metadata = buildMetadata({
  title: "FAQ",
  description: "Answers to common questions about StepMark trips, bookings, payments and safety.",
  path: "/faq",
});

const faqs = [
  { question: "How do I book a trip?", answer: "Pick a trip and send an enquiry with your preferred dates and group size. Our team confirms availability, pricing and next steps on call or WhatsApp." },
  { question: "Are itineraries shared before booking?", answer: "Yes. Every trip page includes a day-by-day itinerary, inclusions, exclusions and key details before you confirm." },
  { question: "Can you customise a trip?", answer: "Absolutely. We plan custom treks, tours, corporate outings and family trips based on your dates, budget and interests." },
  { question: "What payment methods do you accept?", answer: "Payment options are shared during confirmation. We provide a clear payment schedule and receipt for every booking." },
  { question: "Is my ID information safe?", answer: "ID details are collected only when required for permits, safety or insurance. They are handled securely and retained only as long as needed." },
];

export default function FaqPage() {
  return (
    <div className="section-padding">
      <JsonLd data={faqJsonLd(faqs)} />
      <div className="container-page max-w-[860px]">
        <p className="text-caption font-semibold uppercase tracking-[0.14em] text-label">FAQ</p>
        <h1 className="mt-3 text-title-1">Questions, answered.</h1>
        <p className="mt-3 text-callout text-label-secondary">The basics about planning and travelling with StepMark.</p>
        <div className="mt-10 flex flex-col gap-3">
          {faqs.map((faq) => (
            <details key={faq.question} className="surface-card group p-0">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-headline">
                {faq.question}
                <Icon name="RiAddLine" size={20} className="text-label-tertiary transition-transform group-open:rotate-45" />
              </summary>
              <div className="border-t border-separator px-5 py-4 text-callout text-label-secondary">{faq.answer}</div>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
