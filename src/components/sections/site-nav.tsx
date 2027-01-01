import { Menu } from "lucide-react";
import { content } from "@/content";
import { MobileMenu } from "@/components/motion/mobile-menu";
import { NavBehaviour } from "@/components/motion/nav-behaviour";
import { NavLinks } from "@/components/motion/nav-links";
import { ButtonLink } from "@/components/ui/button-link";

const { copy, links } = content;

/**
 * Nav (DESIGN §5.1). Server shell + islands: NavBehaviour (solid-after-80px,
 * hide/show, progress wire), NavLinks (active underline), MobileMenu (overlay).
 * No-JS: solid bar and the <details> menu fallback. `home` is "/" on other pages,
 * where the section links lead back to the homepage.
 */
export function SiteNav({ home = "" }: { home?: "" | "/" }) {
  const navLinks = copy.nav.links.map((l) => ({ ...l, href: `${home}${l.href}` }));
  return (
    <header
      data-site-nav
      className="surface-ink fixed inset-x-0 top-0 z-50 border-b border-paper/10 bg-ink/80 backdrop-blur-md js:not-data-scrolled:border-transparent js:not-data-scrolled:bg-transparent js:not-data-scrolled:backdrop-blur-none"
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-10 focus:rounded-pill focus:bg-signal focus:px-4 focus:py-2 focus:text-ink"
      >
        {copy.nav.skip}
      </a>
      <nav className="mx-auto flex h-16 w-full max-w-site items-center justify-between gap-4 px-gutter-mobile md:px-gutter">
        <a
          href={home || "#top"}
          aria-label={copy.nav.home}
          className="whitespace-nowrap font-display text-body-l font-semibold tracking-tight md:text-h3"
        >
          {copy.hero.titleWord}
          <span className="text-accent"> {copy.hero.titleYear}</span>
        </a>

        <NavLinks links={navLinks} />

        <div className="flex items-center gap-2">
          {/* The chat itself is only on the homepage. */}
          {!home && (
            <span className="hidden lg:inline-flex">
              <ButtonLink href="#faq" variant="ghost" size="sm" data-open-bot="">
                {copy.hero.ctaBot}
              </ButtonLink>
            </span>
          )}
          <ButtonLink href={links.register} external size="sm" data-register="nav">
            {copy.nav.register}
          </ButtonLink>

          <MobileMenu links={navLinks} menuLabel={copy.nav.menu} closeLabel={copy.nav.close} />
          <details className="group relative md:hidden js:hidden" data-mobile-menu>
            <summary
              aria-label={copy.nav.menu}
              className="flex size-11 cursor-pointer list-none items-center justify-center rounded-pill border border-paper/20 [&::-webkit-details-marker]:hidden"
            >
              <Menu aria-hidden="true" className="size-5" strokeWidth={1.5} />
            </summary>
            <ul className="absolute right-0 top-14 w-56 rounded-card border border-paper/15 bg-ink-2 p-2 shadow-2xl">
              {navLinks.map((l, i) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="flex items-center gap-3 rounded-node px-3 py-3 font-body text-body-l hover:bg-paper/5"
                  >
                    <span aria-hidden="true" className="font-mono text-mono-s text-muted">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </nav>
      <NavBehaviour />
    </header>
  );
}
