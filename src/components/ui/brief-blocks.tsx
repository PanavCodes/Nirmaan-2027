import { Fragment } from "react";
import { content } from "@/content";
import type { BriefBlockT, BriefRunT } from "@/content/schema";

function Runs({ runs }: { runs: BriefRunT[] }) {
  return runs.map((r, i) => {
    if (r.c)
      return (
        <code key={i} className="rounded bg-paper-2 px-1.5 py-0.5 font-mono text-[0.875em] break-words">
          {r.t}
        </code>
      );
    if (r.b) return <strong key={i} className="font-medium text-text">{r.t}</strong>;
    if (r.i) return <em key={i}>{r.t}</em>;
    return <Fragment key={i}>{r.t}</Fragment>;
  });
}

/** One section of a brief: paragraphs, lists, small headings and tables. */
export function BriefBlocks({ blocks, nested = false }: { blocks: BriefBlockT[]; nested?: boolean }) {
  return (
    <div className={nested ? "space-y-3" : "space-y-5"}>
      {blocks.map((block, i) => {
        switch (block.type) {
          case "h":
            return (
              <h3 key={i} className="pt-3 font-display text-body-l font-semibold">
                {block.text}
              </h3>
            );
          case "p":
            return (
              <p key={i} className="text-pretty">
                <Runs runs={block.runs} />
              </p>
            );
          case "ul":
            return (
              <ul key={i} className="list-disc space-y-2.5 pl-5 marker:text-blueprint">
                {block.items.map((item, k) => (
                  <li key={k} className="pl-1">
                    <BriefBlocks blocks={item} nested />
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i} className="space-y-4">
                {block.items.map((item, k) => (
                  <li key={k} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3">
                    {/* The list itself tells screen readers the number. */}
                    <span
                      aria-hidden="true"
                      className="flex size-8 items-center justify-center rounded-full border border-blueprint/40 font-mono text-mono-s text-link"
                    >
                      {k + 1}
                    </span>
                    <div className="pt-0.5">
                      <BriefBlocks blocks={item} nested />
                    </div>
                  </li>
                ))}
              </ol>
            );
          case "table":
            return (
              <div
                key={i}
                role="region"
                aria-label={`${content.copy.problemPage.scrollTable}: ${block.head.join(", ")}`}
                tabIndex={0}
                className="overflow-x-auto rounded-node border border-ink/15 bg-paper"
              >
                <table className="w-full min-w-[34rem] border-collapse text-left">
                  <thead>
                    <tr className="bg-paper-2">
                      {block.head.map((h) => (
                        <th key={h} scope="col" className="px-4 py-3 font-mono text-mono-s font-medium uppercase">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, r) => (
                      <tr key={r} className="border-t border-ink/10 align-top">
                        {row.map((cell, c) => (
                          <td key={c} className={c === 0 ? "px-4 py-3 font-medium" : "px-4 py-3"}>
                            <Runs runs={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
      })}
    </div>
  );
}
