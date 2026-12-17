"use client";

import { useEffect, useState } from "react";
import { contact, whatsappLink } from "@/config/contact.config";
import { formatPhoneForTel } from "@/lib/validators/phone";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

export const FloatingActions = () => {
  const [visible, setVisible] = useState(false);
  const [callOpen, setCallOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 300);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={cn(
        "fixed bottom-[max(20px,env(safe-area-inset-bottom))] end-5 z-40 flex flex-col items-end gap-3",
        "origin-bottom-right transition-[opacity,transform] duration-300",
        visible ? "scale-100 opacity-100" : "pointer-events-none scale-75 opacity-0",
      )}
    >
      {callOpen && (
        <div className="material-blur hidden max-w-60 rounded-md p-4 shadow-2 sm:block">
          <p className="text-caption text-label-secondary">{contact.workingHours}</p>
          <a href={formatPhoneForTel(contact.phone)} className="mt-2 block text-headline text-label">
            {contact.phone}
          </a>
        </div>
      )}
      <a
        href={whatsappLink()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="grid size-[52px] place-items-center rounded-md bg-surface-raised text-label shadow-2 transition-transform hover:scale-105"
      >
        <Icon name="RiWhatsappLine" size={24} />
      </a>
      <a
        href={formatPhoneForTel(contact.phone)}
        aria-label="Call StepMark"
        className="grid size-[52px] place-items-center rounded-md bg-surface-raised text-label shadow-2 transition-transform hover:scale-105 sm:hidden"
      >
        <Icon name="RiPhoneLine" size={24} />
      </a>
      <button
        type="button"
        onClick={() => setCallOpen((value) => !value)}
        aria-label="Show contact details"
        aria-expanded={callOpen}
        className="hidden size-[52px] place-items-center rounded-md bg-surface-raised text-label shadow-2 transition-transform hover:scale-105 sm:grid"
      >
        <Icon name="RiPhoneLine" size={24} />
      </button>
    </div>
  );
};
