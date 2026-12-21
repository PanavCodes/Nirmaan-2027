import type { Metadata } from "next";
import "./globals.css";

// Placeholder until T-26 builds metadata from @/content.
export const metadata: Metadata = {
  title: "Nirmaan '27",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
