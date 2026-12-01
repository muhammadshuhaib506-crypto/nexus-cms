import { SiteImage } from "@/components/site/SiteImage";
import { Reveal } from "@/components/site/Reveal";
import { PageHero } from "@/components/site/PageHero";
import { CTASection } from "@/components/site/CTASection";
import { Seo } from "@/components/site/Seo";
import { PageLoading } from "@/components/site/PublicLayout";
import { usePage, usePublishedProjects, useTeam } from "@/lib/queries";
import type { PageContent } from "@/lib/types";

export default function Founder() {
  const { data: c, isLoading } = usePage<PageContent>("founder");
  const { data: team = [] } = useTeam();
  const { data: projects = [] } = usePublishedProjects();
  if (isLoading || !c) return <PageLoading />;
  const founder = team.find((m) => m.is_founder) ?? team[0];

  return (
    <main>
      <Seo title={c.seo_title} description={c.seo_description} image={c.hero_image} type="profile" />
      <PageHero image={c.hero_image} eyebrow={c.hero_eyebrow} title={c.hero_title} description={c.hero_description} />

      {founder && (
        <section className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-5">
              {founder.photo_url && (
                <div className="img-zoom mb-8 aspect-[4/5] max-w-sm">
                  <SiteImage src={founder.photo_url} alt={founder.name} className="h-full w-full object-cover" loading="lazy" />
                </div>
              )}
              <div className="border-l-2 border-earth pl-5">
                <p className="display-2 text-xl italic text-foreground">{founder.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{founder.designation}</p>
              </div>
            </Reveal>
            <Reveal delay={120} className="lg:col-span-7">
              <p className="eyebrow text-earth">{c.message_eyebrow}</p>
              <blockquote className="display-2 mt-5 text-2xl italic leading-snug text-foreground/90 md:text-3xl">{founder.message}</blockquote>
            </Reveal>
          </div>
        </section>
      )}

      {projects.length > 0 && (
        <section className="border-t border-border">
          <div className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8 md:py-24">
            <Reveal className="flex flex-wrap items-end justify-between gap-6">
              <h2 className="display-2 text-2xl text-foreground md:text-3xl">{c.highlights_heading}</h2>
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{c.highlights_label}</p>
            </Reveal>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {projects.slice(0, 3).map((p, i) => (
                <Reveal key={p.id} delay={i * 90}>
                  <div>
                    <div className="img-zoom aspect-[4/3]">
                      <SiteImage src={p.cover_image_url ?? undefined} alt={`${p.name} — ${p.category?.name ?? ""}`} className="h-full w-full object-cover" loading="lazy" decoding="async" />
                    </div>
                    <p className="eyebrow mt-4 text-earth">{p.category?.name}</p>
                    <h3 className="display-2 mt-2 text-xl text-foreground">{p.name}</h3>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <CTASection cta={c.cta} />
    </main>
  );
}
