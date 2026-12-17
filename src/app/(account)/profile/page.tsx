import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import { Icon } from "@/components/ui/icon";
import { EnquiryTrigger } from "@/components/forms/enquiry-trigger";

export const metadata: Metadata = buildMetadata({
  title: "Profile",
  description: "Your StepMark profile.",
  path: "/profile",
  noIndex: true,
});

export default function ProfilePage() {
  return (
    <div className="container-page">
      <p className="text-caption font-semibold uppercase tracking-[0.14em] text-label">Account</p>
      <h1 className="mt-3 text-title-1">Profile</h1>
      <p className="mt-3 text-callout text-label-secondary">Manage your details and preferences.</p>
      <div className="mt-10 surface-card flex flex-col items-center gap-4 p-12 text-center">
        <Icon name="RiUser3Line" size={32} className="text-label-tertiary" />
        <h2 className="text-headline">Sign-in coming soon</h2>
        <p className="max-w-sm text-callout text-label-secondary">We’re setting up accounts. Need help with a trip now?</p>
        <EnquiryTrigger variant="primary" iconRight="RiArrowRightLine">Contact us</EnquiryTrigger>
      </div>
    </div>
  );
}
