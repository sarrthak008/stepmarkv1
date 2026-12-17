import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo/metadata";
import { Icon } from "@/components/ui/icon";

export const metadata: Metadata = buildMetadata({
  title: "My bookings",
  description: "View your StepMark bookings.",
  path: "/my-bookings",
  noIndex: true,
});

export default function MyBookingsPage() {
  return (
    <div className="container-page">
      <p className="text-caption font-semibold uppercase tracking-[0.14em] text-label">Account</p>
      <h1 className="mt-3 text-title-1">My bookings</h1>
      <p className="mt-3 text-callout text-label-secondary">Your confirmed trips and enquiries will appear here.</p>
      <div className="mt-10 surface-card flex flex-col items-center gap-4 p-12 text-center">
        <Icon name="RiCalendarCheckLine" size={32} className="text-label-tertiary" />
        <h2 className="text-headline">No bookings yet</h2>
        <p className="max-w-sm text-callout text-label-secondary">When you book a trip, the details will show up here.</p>
        <Link href="/trips" className="text-callout font-semibold text-label hover:underline">Find a trip →</Link>
      </div>
    </div>
  );
}
