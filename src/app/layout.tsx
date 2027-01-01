import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Tiro_Devanagari_Hindi } from "next/font/google";
import localFont from "next/font/local";
import { SmoothScrollProvider } from "@/components/motion/smooth-scroll-provider";
import { DeviceTierProvider } from "@/components/providers/device-tier-provider";
import { CustomCursor } from "@/components/motion/custom-cursor";
import { Preloader } from "@/components/motion/preloader";
import { RegisterClicks } from "@/components/motion/register-clicks";
import { content } from "@/content";
import { bootScript } from "@/lib/boot";
import { brand } from "@/lib/brand";
import { tierScript } from "@/lib/device-tier";
import { seo } from "@/lib/seo";
import { siteUrl } from "@/lib/site-url";
import "@/styles/globals.css";

// Variable names must match the var() references in src/styles/tokens.css.
// Fontshare variable files: one request per family, smaller than two static weights (D-015).
const clashDisplay = localFont({
  src: "../fonts/ClashDisplay-Variable.woff2",
  weight: "200 700",
  display: "swap",
  variable: "--font-clash-display",
});

const generalSans = localFont({
  src: "../fonts/GeneralSans-Variable.woff2",
  weight: "200 700",
  display: "swap",
  variable: "--font-general-sans",
});

// Not preloaded (PRD: preload display + body only); fetched on first use.
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-jetbrains-mono",
});

const tiroDevanagari = Tiro_Devanagari_Hindi({
  weight: "400",
  subsets: ["devanagari"],
  display: "swap",
  preload: false,
  variable: "--font-tiro-devanagari",
});

const fontVars = [clashDisplay, generalSans, jetbrainsMono, tiroDevanagari]
  .map((font) => font.variable)
  .join(" ");

// Site-wide defaults; canonical and og:url live in page.tsx so the 404 page
// doesn't claim to be the homepage.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: seo.title, template: `%s · ${content.event.name}` },
  description: seo.description,
  applicationName: content.event.name,
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: brand.ink };

// Runs before first paint so `js:` hidden states never flash visible-then-hidden.
// Pre-paint: JS flag + device tier, so islands can hide their intro states
// before first paint instead of flashing final → hidden → animated (D-020).
// Then the preloader gate, which reads the tier (DESIGN §4.6).
const headScript = `document.documentElement.classList.replace("no-js","js");${tierScript()}${bootScript()}`;

// Public by design: it is in every page's HTML and can only send visits, not read them.
const cloudflareAnalyticsToken = "6f7466b8d70b4a1e8b0840999fad0753";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the head script changes this class before React hydrates.
    <html lang="en" className={`no-js ${fontVars}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      <body className="grain">
        <DeviceTierProvider>
          <SmoothScrollProvider>{children}</SmoothScrollProvider>
          <CustomCursor />
          <Preloader lines={content.copy.preloader} />
        </DeviceTierProvider>
        <RegisterClicks />
        {/* The script exists only on Vercel; elsewhere it would be a 404. */}
        {process.env.VERCEL && <Analytics />}
        {/* Visitor count on the live Worker only, so local runs and tests aren't counted (D-040). */}
        {process.env.WORKERS_CI === "1" && (
          <script
            type="module"
            defer // what a module does anyway; the lint rule wants it spelled out
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: cloudflareAnalyticsToken })}
          />
        )}
      </body>
    </html>
  );
}
