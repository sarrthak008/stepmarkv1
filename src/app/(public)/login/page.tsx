import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo/metadata";
import { Icon } from "@/components/ui/icon";
import { EnquiryTrigger } from "@/components/forms/enquiry-trigger";

export const metadata: Metadata = buildMetadata({
  title: "Sign in",
  description: "Sign in to manage your StepMark bookings, wishlist and profile.",
  path: "/login",
  noIndex: true,
});

export default function LoginPage() {
  return (
    <div className="section-padding">
      <div className="container-page max-w-[560px]">
        <div className="surface-card p-8 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-md bg-bg-tertiary text-label">
            <Icon name="RiUser3Line" size={28} />
          </span>
          <h1 className="mt-5 text-title-2">Sign in</h1>
          <p className="mt-3 text-callout text-label-secondary">
            Account sign-in is being set up. For now, you can plan a trip or check in with us on WhatsApp.
          </p>
          <div className="mt-6 flex flex-col items-center gap-3">
            <EnquiryTrigger variant="primary" iconRight="RiArrowRightLine">Plan a trip</EnquiryTrigger>
            <Link href="/" className="text-callout text-label hover:underline">Back to home</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
