import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/sections/footer";
import { ProblemBriefSection } from "@/components/sections/problem-brief-section";
import { ProblemHeroSection } from "@/components/sections/problem-hero-section";
import { ProblemSubmitSection } from "@/components/sections/problem-submit-section";
import { SiteNav } from "@/components/sections/site-nav";
import { content } from "@/content";
import { getBrief } from "@/content/briefs";
import { problemHref, releasedProblems } from "@/lib/problems";

/** One static page per released statement; any other address is the 404 page. */
export const dynamicParams = false;
export function generateStaticParams() {
  return releasedProblems.map(({ slug }) => ({ slug }));
}

const find = async (params: PageProps<"/problems/[slug]">["params"]) => {
  const { slug } = await params;
  return releasedProblems.find((p) => p.slug === slug) ?? notFound();
};

export async function generateMetadata({ params }: PageProps<"/problems/[slug]">): Promise<Metadata> {
  const ps = await find(params);
  const title = `${ps.id} ${ps.title} (${ps.company.name})`;
  const url = problemHref(ps.slug);
  return {
    title,
    description: ps.summary,
    alternates: { canonical: url },
    openGraph: { type: "article", url, siteName: content.event.name, title, description: ps.summary, locale: "en_IN" },
  };
}

export default async function ProblemPage({ params }: PageProps<"/problems/[slug]">) {
  const ps = await find(params);
  return (
    <>
      <SiteNav home="/" />
      <main id="main" tabIndex={-1} className="relative outline-none">
        <ProblemHeroSection ps={ps} total={releasedProblems.length} />
        <ProblemBriefSection brief={getBrief(ps.id)} />
        <ProblemSubmitSection others={releasedProblems.filter((p) => p !== ps)} />
      </main>
      <Footer />
    </>
  );
}
