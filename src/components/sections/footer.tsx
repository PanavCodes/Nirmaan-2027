import { ArrowUp } from "lucide-react";
import Image from "next/image";
import { content } from "@/content";
import { WordmarkReveal } from "@/components/motion/wordmark-reveal";
import { Container } from "@/components/ui/container";

const { copy, event, links } = content;

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
const linkCls = "text-link underline-offset-4 hover:underline";

/** Footer (DESIGN §5.13). */
export function Footer() {
  const candidates: { label: string; href: string | null }[] = [
    { label: copy.footer.instagram, href: links.instagram },
    { label: copy.footer.linkedin, href: links.linkedin },
    { label: copy.footer.discord, href: links.discord },
  ];
  const socials = candidates.flatMap((s) => (s.href ? [{ label: s.label, href: s.href }] : []));

  return (
    <footer className="surface-ink overflow-hidden border-t border-paper/10 pt-20" data-footer>
      <Container>
        <div className="grid gap-10 md:grid-cols-[2fr_1fr]">
          <div className="space-y-4 font-body text-body">
            <Image
              src={event.organiser.logo.src}
              width={event.organiser.logo.width}
              height={event.organiser.logo.height}
              alt={event.organiser.short}
              unoptimized
              className="h-auto w-32"
            />
            <p className="max-w-xl text-pretty">{copy.footer.organisedBy}</p>
            <p className="text-muted">
              {copy.footer.queriesLabel}{" "}
              <a href={`mailto:${links.email}`} className={linkCls}>
                {links.email}
              </a>
            </p>
          </div>
          <ul className="space-y-2 font-body text-body">
            <li>
              <a href={links.whatsapp} {...ext} className={linkCls}>
                {copy.faq.stuckWhatsapp}
                <span className="sr-only"> {copy.a11y.newTab}</span>
              </a>
            </li>
            <li>
              <a href={links.register} {...ext} className={linkCls} data-register="footer">
                {event.registrationPlatform}
                <span className="sr-only"> {copy.a11y.newTab}</span>
              </a>
            </li>
            {socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} {...ext} className={linkCls}>
                  {s.label}
                  <span className="sr-only"> {copy.a11y.newTab}</span>
                </a>
              </li>
            ))}
            <li>
              <a href="#top" className="inline-flex items-center gap-2 text-muted hover:text-text" data-back-to-top>
                <ArrowUp aria-hidden="true" className="size-4" strokeWidth={1.5} />
                {copy.footer.backToTop}
              </a>
            </li>
          </ul>
        </div>

        <div className="mt-16 flex flex-col justify-between gap-2 border-t border-paper/10 py-6 font-mono text-mono-s uppercase text-muted md:flex-row">
          <span>{copy.footer.titleBlock}</span>
          <span>{copy.footer.builtBy}</span>
        </div>
      </Container>

      {/* The fill (page colour) is painted over the stroke: it hides the font's
          overlapping inner outlines, which showed as boxes inside each A. */}
      <WordmarkReveal
        text={copy.footer.wordmark}
        className="select-none text-center font-display pb-[2vw] text-[17.5vw] font-bold leading-[0.9] tracking-[0.02em] whitespace-nowrap text-ink [-webkit-text-stroke:2px_var(--color-blueprint-on-ink)] [paint-order:stroke_fill]"
      />
    </footer>
  );
}
