import { PageWire } from "@/components/motion/page-wire";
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

// Section order is fixed by PRD §5.
export default function Home() {
  return (
    <>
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
      </main>
      <Footer />
    </>
  );
}
