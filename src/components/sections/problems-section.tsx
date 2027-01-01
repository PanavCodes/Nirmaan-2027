import { Lock } from "lucide-react";
import { content } from "@/content";
import { ProblemsLocked } from "@/components/motion/problems-locked";
import { ProblemCard } from "@/components/ui/problem-card";
import { Section } from "@/components/ui/section";
import { Unconfirmed } from "@/components/ui/unconfirmed";
import { releasedProblems } from "@/lib/problems";
import { formatDateIN, formatTimeIN } from "@/lib/time";

const { copy, links } = content;

/** Decorative scramble placeholders: lengths only, never fake titles (CONSTRAINTS §3). */
const LOCKED_BARS = [14, 9, 17, 11, 13];

/**
 * Problem statements (DESIGN §5.5, PRD FR-4). Locked until a build after the
 * release time that has statements in content (D-023); then cards that
 * open each statement's own page in a new tab.
 */
export function ProblemsSection() {
  const { release } = content.problemStatements;
  const locked = releasedProblems.length === 0;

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
      {!locked && (
        <>
          <p className="mt-6 max-w-2xl font-body text-body-l text-muted">{copy.problems.releasedIntro}</p>
          <ul className="mt-12 grid gap-6 md:grid-cols-2" data-ps-cards>
            {releasedProblems.map((ps) => (
              <ProblemCard key={ps.id} ps={ps} newTab />
            ))}
          </ul>
        </>
      )}
    </Section>
  );
}
