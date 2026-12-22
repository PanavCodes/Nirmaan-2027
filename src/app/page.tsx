import type { Metadata } from "next";
import { ChatLauncher } from "@/components/chat/chat-launcher";
import { PageWire } from "@/components/motion/page-wire";
import { RegisterPill } from "@/components/motion/register-pill";
import { SectionSeams } from "@/components/motion/section-seams";
import { StagedTier } from "@/components/providers/device-tier-provider";
import { BriefSection } from "@/components/sections/brief-section";
import { EligibilitySection } from "@/components/sections/eligibility-section";
import { FaqSection } from "@/components/sections/faq-section";
import { FinalCtaSection } from "@/components/sections/final-cta-section";
import { Footer } from "@/components/sections/footer";
import { HeroSection } from "@/components/sections/hero-section";
import { PartnersSection } from "@/components/sections/partners-section";
import { PipelineSection } from "@/components/sections/pipeline-section";
import { PrizesSection } from "@/components/sections/prizes-section";
import { ProblemsSection } from "@/components/sections/problems-section";
import { SiteNav } from "@/components/sections/site-nav";
import { TickerSection } from "@/components/sections/ticker-section";
import { VenueSection } from "@/components/sections/venue-section";
import { JsonLd } from "@/components/ui/json-ld";
import { content } from "@/content";
import { eventJsonLd, seo } from "@/lib/seo";

const { copy, dates, links } = content;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: content.event.name,
    title: seo.title,
    description: seo.description,
    locale: "en_IN",
  },
};

// Section order is fixed by PRD §5. Sections below the ticker set up their
// animations in stages (D-027), except the one that pins: a pin adds page height,
// so a nav click before it exists would land in the wrong place. PageWire and
// SectionSeams measure the sections, so they stay last.
export default function Home() {
  return (
    <>
      <JsonLd data={eventJsonLd} />
      <SiteNav />
      <main id="main" tabIndex={-1} className="relative outline-none">
        <HeroSection />
        <TickerSection />
        <BriefSection />
        <StagedTier>
          <ProblemsSection />
        </StagedTier>
        <PipelineSection />
        <StagedTier>
          <PrizesSection />
        </StagedTier>
        <StagedTier>
          <EligibilitySection />
        </StagedTier>
        <StagedTier>
          <PartnersSection />
        </StagedTier>
        <StagedTier>
          <VenueSection />
        </StagedTier>
        <StagedTier>
          <FaqSection />
        </StagedTier>
        <StagedTier>
          <FinalCtaSection />
        </StagedTier>
        <StagedTier>
          <PageWire />
        </StagedTier>
        <StagedTier>
          <SectionSeams />
        </StagedTier>
      </main>
      <StagedTier>
        <Footer />
      </StagedTier>
      <RegisterPill
        href={links.register}
        target={dates.registrationClose.at}
        leftLabel={copy.pill.left}
        registerLabel={copy.pill.register}
        newTab={copy.a11y.newTab}
      />
      <ChatLauncher
        label={copy.bot.launcher}
        copy={{
          name: copy.bot.name,
          online: copy.bot.online,
          greeting: copy.bot.greeting,
          placeholder: copy.bot.placeholder,
          send: copy.bot.send,
          close: copy.bot.close,
          typing: copy.bot.typing,
          chips: copy.bot.chips,
          disclaimer: copy.bot.disclaimer,
          rateLimited: copy.bot.rateLimited,
          resting: copy.bot.resting,
          you: copy.bot.you,
          bot: copy.bot.name,
          helpful: copy.bot.helpful,
          yes: copy.bot.helpfulYes,
          no: copy.bot.helpfulNo,
          newTab: copy.a11y.newTab,
        }}
      />
    </>
  );
}
