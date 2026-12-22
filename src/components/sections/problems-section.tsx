import { Lock, X } from "lucide-react";
import { content } from "@/content";
import { problemStatementsFixture } from "@/content/fixtures/problem-statements.fixture";
import { ProblemSet, type ProblemStatementT } from "@/content/schema";
import { ProblemDrawers } from "@/components/motion/problem-drawers";
import { TiltCard } from "@/components/motion/tilt-card";
import { ProblemsLocked } from "@/components/motion/problems-locked";
import { Section } from "@/components/ui/section";
import { Unconfirmed } from "@/components/ui/unconfirmed";
import { formatDateIN, formatTimeIN, problemsUnlocked } from "@/lib/time";

const { copy, links } = content;

/** Dev-only fixture switch (see the fixture file); production always uses content. */
const statements =
  process.env.NODE_ENV === "development" && process.env.NIRMAAN_FIXTURE_PS === "1"
    ? ProblemSet.parse(problemStatementsFixture)
    : content.problemStatements;

/*
 * D-023: statements reach the HTML only when the page is built after their
 * release time — otherwise view-source would leak them early. The clock here
 * gates inclusion at build time; it is never rendered (CONSTRAINTS: no
 * Date.now() in render output), and a rebuild at release flips it.
 */
const released = problemsUnlocked(statements.release, statements.items.length, new Date());

