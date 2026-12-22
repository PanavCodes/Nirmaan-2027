import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { content } from "@/content";
import { brand } from "@/lib/brand";
import { wordmark } from "@/lib/og-wordmark";
import { seo } from "@/lib/seo";
import { formatDateIN } from "@/lib/time";

export const alt = seo.imageAlt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const { copy, dates, event, partners } = content;
const MARK_W = 740;
const MARK_H = Math.round((MARK_W * wordmark.height) / wordmark.width);

/** Blueprint grid + a node graph above the title, running off the right edge, as one SVG backdrop. */
function backdrop() {
  const lines = (step: number, opacity: number) => {
    let d = "";
    for (let x = step; x < size.width; x += step) d += `M${x} 0V${size.height}`;
    for (let y = step; y < size.height; y += step) d += `M0 ${y}H${size.width}`;
    return `<path d="${d}" stroke="${brand.blueprint}" stroke-opacity="${opacity}"/>`;
  };
  const node = (x: number, y: number) =>
    `<rect x="${x - 17}" y="${y - 10}" width="34" height="20" rx="5" fill="${brand["ink-2"]}" stroke="${brand.blueprint}" stroke-width="2"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size.width}" height="${size.height}" fill="none">
    ${lines(24, 0.1)}${lines(120, 0.22)}
    <path d="M720 84C820 84 800 132 900 132S1000 60 1116 60S1130 150 1200 150" stroke="${brand.blueprint}" stroke-width="2.5"/>
    ${node(720, 84)}${node(900, 132)}${node(1116, 60)}
    <circle cx="1006" cy="97" r="18" fill="${brand.signal}" fill-opacity="0.25"/><circle cx="1006" cy="97" r="8" fill="${brand.signal}"/>
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/** Share image (DESIGN §6): ink, blueprint grid, NIRMAAN '27, dates, partner line. */
export default async function OpengraphImage() {
  const mono = await readFile(join(process.cwd(), "src/fonts/og/JetBrainsMono-Medium-latin.ttf"));
  const muted = brand["muted-on-ink"];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: brand.ink,
          color: brand.paper,
          fontFamily: "JetBrains Mono",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser */}
        <img src={backdrop()} alt="" width={size.width} height={size.height} style={{ position: "absolute", top: 0, left: 0 }} />
        <div style={{ display: "flex", fontSize: 24, letterSpacing: 2, color: muted }}>
          {copy.hero.eyebrow.toUpperCase()}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "flex-end" }}>
            <svg width={MARK_W} height={MARK_H} viewBox={wordmark.viewBox}>
              <path d={wordmark.d} fill={brand.paper} />
            </svg>
            <div style={{ display: "flex", marginLeft: 28, fontSize: 140, lineHeight: 1, color: brand.signal, marginBottom: -19 }}>
              {copy.hero.titleYear}
            </div>
          </div>
          <div style={{ display: "flex", marginTop: 44, fontSize: 36 }}>{event.tagline}</div>
          <div style={{ display: "flex", marginTop: 14, fontSize: 25, color: muted }}>{event.type}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20 }}>
          <div style={{ display: "flex" }}>
            {`${formatDateIN(dates.round1Start)} – ${formatDateIN(dates.finale)}`}
          </div>
          <div style={{ display: "flex", color: muted }}>{partners.map((p) => p.name).join(" · ")}</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "JetBrains Mono", data: mono, style: "normal", weight: 500 }] },
  );
}

/** A static export needs this said explicitly (D-033). */
export const dynamic = "force-static";
