import type { Metadata } from "next";
import { PageWire } from "@/components/motion/page-wire";
import { RegisterPill } from "@/components/motion/register-pill";
import { SectionSeams } from "@/components/motion/section-seams";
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

// Section order is fixed by PRD §5.
export default function Home() {
  return (
    <>
      <JsonLd data={eventJsonLd} />
      <SiteNav />
      <main id="main" tabIndex={-1} className="relative outline-none">
        <HeroSection />
        <TickerSection />
        <BriefSection />
        <ProblemsSection />
        <PipelineSection />
        <PrizesSection />
        <EligibilitySection />
        <PartnersSection />
        <VenueSection />
        <FaqSection />
        <FinalCtaSection />
        <PageWire />
        <SectionSeams />
      </main>
      <Footer />
      <RegisterPill
        href={links.register}
        target={dates.registrationClose.at}
        leftLabel={copy.pill.left}
        registerLabel={copy.pill.register}
        newTab={copy.a11y.newTab}
      />
    </>
  );
}
