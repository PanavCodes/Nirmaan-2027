import { expect, test } from "@playwright/test";

/**
 * Mobile load budget (PRD §7: LCP ≤ 2.5s, CLS ≤ 0.05) under Lighthouse's mobile
 * profile: slow 4G + 4× CPU. Run alone (`pnpm test:perf`): parallel workers skew it.
 */
type Vitals = { fcp: number; lcp: number; lcpEl: string; cls: number; tbt: number };

test("mobile load: LCP, CLS and blocking time @perf", async ({ browser }) => {
  test.setTimeout(90_000);
  const runs: Vitals[] = [];
  for (let i = 0; i < 3; i++) {
    const ctx = await browser.newContext({
      viewport: { width: 412, height: 823 },
      deviceScaleFactor: 1.75,
      isMobile: true,
      hasTouch: true,
    });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: (1.6 * 1024 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8,
    });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.addInitScript(() => {
      const v = { fcp: 0, lcp: 0, lcpEl: "", cls: 0, tbt: 0 };
      (window as unknown as { __v: typeof v }).__v = v;
      const on = (type: string, cb: (e: PerformanceEntry) => void) =>
        new PerformanceObserver((l) => l.getEntries().forEach(cb)).observe({ type, buffered: true });
      on("paint", (e) => {
        if (e.name === "first-contentful-paint") v.fcp = e.startTime;
      });
      on("largest-contentful-paint", (e) => {
        v.lcp = e.startTime;
        const el = (e as PerformanceEntry & { element?: Element }).element;
        v.lcpEl = el ? `${el.tagName} ${el.textContent?.slice(0, 40)}` : "";
      });
      on("layout-shift", (e) => {
        const s = e as PerformanceEntry & { value: number; hadRecentInput: boolean };
        if (!s.hadRecentInput) v.cls += s.value;
      });
      on("longtask", (e) => {
        if (v.fcp && e.startTime > v.fcp) v.tbt += Math.max(0, e.duration - 50);
      });
    });
    await page.goto(`/${process.env.PERF_QUERY ?? ""}`, { waitUntil: "load" });
    await page.waitForTimeout(6000);
    runs.push(await page.evaluate(() => (window as unknown as { __v: Vitals }).__v));
    await ctx.close();
  }
  for (const r of runs) console.log(JSON.stringify(r, (_, x) => (typeof x === "number" ? Math.round(x * 1000) / 1000 : x)));
  const median = (k: "lcp" | "cls" | "tbt") => runs.map((r) => r[k]).sort((a, b) => a - b)[1];
  expect(median("lcp")).toBeLessThanOrEqual(2500);
  expect(median("cls")).toBeLessThanOrEqual(0.05);
});
