import type { ReactNode } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { FloatingActions } from "@/components/layout/floating-actions";
import { SearchPalette } from "@/components/layout/search-palette";
import { EnquirySheet } from "@/components/forms/enquiry-sheet";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      <main id="main-content" className="section-padding">
        {children}
      </main>
      <Footer />
      <FloatingActions />
      <SearchPalette />
      <EnquirySheet />
    </>
  );
}
