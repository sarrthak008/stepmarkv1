import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import { contact, whatsappLink } from "@/config/contact.config";
import { formatPhoneForTel } from "@/lib/validators/phone";
import { Icon } from "@/components/ui/icon";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = buildMetadata({
  title: "Contact",
  description: "Contact StepMark for trip planning, bookings, stays and cab rentals. Call, WhatsApp or send an enquiry.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="section-padding">
      <div className="container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <Reveal>
          <p className="text-caption font-semibold uppercase tracking-[0.14em] text-label">Contact</p>
          <h1 className="mt-3 text-title-1">Let’s plan your trip.</h1>
          <p className="mt-4 max-w-md text-body text-label-secondary">
            Tell us where you want to go. We’ll help with itineraries, dates, stays and transport.
          </p>

          <div className="mt-8 flex flex-col gap-4">
            <a href={formatPhoneForTel(contact.phone)} className="surface-card flex items-center gap-4 p-5 hover:shadow-2">
              <span className="grid size-11 place-items-center rounded-md bg-bg-tertiary text-label"><Icon name="RiPhoneLine" size={20} /></span>
              <span>
                <span className="block text-caption text-label-secondary">Call</span>
                <span className="text-headline">{contact.phone}</span>
              </span>
            </a>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="surface-card flex items-center gap-4 p-5 hover:shadow-2">
              <span className="grid size-11 place-items-center rounded-md bg-bg-tertiary text-label"><Icon name="RiWhatsappLine" size={20} /></span>
              <span>
                <span className="block text-caption text-label-secondary">WhatsApp</span>
                <span className="text-headline">Chat with us</span>
              </span>
            </a>
            <a href={`mailto:${contact.email}`} className="surface-card flex items-center gap-4 p-5 hover:shadow-2">
              <span className="grid size-11 place-items-center rounded-md bg-bg-tertiary text-label"><Icon name="RiMailLine" size={20} /></span>
              <span>
                <span className="block text-caption text-label-secondary">Email</span>
                <span className="text-headline">{contact.email}</span>
              </span>
            </a>
            <div className="surface-card flex items-center gap-4 p-5">
              <span className="grid size-11 place-items-center rounded-md bg-bg-tertiary text-label-secondary"><Icon name="RiMapPin2Line" size={20} /></span>
              <span>
                <span className="block text-caption text-label-secondary">Office</span>
                <span className="text-callout text-label">{contact.address}</span>
                <span className="mt-1 block text-caption text-label-tertiary">{contact.workingHours}</span>
              </span>
            </div>
          </div>
        </Reveal>

        <div className="surface-card p-6 md:p-8">
          <h2 className="text-title-3">Send an enquiry</h2>
          <p className="mt-2 mb-6 text-callout text-label-secondary">We usually reply within one working day.</p>
          <EnquiryForm defaults={{ interestedIn: "custom" }} />
        </div>
      </div>
    </div>
  );
}
