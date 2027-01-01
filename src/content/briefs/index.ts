import { z } from "zod";
import { Brief, type BriefT } from "../schema";
import ps01 from "./ps-01.json";
import ps02 from "./ps-02.json";
import ps03 from "./ps-03.json";
import ps04 from "./ps-04.json";

/**
 * The full briefs, for the problem statement pages only. Kept out of `content`
 * so the homepage and NirmaanBot don't carry their weight.
 */
const briefs = z.array(Brief).parse([ps01, ps02, ps03, ps04]);

export function getBrief(id: string): BriefT {
  const brief = briefs.find((b) => b.id === id);
  if (!brief) throw new Error(`No brief for ${id}`);
  return brief;
}
