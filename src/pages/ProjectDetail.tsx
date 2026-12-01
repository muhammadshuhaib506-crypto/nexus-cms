import { Link, useParams } from "react-router-dom";
import { SiteImage } from "@/components/site/SiteImage";
import { Reveal } from "@/components/site/Reveal";
import { CTASection } from "@/components/site/CTASection";
import { Seo } from "@/components/site/Seo";
import { PageLoading } from "@/components/site/PublicLayout";
import { usePage, useProject, usePublishedProjects, useSettings } from "@/lib/queries";
import { projectStatusLabel } from "@/lib/utils";
import type { PageContent } from "@/lib/types";
import NotFound from "./NotFound";

export default function ProjectDetail() {
  const { slug } = useParams();
  const { data: project, isLoading } = useProject(slug);
  const { data: all = [] } = usePublishedProjects();
  const { data: c } = usePage<PageContent>("projects");
  const { data: settings } = useSettings();

  if (isLoading) return <PageLoading />;
  if (!project) return <NotFound />;

  const gallery = project.images ?? [];
  const interiorImage = gallery[0];
  const related = all.filter((p) => p.id !== project.id).slice(0, 3);
  const labels = { completed: c?.completed_label, study: c?.study_label };
  const completion = project.completion_date ? new Date(project.completion_date).toLocaleDateString("en-IN", { month: "long", year: "numeric" }) : null;

  return (
    <main>
      <Seo title={`${project.name} — ${settings?.site_name ?? ""}`} description={project.summary} image={project.cover_image_url} type="article" />
      <section className="relative flex min-h-[70vh] items-end overflow-hidden bg-foreground">
        <SiteImage src={project.cover_image_url ?? undefined} alt={`${project.name} — cover`} className="absolute inset-0 h-full w-full object-cover" loading="eager" fetchPriority="high" />
        <div className="photo-scrim absolute inset-0" />
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-14 pt-40 md:px-8 md:pb-20">
          <p className="eyebrow text-ivory/70">
            {projectStatusLabel(project.status, labels)}
            {project.status === "Design Study"
              ? ` · ${[project.category?.name, project.location, project.year].filter(Boolean).join(" · ")}`
              : project.category?.name ? ` · ${project.category.name}` : ""}
          </p>
          <h1 className="display-1 mt-4 text-4xl text-ivory md:text-6xl">{project.name}</h1>
          {project.status === "Completed" && completion && <p className="mt-4 text-sm text-ivory/80">Completed {completion}</p>}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8 md:py-28">
        <div className="grid gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow text-earth">Project Overview</p>
            <h2 className="display-2 mt-4 text-3xl text-foreground md:text-4xl">{project.summary}</h2>
            <p className="mt-6 text-base leading-relaxed text-muted-foreground">{project.overview}</p>
            {project.concept && (
              <>
                <p className="eyebrow mt-12 text-earth">Design Concept</p>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground">{project.concept}</p>
              </>
            )}
          </Reveal>
          <Reveal delay={120} className="lg:col-span-5">
            <div className="border border-border p-7">
              {project.highlights.length > 0 && (
                <>
                  <h3 className="eyebrow text-earth">Architectural Highlights</h3>
                  <ul className="mt-5 space-y-4">
                    {project.highlights.map((h) => (
                      <li key={h} className="flex gap-3 text-sm leading-relaxed text-foreground">
                        <span className="mt-2 h-px w-4 shrink-0 bg-earth" />
                        {h}
                      </li>
                    ))}
                  </ul>
                  <div className="rule-earth my-7" />
                </>
              )}
              <h3 className="eyebrow text-earth">Materials & Finishes</h3>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{project.materials}</p>
            </div>
          </Reveal>
        </div>
      </section>

      {project.interior && (
        <section className="bg-secondary">
          <div className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8 md:py-28">
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
              <Reveal>
                <p className="eyebrow text-earth">Interior Details</p>
                <h2 className="display-2 mt-4 text-3xl text-foreground md:text-4xl">Inside the project.</h2>
                <p className="mt-6 text-base leading-relaxed text-muted-foreground">{project.interior}</p>
              </Reveal>
              {interiorImage && (
                <Reveal delay={120}>
                  <div className="img-zoom aspect-[4/3]">
                    <SiteImage src={interiorImage.image_url} alt={interiorImage.caption} className="h-full w-full object-cover" loading="lazy" decoding="async" />
                  </div>
                </Reveal>
              )}
            </div>
          </div>
        </section>
      )}

      {gallery.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <Reveal>
            <p className="eyebrow text-earth">Project Gallery</p>
            <h2 className="display-2 mt-4 text-3xl text-foreground md:text-4xl">Visual walkthrough.</h2>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {gallery.map((g, i) => (
              <Reveal key={g.id} delay={(i % 2) * 100} className={i % 3 === 0 ? "md:col-span-2" : ""}>
                <figure>
                  <div className={`img-zoom ${i % 3 === 0 ? "aspect-[16/9]" : "aspect-[4/3]"}`}>
                    <SiteImage src={g.image_url} alt={g.caption} className="h-full w-full object-cover" loading="lazy" decoding="async" />
                  </div>
                  {g.caption && <figcaption className="mt-3 text-xs uppercase tracking-[0.15em] text-muted-foreground">{g.caption}</figcaption>}
                </figure>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="border-t border-border">
          <div className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8 md:py-24">
            <Reveal className="flex flex-wrap items-end justify-between gap-6">
              <h2 className="display-2 text-2xl text-foreground md:text-3xl">Related projects</h2>
              <Link to="/projects" className="link-line text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-foreground">All Projects</Link>
            </Reveal>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {related.map((p, i) => (
                <Reveal key={p.id} delay={i * 90}>
                  <Link to={`/projects/${p.slug}`} className="group block">
                    <div className="img-zoom aspect-[4/3]">
                      <SiteImage src={p.cover_image_url ?? undefined} alt={`${p.name} — ${p.category?.name ?? ""}`} className="h-full w-full object-cover" loading="lazy" decoding="async" />
                    </div>
                    <p className="eyebrow mt-4 text-earth">{p.category?.name}</p>
                    <h3 className="display-2 mt-2 text-xl text-foreground">{p.name}</h3>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <CTASection cta={c?.detail_cta} />
    </main>
  );
}
