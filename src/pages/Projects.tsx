import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { SiteImage } from "@/components/site/SiteImage";
import { Reveal } from "@/components/site/Reveal";
import { PageHero } from "@/components/site/PageHero";
import { CTASection } from "@/components/site/CTASection";
import { Seo } from "@/components/site/Seo";
import { PageLoading } from "@/components/site/PublicLayout";
import { useCategories, usePage, usePublishedProjects } from "@/lib/queries";
import { cn, projectStatusLabel } from "@/lib/utils";
import type { PageContent } from "@/lib/types";

export default function Projects() {
  const { data: c, isLoading } = usePage<PageContent>("projects");
  const { data: projects = [], isLoading: loadingProjects } = usePublishedProjects();
  const { data: categories = [] } = useCategories();
  const [active, setActive] = useState<string | null>(null);
  const filtered = useMemo(() => (active ? projects.filter((p) => p.category_id === active) : projects), [active, projects]);
  if (isLoading || !c) return <PageLoading />;
  const labels = { completed: c.completed_label, study: c.study_label };

  return (
    <main>
      <Seo title={c.seo_title} description={c.seo_description} image={c.hero_image} />
      <PageHero image={c.hero_image} eyebrow={c.hero_eyebrow} title={c.hero_title} description={c.hero_description} />

      <section className="mx-auto w-full max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <Reveal>
          {c.intro_note && <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{c.intro_note}</p>}
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-y border-border py-5" role="tablist" aria-label="Filter projects by category">
            <FilterButton active={active === null} onClick={() => setActive(null)}>All</FilterButton>
            {categories.map((cat) => (
              <FilterButton key={cat.id} active={active === cat.id} onClick={() => setActive(cat.id)}>
                {cat.name}
              </FilterButton>
            ))}
          </div>
        </Reveal>

        {!loadingProjects && filtered.length === 0 && (
          <p className="mt-14 text-sm text-muted-foreground">No projects in this category yet.</p>
        )}

        <div className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-2">
          {filtered.map((p, i) => (
            <Reveal key={p.id} delay={(i % 2) * 100}>
              <Link to={`/projects/${p.slug}`} className="group block">
                <div className="img-zoom aspect-[16/11]">
                  <SiteImage src={p.cover_image_url ?? undefined} alt={`${p.name} — ${p.category?.name ?? ""}`} className="h-full w-full object-cover" loading="lazy" decoding="async" />
                </div>
                <div className="mt-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="eyebrow text-earth">{p.category?.name}</p>
                    <h2 className="display-2 mt-2 text-2xl text-foreground md:text-3xl">{p.name}</h2>
                    <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-earth">{projectStatusLabel(p.status, labels)}</p>
                    {p.status === "Design Study" && (
                      <>
                        <p className="mt-1 text-xs uppercase tracking-[0.15em] text-muted-foreground">
                          {[p.location, p.year].filter(Boolean).join(" · ")}
                        </p>
                        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">{p.summary}</p>
                      </>
                    )}
                  </div>
                  <span className="mt-2 shrink-0 text-sm text-muted-foreground transition-transform duration-500 group-hover:translate-x-1 group-hover:text-earth">→</span>
                </div>
                <span className="link-line mt-4 inline-block w-fit text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-foreground">View Project</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <CTASection cta={c.cta} />
    </main>
  );
}

function FilterButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" role="tab" aria-selected={active} onClick={onClick} className={cn("link-line text-[0.72rem] font-semibold uppercase tracking-[0.18em] transition-colors", active ? "is-active text-earth" : "text-foreground hover:text-earth")}>
      {children}
    </button>
  );
}
