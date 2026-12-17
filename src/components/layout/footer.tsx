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
  <footer className="bg-bg-secondary">
    <div className="container-page py-16">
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
                  className="grid size-10 place-items-center rounded-md bg-bg-tertiary text-label-secondary hover:text-label"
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
                    <Link href={link.href} className="text-caption text-label-secondary hover:text-label">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-12 flex flex-col gap-3 border-t border-separator pt-6 text-footnote text-label-tertiary md:flex-row md:items-center md:justify-between">
        <p>
          © {new Date().getFullYear()} {brand.name}. All rights reserved.
        </p>
        <p className="max-w-xl">{footerNote}</p>
      </div>
    </div>
  </footer>
);
