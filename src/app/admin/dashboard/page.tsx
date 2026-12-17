"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Icon } from "@/components/ui/icon";
import { adminNav } from "@/config/admin.config";

const descriptions: Record<string, string> = {
  "/admin/dashboard": "Overview, publishing health and setup checks.",
  "/admin/trips": "Trips, plans, batches and itineraries.",
  "/admin/stays": "Stays, rooms, amenities and photos.",
  "/admin/rentals": "Cars, cabs, pricing and availability.",
  "/admin/enquiries": "Traveller enquiries, notes and status updates.",
  "/admin/reviews": "Approve, reply to or remove reviews.",
  "/admin/gallery": "Reusable image library for all content.",
  "/admin/settings": "Site details, homepage sections and booking rules.",
};

type Diagnostic = {
  readable: boolean;
  error?: string;
  published?: { trips: number; stays: number; rentals: number };
};

export default function AdminDashboardPage() {
  const [diagnostic, setDiagnostic] = useState<Diagnostic | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const response = await fetch("/api/diagnostics");
        setDiagnostic((await response.json()) as Diagnostic);
      } catch {
        setDiagnostic({ readable: false, error: "Could not reach the diagnostics endpoint." });
      }
    })();
  }, []);

  return (
    <AdminShell
      title="Dashboard"
      subtitle="Manage the content that appears on the StepMark website."
    >
      {diagnostic && (
        <div className="surface-card mb-4 p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-md border border-separator bg-bg text-label">
              <Icon name={diagnostic.readable ? "RiCheckboxCircleLine" : "RiErrorWarningLine"} size={18} />
            </span>
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold text-label">
                {diagnostic.readable ? "Public content is readable" : "Public reads are blocked"}
              </h2>
              {diagnostic.readable ? (
                <p className="mt-1 text-[13px] leading-5 text-label-secondary">
                  Published on the website: {diagnostic.published?.trips ?? 0} trips, {diagnostic.published?.stays ?? 0} stays and {diagnostic.published?.rentals ?? 0} vehicles. Search uses the same published data.
                </p>
              ) : (
                <div className="mt-1 text-[13px] leading-5 text-label-secondary">
                  <p>{diagnostic.error}</p>
                  <p className="mt-2">
                    Open Firebase Console → Firestore Database → Rules, paste the contents of{" "}
                    <code className="rounded-sm bg-bg-tertiary px-1 py-0.5 text-label">firestore.rules</code> from the project, then publish. This is why new trips and search results are not visible.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {adminNav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="surface-card flex items-start gap-4 p-4 transition-colors hover:bg-bg-secondary"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-md border border-separator bg-bg text-label">
              <Icon name={item.icon} size={20} />
            </span>
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold text-label">{item.label}</h2>
              <p className="mt-1 text-[13px] leading-5 text-label-secondary">{descriptions[item.href] ?? ""}</p>
            </div>
          </Link>
        ))}
        <Link href="/" className="surface-card flex items-start gap-4 p-4 transition-colors hover:bg-bg-secondary">
          <span className="grid size-10 shrink-0 place-items-center rounded-md border border-separator bg-bg text-label">
            <Icon name="RiEyeLine" size={20} />
          </span>
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold text-label">View website</h2>
            <p className="mt-1 text-[13px] leading-5 text-label-secondary">See how published content looks to travellers.</p>
          </div>
        </Link>
      </div>

      <div className="surface-card mt-4 p-5">
        <h2 className="text-[15px] font-semibold text-label">Publishing</h2>
        <p className="mt-2 max-w-3xl text-[14px] leading-6 text-label-secondary">
          Content saved as <span className="font-medium text-label">Published</span> is written to Firestore and appears on the public site.
          Drafts stay hidden. Upload images to the gallery once and reuse them across trips, stays and vehicles.
        </p>
      </div>
    </AdminShell>
  );
}
