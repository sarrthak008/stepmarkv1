"use client";

import { Sheet } from "@/components/ui/sheet";
import { useUiStore } from "@/store/ui.store";
import { EnquiryForm } from "./enquiry-form";

export const EnquirySheet = () => {
  const { enquiryOpen, closeEnquiry, enquiryContext } = useUiStore();
  return (
    <Sheet open={enquiryOpen} onClose={closeEnquiry} title="Plan your trip" side="right">
      <div className="pb-6">
        <p className="mb-6 text-callout text-label-secondary">
          Tell us a little about your plan. We&apos;ll call or WhatsApp you with options.
        </p>
        <EnquiryForm
          key={`${enquiryContext.interestedIn ?? "custom"}-${enquiryContext.interestedId ?? ""}`}
          defaults={{
            interestedIn: enquiryContext.interestedIn,
            interestedId: enquiryContext.interestedId,
            interestedLabel: enquiryContext.name,
          }}
        />
      </div>
    </Sheet>
  );
};
