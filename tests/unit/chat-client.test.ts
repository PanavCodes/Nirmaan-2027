import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { faq } from "@/content/faq";
import { searchFaq } from "@/lib/chat/faq-fallback";
import { parseMarkdown, plainText, safeHref } from "@/lib/chat/markdown";

describe("FAQ fallback", () => {
  const top = (q: string) => searchFaq(q, faq)[0]?.id;

  test("finds the obvious question first", () => {
    assert.equal(top("registration fee?"), "registration-fee");
    assert.equal(top("how many people in a team"), "team-size");
    assert.equal(top("what do we submit for round 1"), "round-1-submission");
  });

  test("returns only matches, at most three, and something when nothing matches", () => {
    assert.ok(searchFaq("round 1 team finale prizes", faq).length <= 3);
    assert.equal(searchFaq("zzzz", faq).length, 3);
    assert.equal(searchFaq("", faq).length, 3);
  });
});

describe("chat markdown", () => {
  test("bold, dates, lists and links", () => {
    assert.deepEqual(parseMarkdown("On **Saturday**, 30 Jan 2027.\n- a\n- [b](https://x.in/y)"), [
      {
        type: "p",
        lines: [
          [
            { type: "text", text: "On " },
            { type: "bold", text: "Saturday" },
            { type: "text", text: ", " },
            { type: "date", text: "30 Jan 2027" },
            { type: "text", text: "." },
          ],
        ],
      },
      { type: "ul", items: [[{ type: "text", text: "a" }], [{ type: "link", text: "b", href: "https://x.in/y" }]] },
    ]);
  });

  test("bare links and emails, without the full stop", () => {
    const [block] = parseMarkdown("See https://unstop.com/a-b. Or a.b@c.com.");
    assert.ok(block?.type === "p");
    assert.deepEqual(
      block.lines[0]?.filter((p) => p.type === "link"),
      [
        { type: "link", text: "unstop.com/a-b", href: "https://unstop.com/a-b" },
        { type: "link", text: "a.b@c.com", href: "mailto:a.b@c.com" },
      ],
    );
  });

  test("refuses unsafe link targets", () => {
    for (const bad of ["javascript:alert(1)", "data:text/html,x", "http://x.in", "/local", "nonsense"]) {
      assert.equal(safeHref(bad), null, bad);
    }
    assert.equal(plainText("[tap](javascript:alert(1))").includes("tap"), true);
  });

  test("half-streamed markup stays readable", () => {
    assert.equal(plainText("**Bol"), "**Bol");
    assert.equal(plainText("[Reg](https://uns"), "[Reg](uns");
  });
});
