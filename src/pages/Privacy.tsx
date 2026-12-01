import { PageHero } from "@/components/site/PageHero";
import { Seo } from "@/components/site/Seo";
import { PageLoading } from "@/components/site/PublicLayout";
import { usePage } from "@/lib/queries";
import type { PageContent } from "@/lib/types";

export default function Privacy() {
  const { data: c, isLoading } = usePage<PageContent>("privacy");
  if (isLoading || !c) return <PageLoading />;
  return (
    <main>
      <Seo title={c.seo_title} description={c.seo_description} image={c.hero_image} />
      <PageHero image={c.hero_image} eyebrow={c.hero_eyebrow} title={c.hero_title} description={c.hero_description} />
      <section className="mx-auto w-full max-w-3xl px-5 py-16 md:px-8 md:py-24">
        {(c.sections ?? []).map((s: { title: string; body: string }, i: number) => (
          <div key={i} className="mt-10 first:mt-0">
            <h2 className="display-2 text-2xl text-foreground">{s.title}</h2>
            {String(s.body).split(/\n\s*\n/).map((p, k) => (
              <p key={k} className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">{p}</p>
            ))}
          </div>
        ))}
      </section>
    </main>
  );
}
