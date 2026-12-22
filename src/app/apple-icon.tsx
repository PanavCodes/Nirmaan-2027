import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { brand } from "@/lib/brand";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon: the favicon's node glyph as PNG (iOS ignores SVG icons and rounds corners itself). */
export default async function AppleIcon() {
  const icon = await readFile(join(process.cwd(), "src/app/icon.svg"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: brand.ink }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser */}
        <img src={`data:image/svg+xml;base64,${icon.toString("base64")}`} alt="" width={180} height={180} />
      </div>
    ),
    size,
  );
}

/** A static export needs this said explicitly (D-033). */
export const dynamic = "force-static";
