import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import { contact } from "@/config/contact.config";

export const metadata: Metadata = buildMetadata({ title: "Payment policy", path: "/payment" });

export default function PaymentPage() {
  return (
    <div className="section-padding">
      <div className="container-page max-w-[860px]">
        <p className="text-caption font-semibold uppercase tracking-[0.14em] text-label">Legal</p>
        <h1 className="mt-3 text-title-1">Payment policy</h1>
        <div className="prose-itinerary mt-8 flex flex-col gap-4 text-label-secondary">
          <p>Payment schedules and methods are shared during booking confirmation. A booking is confirmed only after the required advance is received.</p>
          <h2>Accepted methods</h2>
          <p>We accept UPI/bank transfer and other methods shared by our team. Always pay to official StepMark accounts communicated by our team.</p>
          <h2>Receipts</h2>
          <p>You’ll receive a confirmation and payment acknowledgement for your records.</p>
          <h2>Questions</h2>
          <p>For payment help, contact {contact.email} or {contact.phone}.</p>
          <p className="text-footnote text-label-tertiary">This page is a general template. Have your lawyer confirm the final payment terms.</p>
        </div>
      </div>
    </div>
  );
}
