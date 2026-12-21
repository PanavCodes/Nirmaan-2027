import assert from "node:assert/strict";
import { test } from "node:test";
import { tierScript } from "@/lib/device-tier";

type Env = { search?: string; reduce?: boolean; cores?: number; memory?: number; saveData?: boolean; width?: number };

/** Runs the serialised head script against a fake browser and returns html[data-tier]. */
function runHeadScript(env: Env, forced = "") {
  const dataset: Record<string, string> = {};
  const fake = {
    document: { documentElement: { dataset } },
    window: {
      location: { search: env.search ?? "" },
      matchMedia: (q: string) => ({ matches: q.includes("reduce") && env.reduce === true }),
      innerWidth: env.width ?? 1440,
    },
    navigator: { hardwareConcurrency: env.cores ?? 8, deviceMemory: env.memory, connection: { saveData: env.saveData } },
    URLSearchParams,
  };
  new Function("document", "window", "navigator", "URLSearchParams", tierScript(forced))(
    fake.document, fake.window, fake.navigator, fake.URLSearchParams,
  );
  return dataset.tier;
}

test("head script: capable desktop → full", () => assert.equal(runHeadScript({}), "full"));
test("head script: reduced motion wins over hardware", () => assert.equal(runHeadScript({ reduce: true }), "reduced"));
test("head script: low cores / memory / saveData / narrow → lite", () => {
  assert.equal(runHeadScript({ cores: 4 }), "lite");
  assert.equal(runHeadScript({ memory: 2 }), "lite");
  assert.equal(runHeadScript({ saveData: true }), "lite");
  assert.equal(runHeadScript({ width: 360 }), "lite");
});
test("head script: ?tier= and env overrides, invalid values ignored", () => {
  assert.equal(runHeadScript({ search: "?tier=lite", reduce: true }), "lite");
  assert.equal(runHeadScript({}, "reduced"), "reduced");
  assert.equal(runHeadScript({ search: "?tier=bogus" }), "full");
});
test("head script never throws (try/catch guard)", () => {
  assert.doesNotThrow(() => new Function("document", tierScript())(undefined));
});
