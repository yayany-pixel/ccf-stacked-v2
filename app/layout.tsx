import type { Metadata, Viewport } from "next";
import "./globals.css";
import { plain, square } from "@/components/studio/fonts";
import SiteHeader from "@/components/studio/SiteHeader";
import { generateOrganizationSchema } from "@/lib/enhancedStructuredData";
import SiteClicks from "@/components/SiteClicks";
import BookingAnalytics from "@/components/BookingAnalytics";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import SimpleAnalytics from "@/components/SimpleAnalytics";
import MicrosoftClarity from "@/components/MicrosoftClarity";
import OpenAIPixel from "@/components/OpenAIPixel";
import MetaPixel from "@/components/MetaPixel";
import Footer from "@/components/Footer";
import AskCCFWidget from "@/components/askccf/AskCCFWidget";
import PrivacyPreferences from "@/components/PrivacyPreferences";
import { HideOnKids } from "@/components/kids/KidsChrome";
import HomeChromeBoundary, { HideOnDesignPreview } from "@/components/homepage/HomeChromeBoundary";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Zooming stays available; capped rather than disabled so pinch-zoom works.
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: {
    default: "Color Cocktail Factory — Premium Creative Workshops in Chicago & Eugene | Pottery, Glass Art & More",
    template: "%s | Color Cocktail Factory"
  },
  description:
    "Book unique, hands-on creative workshops in Chicago & Eugene. Expert-led pottery classes, wheel throwing, Turkish lamp making, glass fusion, mosaics, bonsai, candle making & more. Perfect for date nights, team building, birthdays, and bachelorette parties. Same-day availability. Beginner-friendly.",
  metadataBase: new URL("https://colorcocktailfactory.com"),
  openGraph: {
    title: "Color Cocktail Factory — Creative Workshops in Chicago & Eugene",
    description:
      "Join expert-led pottery, glass art, and creative workshops. Perfect for beginners, couples, and groups. Book your hands-on art experience today!",
    type: "website",
    siteName: "Color Cocktail Factory",
    locale: "en_US",
    images: [
      {
        url: "/images/brand/short-arms-share.png",
        width: 1200,
        height: 630,
        alt: "Two dinosaurs sharing one pottery wheel. Pottery classes, wobbly pots welcome."
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Color Cocktail Factory — Creative Workshops",
    description: "Premium pottery, glass art & creative workshops in Chicago and Eugene",
    images: ["/images/brand/short-arms-share.png"]
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1
    }
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const orgSchema = generateOrganizationSchema();
  const isPreview = process.env.CONTEXT === "deploy-preview" || process.env.CONTEXT === "branch-deploy";

  return (
    <html lang="en" data-theme="short-arms" className={`${square.variable} ${plain.variable}`}>
      <head>
        <meta name="msvalidate.01" content="4E1B1FCE1F72D7354602A175C578AF4A" />
        <meta name="theme-color" content="#ffc629" />
        <meta name="facebook-domain-verification" content="mebaogz44r6k4onum9zlhduwf5r41e" />
        <link rel="icon" href="/favicon.ico?v=20270101" sizes="16x16 32x32 48x48" />
        <link rel="icon" href="/favicon.png?v=20270101" type="image/png" sizes="64x64" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=20270101" sizes="180x180" />
        <link rel="describedby" href="/llms.txt" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){window.dataLayer.push(arguments);}
              gtag('consent', 'default', {
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
                analytics_storage: 'denied',
                wait_for_update: 500
              });
            `
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
      </head>
      <body>
        {!isPreview && <><GoogleAnalytics />
        <SimpleAnalytics />
        <MicrosoftClarity />
        <BookingAnalytics />
        <SiteClicks />
        <MetaPixel />
        <OpenAIPixel /></>}
        {/* Skip to main content link for keyboard navigation */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[9999] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-black focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          Skip to main content
        </a>
        <HideOnDesignPreview><HideOnKids><HomeChromeBoundary><SiteHeader /></HomeChromeBoundary></HideOnKids></HideOnDesignPreview>
        {children}
        <HideOnDesignPreview><HideOnKids>
          <HomeChromeBoundary>
          <Footer />
          </HomeChromeBoundary>
        </HideOnKids>
        <AskCCFWidget />
        <PrivacyPreferences />
        </HideOnDesignPreview>
      </body>
    </html>
  );
}
