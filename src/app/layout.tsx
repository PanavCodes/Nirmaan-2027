import type { Metadata } from "next";
import "@/styles/globals.css";

// Placeholder until T-26 builds metadata from @/content.
export const metadata: Metadata = {
  title: "Nirmaan '27",
};

// Runs before first paint so `js:` hidden states never flash visible-then-hidden.
const noJsSwap = `document.documentElement.classList.replace("no-js","js")`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the head script changes this class before React hydrates.
    <html lang="en" className="no-js" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: noJsSwap }} />
      </head>
      <body className="grain">{children}</body>
    </html>
  );
}
