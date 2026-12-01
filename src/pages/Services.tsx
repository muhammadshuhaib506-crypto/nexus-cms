import { Link } from "react-router-dom";
import { SiteImage } from "@/components/site/SiteImage";
import { Reveal } from "@/components/site/Reveal";
import { PageHero } from "@/components/site/PageHero";
import { CTASection } from "@/components/site/CTASection";
import { Seo } from "@/components/site/Seo";
import { PageLoading } from "@/components/site/PublicLayout";
import { usePage, useServices, useSettings } from "@/lib/queries";
import type { PageContent } from "@/lib/types";

export default function Services() {
  const { data: c, isLoading } = usePage<PageContent>("services");
  const { data: services = [] } = useServices();
  const { data: settings } = useSettings();
  if (isLoading || !c) return <PageLoading />;
  return (
    <main>
      <Seo title={c.seo_title} description={c.seo_description} image={c.hero_image} />
      <PageHero image={c.hero_image} eyebrow={c.hero_eyebrow} title={c.hero_title} description={c.hero_description} />
      <section className="mx-auto w-full max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <div className="grid gap-12 md:grid-cols-2 lg:gap-x-16 lg:gap-y-20">
          {services.map((s, i) => (
            <Reveal key={s.id} delay={(i % 2) * 100}>
              <Link to="/contact" className="group block">
                <div className="img-zoom aspect-[16/10]">
                  <SiteImage src={s.image_url ?? undefined} alt={`${s.title} — ${settings?.site_name ?? ""}`} className="h-full w-full object-cover" loading="lazy" decoding="async" />
                </div>
                <div className="mt-6 flex items-start justify-between gap-6">
                  <div>
                    <span className="font-display text-sm italic text-earth">{String(i + 1).padStart(2, "0")}</span>
                    <h2 className="display-2 mt-2 text-2xl text-foreground md:text-3xl">{s.title}</h2>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">{s.description}</p>
                    <span className="link-line mt-5 inline-block w-fit text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-foreground">{c.link_label || "Discuss This Service"}</span>
                  </div>
                  <span className="mt-2 shrink-0 text-sm text-muted-foreground transition-transform duration-500 group-hover:translate-x-1 group-hover:text-earth">→</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
      <CTASection cta={c.cta} />
    </main>
  );
}
