import type { Metadata, Viewport } from "next";
import "./globals.css";
import { generateOrganizationSchema } from "@/lib/enhancedStructuredData";
import BookingAnalytics from "@/components/BookingAnalytics";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import SimpleAnalytics from "@/components/SimpleAnalytics";
import MicrosoftClarity from "@/components/MicrosoftClarity";
import OpenAIPixel from "@/components/OpenAIPixel";
import MetaPixel from "@/components/MetaPixel";
import Footer from "@/components/Footer";
import PrivatePartyCTA from "@/components/PrivatePartyCTA";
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
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Color Cocktail Factory — Pottery & Creative Workshops in Chicago & Eugene"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Color Cocktail Factory — Creative Workshops",
    description: "Premium pottery, glass art & creative workshops in Chicago and Eugene",
    images: ["/og-image.jpg"]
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
    <html lang="en">
      <head>
        <meta name="theme-color" content="#1a1a2e" />
        <meta name="facebook-domain-verification" content="mebaogz44r6k4onum9zlhduwf5r41e" />
        <link rel="icon" href="/favicon.ico?v=20261006" sizes="16x16 32x32 48x48" />
        <link rel="icon" href="/favicon.png?v=20261006" type="image/png" sizes="64x64" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=20261006" sizes="180x180" />
        <link rel="describedby" href="/llms.txt" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = 'earthy';
                  var match = document.cookie.match(/(^| )theme=([^;]+)/);
                  if (match) theme = match[2];
                  var params = new URLSearchParams(window.location.search);
                  if (params.has('theme')) theme = params.get('theme');
                  document.documentElement.setAttribute('data-theme', theme);
                } catch(e) {}
              })();
            `
          }}
        />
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
        <MetaPixel />
        <OpenAIPixel /></>}
        {/* Skip to main content link for keyboard navigation */}
        <a 
          href="#main-content" 
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[9999] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-black focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          Skip to main content
        </a>
        {children}
        <HideOnDesignPreview><HideOnKids>
          <HomeChromeBoundary>
          <Footer />
          <PrivatePartyCTA variant="sticky" />
          </HomeChromeBoundary>
          <AskCCFWidget />
        </HideOnKids>
        <PrivacyPreferences />
        </HideOnDesignPreview>
      </body>
    </html>
  );
}
