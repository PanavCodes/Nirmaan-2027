import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { content } from "@/content";
import { brand } from "@/lib/brand";
import { eventJsonLd, seo } from "@/lib/seo";
import { resolveSiteUrl } from "@/lib/site-url";

test("brand constants match tokens.css", () => {
  const css = readFileSync("src/styles/tokens.css", "utf8");
  for (const [name, hex] of Object.entries(brand)) {
    assert.match(css, new RegExp(`--color-${name}: ${hex};`), name);
  }
});

test("site URL: explicit, then the host's production domain, then localhost", () => {
  assert.equal(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://a.example/ " }), "https://a.example");
  assert.equal(resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "b.vercel.app" }), "https://b.vercel.app");
  assert.equal(resolveSiteUrl({ CF_PAGES_URL: "https://1a2b3c.nirmaan.pages.dev" }), "https://nirmaan.pages.dev");
  assert.equal(resolveSiteUrl({ CF_PAGES_URL: "https://nirmaan.pages.dev" }), "https://nirmaan.pages.dev");
  assert.equal(resolveSiteUrl({ WORKERS_CI: "1" }), "https://sparc.nirmaan27.workers.dev");
  assert.equal(resolveSiteUrl({ WORKERS_CI: "1", NEXT_PUBLIC_SITE_URL: "https://a.example" }), "https://a.example");
  assert.equal(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "" }), "http://localhost:3000");
});

test("description comes from content and fits a search snippet", () => {
  assert.ok(seo.description.includes("30 Jan 2027"));
  assert.ok(seo.description.includes("₹20,000"));
  assert.ok(seo.description.length <= 170, String(seo.description.length));
});

test("Event JSON-LD never states an unconfirmed time as fact", () => {
  assert.equal(eventJsonLd.startDate, content.dates.round1Start.at);
  assert.equal(eventJsonLd.endDate, "2027-01-30");
  if (content.dates.registrationClose.unconfirmed) assert.equal(eventJsonLd.offers.validThrough, "2027-01-21");
});
