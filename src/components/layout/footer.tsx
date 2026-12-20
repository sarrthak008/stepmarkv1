"use client";

import Link from "next/link";
import { brand } from "@/config/brand.config";
import { contact, whatsappLink } from "@/config/contact.config";
import { footerColumns, footerNote } from "@/config/footer.config";
import { formatPhoneForTel } from "@/lib/validators/phone";
import { Icon } from "@/components/ui/icon";
import { Logo } from "./logo";

const socialLabels: Record<keyof typeof brand.social, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  youtube: "YouTube",
  x: "X",
  linkedin: "LinkedIn",
};

export const Footer = () => (
  <footer className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#FFFFFF_0%,#FFFFFF_42%,#E3F1FB_68%,#BFDDF5_88%,#8DC5F0_100%)] [[data-theme=dark]_&]:bg-[linear-gradient(180deg,#000000_0%,#000000_42%,#07122A_72%,#0F2347_100%)]">
    {/* Soft blurry glows at the bottom (decorative) */}
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-64">
      <div className="absolute -bottom-20 left-[6%] h-56 w-80 rounded-full bg-white/60 blur-3xl [[data-theme=dark]_&]:bg-white/5" />
      <div className="absolute -bottom-24 right-[8%] h-64 w-96 rounded-full bg-[#5BA3E2]/30 blur-3xl [[data-theme=dark]_&]:bg-[#5BA3E2]/15" />
      <div className="absolute -bottom-16 left-1/2 h-44 w-96 -translate-x-1/2 rounded-full bg-[#F7DFC8]/45 blur-3xl [[data-theme=dark]_&]:bg-[#F7DFC8]/5" />
    </div>

    <div className="container-page relative py-16">
      <div className="grid gap-12 lg:grid-cols-[1.2fr_3fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-callout text-label-secondary">{brand.tagline}</p>
          <div className="mt-6 flex flex-col gap-2 text-caption text-label-secondary">
            <a href={formatPhoneForTel(contact.phone)} className="flex items-center gap-2 hover:text-label">
              <Icon name="RiPhoneLine" size={16} />
              {contact.phone}
            </a>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-label">
              <Icon name="RiWhatsappLine" size={16} />
              Chat on WhatsApp
            </a>
            <a href={`mailto:${contact.email}`} className="flex items-center gap-2 hover:text-label">
              <Icon name="RiMailLine" size={16} />
              {contact.email}
            </a>
          </div>
          <div className="mt-5 flex gap-2">
            {(Object.keys(brand.social) as (keyof typeof brand.social)[])
              .filter((key) => brand.social[key])
              .map((key) => (
                <a
                  key={key}
                  href={brand.social[key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={socialLabels[key]}
                  className="grid size-10 place-items-center rounded-md bg-bg-tertiary text-label-secondary transition-colors hover:text-label"
                >
                  <Icon name="RiLink" size={18} />
                </a>
              ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h2 className="mb-4 text-caption font-semibold text-label">{column.title}</h2>
              <ul className="flex flex-col gap-3">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    {link.href === "#developer" ? (
                      <button
                        type="button"
                        onClick={() => window.dispatchEvent(new Event("stepmark:open-dev-panel"))}
                        className="text-caption text-label-secondary hover:text-label"
                      >
                        {link.label}
                      </button>
                    ) : (
                      <Link href={link.href} className="text-caption text-label-secondary hover:text-label">
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar sits on the sky-blue part, so its text is a bit darker for contrast */}
      <div className="mt-12 flex flex-col gap-3 border-t border-[#2f495c]/15 pt-6 text-footnote text-[#2f495c] md:flex-row md:items-center md:justify-between [[data-theme=dark]_&]:border-white/10 [[data-theme=dark]_&]:text-label-tertiary">
        <p>
          © {new Date().getFullYear()} {brand.name}. All rights reserved.
        </p>
        <p className="max-w-xl">{footerNote}</p>
      </div>
    </div>
  </footer>
);