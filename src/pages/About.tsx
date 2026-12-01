import { SiteImage } from "@/components/site/SiteImage";
import { Reveal } from "@/components/site/Reveal";
import { PageHero } from "@/components/site/PageHero";
import { CTASection } from "@/components/site/CTASection";
import { Seo } from "@/components/site/Seo";
import { PageLoading } from "@/components/site/PublicLayout";
import { useAwards, usePage, useStudio, useTeam } from "@/lib/queries";
import type { PageContent } from "@/lib/types";

export default function About() {
  const { data: c, isLoading } = usePage<PageContent>("about");
  const { data: studio } = useStudio();
  const { data: team = [] } = useTeam();
  const { data: awards = [] } = useAwards();
  if (isLoading || !c) return <PageLoading />;
  const members = team.filter((m) => !m.is_founder);
  const guideImages: string[] = c.guide_images ?? [];

  return (
    <main>
      <Seo title={c.seo_title} description={c.seo_description} image={c.hero_image} />
      <PageHero image={c.hero_image} eyebrow={c.hero_eyebrow} title={c.hero_title} description={c.hero_description} />

      <section className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8 md:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow text-earth">{c.studio_eyebrow}</p>
            <h2 className="display-2 mt-4 text-3xl text-foreground md:text-4xl">{c.studio_heading}</h2>
            <p className="mt-6 text-base leading-relaxed text-muted-foreground">{studio?.about_intro}</p>
            {c.studio_paragraph && <p className="mt-5 text-base leading-relaxed text-muted-foreground">{c.studio_paragraph}</p>}
          </Reveal>
          <Reveal delay={120} className="lg:col-span-5">
            <div className="img-zoom aspect-[4/5]">
              <SiteImage src={c.side_image} alt={c.side_image_alt ?? ""} className="h-full w-full object-cover" loading="lazy" decoding="async" />
            </div>
            {c.side_caption && <p className="mt-4 text-xs uppercase tracking-[0.18em] text-muted-foreground">{c.side_caption}</p>}
          </Reveal>
        </div>
      </section>

      <section className="bg-secondary">
        <div className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <div className="grid gap-x-12 gap-y-14 md:grid-cols-2">
            {(studio?.about_pillars ?? []).map((p, i) => (
              <Reveal key={p.title + i} delay={i * 80}>
                <div className="border-t border-foreground/20 pt-6">
                  <span className="font-display text-sm italic text-earth">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="display-2 mt-3 text-2xl text-foreground md:text-3xl">{p.title}</h3>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:text-base">{p.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8 md:py-28">
        <Reveal className="max-w-2xl">
          <p className="eyebrow text-earth">{c.guide_eyebrow}</p>
          <h2 className="display-2 mt-4 text-3xl text-foreground md:text-5xl">{c.guide_heading}</h2>
        </Reveal>
        <div className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {(studio?.philosophy ?? []).map((p, i) => (
            <Reveal key={p.title + i} delay={i * 70}>
              {guideImages[i] && (
                <div className="img-zoom mb-5 aspect-[16/10]">
                  <SiteImage src={guideImages[i]} alt={p.title} className="h-full w-full object-cover" loading="lazy" decoding="async" />
                </div>
              )}
              <h3 className="text-lg font-semibold text-foreground">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {members.length > 0 && (
        <section className="bg-secondary">
          <div className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8 md:py-28">
            <Reveal className="max-w-2xl">
              <p className="eyebrow text-earth">{c.team_eyebrow}</p>
              <h2 className="display-2 mt-4 text-3xl text-foreground md:text-5xl">{c.team_heading}</h2>
            </Reveal>
            <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
              {members.map((m, i) => (
                <Reveal key={m.id} delay={i * 70}>
                  {m.photo_url && (
                    <div className="img-zoom mb-5 aspect-[4/5]">
                      <SiteImage src={m.photo_url} alt={m.name} className="h-full w-full object-cover" loading="lazy" />
                    </div>
                  )}
                  <h3 className="display-2 text-xl text-foreground">{m.name}</h3>
                  <p className="mt-1 text-xs uppercase tracking-[0.15em] text-earth">{m.designation}</p>
                  {m.message && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{m.message}</p>}
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {awards.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <Reveal className="max-w-2xl">
            <p className="eyebrow text-earth">{c.awards_eyebrow}</p>
            <h2 className="display-2 mt-4 text-3xl text-foreground md:text-5xl">{c.awards_heading}</h2>
          </Reveal>
          <ul className="mt-12 divide-y divide-border border-y border-border">
            {awards.map((a) => (
              <li key={a.id} className="grid gap-2 py-6 md:grid-cols-12 md:gap-8">
                <span className="font-display text-lg italic text-earth md:col-span-2">{a.year}</span>
                <div className="md:col-span-10">
                  <h3 className="text-lg font-semibold text-foreground">{a.title}</h3>
                  {a.description && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{a.description}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <CTASection />
    </main>
  );
}
