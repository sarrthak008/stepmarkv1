import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "@/styles/globals.css";
import { buildMetadata } from "@/lib/seo/metadata";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/jsonld";
import Script from "next/script";
import { JsonLd } from "@/components/seo/json-ld";
import { QueryProvider } from "@/components/providers/query-provider";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { ToastHost } from "@/components/ui/toast";
import { SearchPalette } from "@/components/layout/search-palette";
import { EnquirySheet } from "@/components/forms/enquiry-sheet";
import { DevPanel } from "@/components/dev/dev-panel";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  ...buildMetadata(),
  title: {
    default: buildMetadata().title as string,
    template: "%s | StepMark – Your Adventure Travel Partner",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0B0B" },
  ],
};

const themeScript = `
(function(){
  try {
    var key='stepmark-theme';
    var cookie=document.cookie.match(new RegExp('(?:^|; )'+key+'=([^;]*)'));
    var pref=localStorage.getItem(key)||(cookie&&cookie[1])||'system';
    var accent=localStorage.getItem('stepmark-accent')||'blue';
    var dark=pref==='dark'||(pref==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme=dark?'dark':'light';
    document.documentElement.dataset.accent=accent;
  } catch(e) {}
})();
`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <head>
        <JsonLd data={organizationJsonLd()} />
        <JsonLd data={websiteJsonLd()} />
      </head>
      <body suppressHydrationWarning>
        <Script id="stepmark-theme" strategy="beforeInteractive">
          {themeScript}
        </Script>
        <QueryProvider>
          <ThemeProvider>
            <SmoothScroll>
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[200] focus:rounded-sm focus:bg-label focus:px-4 focus:py-3 focus:text-bg"
              >
                Skip to content
              </a>
              {children}
              <SearchPalette />
              <EnquirySheet />
              <DevPanel />
              <ToastHost />
            </SmoothScroll>
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
