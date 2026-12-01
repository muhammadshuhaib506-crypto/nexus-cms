import { SiteImage } from "@/components/site/SiteImage";
import { Reveal } from "@/components/site/Reveal";
import { PageHero } from "@/components/site/PageHero";
import { CTASection } from "@/components/site/CTASection";
import { Seo } from "@/components/site/Seo";
import { PageLoading } from "@/components/site/PublicLayout";
import { usePage, useStudio } from "@/lib/queries";
import type { PageContent } from "@/lib/types";

export default function Process() {
  const { data: c, isLoading } = usePage<PageContent>("process");
  const { data: studio } = useStudio();
  if (isLoading || !c) return <PageLoading />;
  return (
    <main>
      <Seo title={c.seo_title} description={c.seo_description} image={c.hero_image} />
      <PageHero image={c.hero_image} eyebrow={c.hero_eyebrow} title={c.hero_title} description={c.hero_description} />
      <section className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8 md:py-28">
        <ol className="grid gap-12 md:grid-cols-5 md:gap-6">
          {(studio?.process ?? []).map((s, i) => (
            <Reveal key={s.number + i} delay={i * 90}>
              <li className="relative">
                <div className="flex items-center gap-4 md:block">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-earth/50 bg-background font-display text-lg italic text-earth">{s.number}</span>
                  <div className="hidden h-px flex-1 bg-border md:absolute md:inset-x-0 md:top-7 md:-z-10 md:block" />
                </div>
                <h2 className="mt-5 text-sm font-semibold uppercase tracking-[0.12em] text-foreground md:mt-6">{s.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>
      <section className="bg-secondary">
        <div className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
            <Reveal>
              <p className="eyebrow text-earth">{c.expect_eyebrow}</p>
              <h2 className="display-2 mt-4 text-3xl text-foreground md:text-4xl">{c.expect_heading}</h2>
              <p className="mt-6 text-base leading-relaxed text-muted-foreground">{c.expect_body}</p>
            </Reveal>
            {c.expect_image && (
              <Reveal delay={120}>
                <div className="img-zoom aspect-[4/3]">
                  <SiteImage src={c.expect_image} alt="Design development — material and detail study" className="h-full w-full object-cover" loading="lazy" decoding="async" />
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </section>
      <CTASection cta={c.cta} />
    </main>
  );
}