function Statement({ ps }: { ps: ProblemStatementT }) {
  return (
    <>
      <p className="font-body text-body-l text-pretty">{ps.statement}</p>
      {ps.deliverables.length > 0 && (
        <>
          <h4 className="mt-8 font-mono text-mono-s uppercase text-muted">{copy.problems.deliverablesTitle}</h4>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 font-body text-body marker:text-blueprint">
            {ps.deliverables.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

/** Released cards + one native <dialog> per statement (DESIGN §5.5). */
function ReleasedProblems({ items }: { items: ProblemStatementT[] }) {
  return (
    <ProblemDrawers>
      <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-ps-cards>
        {items.map((ps) => (
          <TiltCard
            as="li"
            key={ps.id}
            data-ps-card={ps.id}
            className="flex flex-col rounded-node border border-blueprint/25 bg-ink-2 p-6"
          >
            <p className="font-mono text-mono-s uppercase text-link">
              {ps.id} · {ps.domain}
            </p>
            <h3 className="mt-3 font-display text-h3 font-semibold text-balance">
              {/* With JS the whole card opens the drawer (stretched button). */}
              <button
                type="button"
                data-ps-open={`ps-dialog-${ps.id}`}
                aria-haspopup="dialog"
                className="text-left js:after:absolute js:after:inset-0 js:after:z-10 js:after:rounded-node"
              >
                {ps.title}
              </button>
            </h3>
            <p className="mt-3 font-body text-body text-muted">{ps.summary}</p>
            {ps.tags.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2" aria-label={ps.domain}>
                {ps.tags.map((t) => (
                  <li key={t} className="rounded-full border border-paper/15 px-2.5 py-0.5 font-mono text-mono-s">
                    {t}
                  </li>
                ))}
              </ul>
            )}
            <span aria-hidden="true" className="mt-auto pt-6 font-mono text-mono-s uppercase text-link no-js:hidden">
              {copy.problems.open} →
            </span>
            {/* No-JS: the dialogs can't open, so the statement unfolds in place. */}
            <details className="mt-6 js:hidden">
              <summary className="cursor-pointer font-mono text-mono-s uppercase text-link">{copy.problems.open}</summary>
              <div className="mt-4">
                <Statement ps={ps} />
              </div>
            </details>
          </TiltCard>
        ))}
      </ul>

      {items.map((ps) => (
        <dialog
          key={ps.id}
          id={`ps-dialog-${ps.id}`}
          aria-labelledby={`ps-dialog-${ps.id}-title`}
          data-ps-dialog={ps.id}
          className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-[min(36rem,100vw)] max-w-none overflow-y-auto border-l border-paper/10 bg-ink-2 p-0 text-text backdrop:bg-ink/70 max-md:inset-x-0 max-md:top-auto max-md:h-auto max-md:max-h-[85dvh] max-md:w-full max-md:rounded-t-card max-md:border-l-0 max-md:border-t"
        >
          <div className="p-6 md:p-10">
            <div className="flex items-start justify-between gap-6">
              <p className="font-mono text-mono-s uppercase text-link">
                {ps.id} · {ps.domain}
              </p>
              <button
                type="button"
                data-ps-close
                className="-m-2 rounded-full p-2 text-muted hover:text-text"
              >
                <X className="size-5" aria-hidden="true" />
                <span className="sr-only">{copy.problems.close}</span>
              </button>
            </div>
            <h3 id={`ps-dialog-${ps.id}-title`} className="mt-4 font-display text-h3 font-semibold text-balance">
              {ps.title}
            </h3>
            <div className="mt-6">
              <Statement ps={ps} />
            </div>
            <button
              type="button"
              data-ask-bot={`${copy.problems.askBot} ${ps.id}`}
              className="mt-10 rounded-full border border-paper/20 px-5 py-2.5 font-body text-body font-medium hover:border-paper/50"
            >
              {copy.problems.askBot} {ps.id}
            </button>
          </div>
        </dialog>
      ))}
    </ProblemDrawers>
  );
}

/** Decorative scramble placeholders: lengths only, never fake titles (CONSTRAINTS §3). */
const LOCKED_BARS = [14, 9, 17, 11, 13];

/**
 * Problem statements (DESIGN §5.5, PRD FR-4). Locked until a build after the
 * release time that has statements in content (D-023); then cards + drawers.
 */
export function ProblemsSection() {
  const release = statements.release;
  const locked = !released;

  return (
    <Section id="problems" surface="ink" node="problems" title={copy.problems.title}>
      {locked && (
        <>
          <p className="mt-6 max-w-2xl font-body text-body-l text-muted">{copy.problems.locked}</p>
          <p className="mt-3 font-mono text-mono-s uppercase text-link" data-unlock-time>
            {copy.problems.unlockingPrefix} {formatDateIN(release)} · {formatTimeIN(release)}
            <Unconfirmed show={release.unconfirmed} />
          </p>

          <div className="mt-12" aria-hidden="true">
            <ProblemsLocked>
              {/* Wires between the cards; paths are laid out client-side. */}
              <svg data-ps-wires className="pointer-events-none absolute inset-0 size-full overflow-visible">
                {LOCKED_BARS.slice(0, copy.problems.lockedSlots).map((_, i) => (
                  <path
                    key={i}
                    data-ps-wire={i}
                    fill="none"
                    stroke="var(--color-blueprint)"
                    strokeWidth="1.5"
                    className="opacity-40 transition-opacity duration-200"
                  />
                ))}
              </svg>
              <ul className="relative grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10" data-locked-cards>
                {LOCKED_BARS.slice(0, copy.problems.lockedSlots).map((len, i) => (
                  <li
                    key={i}
                    data-locked-card={i}
                    className="flex min-h-36 flex-col justify-between rounded-node border border-blueprint/25 bg-ink-2 p-5 transition-transform duration-200 ease-out motion-safe:hover:-translate-y-1"
                  >
                    <Lock className="size-5 text-queued" strokeWidth={1.5} />
                    <span className="overflow-hidden whitespace-nowrap font-mono text-body tracking-widest text-queued" data-scramble>
                      {"█".repeat(len)}
                    </span>
                  </li>
                ))}
              </ul>
            </ProblemsLocked>
          </div>

          <p className="mt-10 font-body text-body">
            <a
              href={links.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link underline underline-offset-4 hover:no-underline"
            >
              {copy.problems.nudge}
              <span className="sr-only"> {copy.a11y.newTab}</span>
            </a>
          </p>
        </>
      )}
      {released && <ReleasedProblems items={statements.items} />}
    </Section>
  );
}
