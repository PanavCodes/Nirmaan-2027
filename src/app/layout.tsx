import type { Metadata } from "next";
import { JetBrains_Mono, Tiro_Devanagari_Hindi } from "next/font/google";
import localFont from "next/font/local";
import { SmoothScrollProvider } from "@/components/motion/smooth-scroll-provider";
import { DeviceTierProvider } from "@/components/providers/device-tier-provider";
import { CustomCursor } from "@/components/motion/custom-cursor";
import { Preloader } from "@/components/motion/preloader";
import { content } from "@/content";
import { bootScript } from "@/lib/boot";
import { tierScript } from "@/lib/device-tier";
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

// Placeholder until T-26 builds metadata from @/content.
export const metadata: Metadata = {
  title: "Nirmaan '27",
};

// Runs before first paint so `js:` hidden states never flash visible-then-hidden.
// Pre-paint: JS flag + device tier, so islands can hide their intro states
// before first paint instead of flashing final → hidden → animated (D-020).
// Then the preloader gate, which reads the tier (DESIGN §4.6).
const headScript = `document.documentElement.classList.replace("no-js","js");${tierScript()}${bootScript()}`;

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
      </body>
    </html>
  );
}
