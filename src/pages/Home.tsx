import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Phone } from "lucide-react";
import { SiteImage } from "@/components/site/SiteImage";
import { Reveal } from "@/components/site/Reveal";
import { CTASection } from "@/components/site/CTASection";
import { Seo } from "@/components/site/Seo";
import { PageLoading } from "@/components/site/PublicLayout";
import {
  useHeroSlides,
  usePage,
  usePublishedProjects,
  useServices,
  useSettings,
  useShowcase,
  useStudio,
  useTestimonials,
} from "@/lib/queries";
import { cn, projectStatusLabel, telHref } from "@/lib/utils";
import type { PageContent, ShowcaseItem } from "@/lib/types";

const SLIDE_INTERVAL_MS = 6500;

export default function Home() {
  const { data: home, isLoading } = usePage<PageContent>("home");
  const { data: studio } = useStudio();
  if (isLoading || !home) return <PageLoading />;
  const on = (k: string) => home.sections?.[k] !== false;

  return (
    <main>
      <Seo />
      <HomeHero />
      {on("about") && <AboutTeaser home={home} />}
      {on("philosophy") && <PhilosophyStrip home={home} pillars={studio?.philosophy ?? []} />}
      {on("featured") && <FeaturedProjects home={home} />}
      {on("interior") && <Showcase section="interior" cfg={home.interior} />}
      {on("exterior") && <Showcase section="exterior" cfg={home.exterior} muted />}
      {on("services") && <ServicesTeaser home={home} />}
      {on("process") && <ProcessStrip home={home} stages={studio?.process ?? []} />}
      {on("testimonials") && <Testimonials home={home} />}
      {on("cta") && <CTASection />}
    </main>
  );
}

/* ---------- Full-screen automatic photographic slider ---------- */

function HomeHero() {
  const { data: slides = [] } = useHeroSlides();
  const { data: settings } = useSettings();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % slides.length), SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [slides.length]);

  const slide = slides[index % Math.max(slides.length, 1)];

  return (
    <section className="home-hero relative flex w-full items-end overflow-hidden bg-foreground" aria-label={settings?.site_name}>
      {slides.map((s, i) => (
        <SiteImage
          key={s.id}
          src={s.image_url}
          alt={i === index ? `Slide ${i + 1} of ${slides.length} — ${s.title.replace(/\n/g, " ")}` : ""}
          aria-hidden={i !== index}
          className={cn("absolute inset-0 h-full w-full object-cover transition-opacity duration-[1800ms] ease-in-out", i === index ? "opacity-100" : "opacity-0")}
          loading={i === 0 ? "eager" : "lazy"}
          fetchPriority={i === 0 ? "high" : undefined}
        />
      ))}
      <div className="photo-scrim absolute inset-0" />
      <div className="relative mx-auto w-full max-w-7xl px-5 pb-16 pt-40 md:px-8 md:pb-20">
        <p className="eyebrow text-ivory/80">{settings?.tagline}</p>
        {slide && (
          <div key={index} className="hero-text-fade">
            <h1 className="display-1 mt-5 max-w-3xl whitespace-pre-line text-4xl text-ivory sm:text-5xl md:text-7xl">{slide.title}</h1>
            <p className="mt-6 max-w-xl text-sm leading-relaxed text-ivory/90 md:text-base">{slide.text}</p>
          </div>
        )}
        <div className="mt-9 flex flex-wrap gap-4">
          <Link to="/contact" className="inline-flex min-h-12 items-center gap-2 rounded-none border border-ivory bg-ivory px-6 py-3.5 text-xs font-medium text-foreground hover:bg-ivory/90">
            Start Your Project <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link to="/projects" className="inline-flex min-h-12 items-center gap-2 rounded-none border border-ivory/70 bg-transparent px-6 py-3.5 text-xs font-medium text-ivory hover:bg-ivory hover:text-foreground">
            Explore Our Work <ArrowUpRight className="h-4 w-4" />
          </Link>
          {settings?.phone && (
            <a href={telHref(settings.phone)} className="flex min-h-12 items-center gap-2 text-sm text-ivory">
              <Phone className="h-4 w-4" />
              {settings.phone}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------- About teaser ---------- */

function AboutTeaser({ home }: { home: PageContent }) {
  const { data: studio } = useStudio();
  const a = home.about ?? {};
  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8 md:py-32">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative">
          <div className="img-zoom aspect-[4/5] max-h-[620px] w-full">
            <SiteImage src={a.image_main} alt={a.image_main_alt ?? ""} className="h-full w-full object-cover" loading="lazy" decoding="async" />
          </div>
          {a.image_secondary && (
            <div className="absolute -bottom-8 -right-4 hidden w-52 md:block lg:-right-10">
              <SiteImage src={a.image_secondary} alt={a.image_secondary_alt ?? ""} className="aspect-[3/4] w-full object-cover shadow-xl" loading="lazy" decoding="async" />
            </div>
          )}
        </Reveal>
        <Reveal delay={120} className="flex flex-col justify-center">
          <p className="eyebrow text-earth">{a.eyebrow}</p>
          <h2 className="display-2 mt-4 text-4xl text-foreground md:text-5xl">{studio?.about_headline}</h2>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground">{studio?.about_intro}</p>
          <ul className="mt-9 divide-y divide-border border-y border-border">
            {(studio?.about_pillars ?? []).map((p) => (
              <li key={p.title} className="flex items-baseline gap-5 py-4">
                <span className="font-display text-sm italic text-earth">{p.title}</span>
                <span className="text-sm text-muted-foreground">{p.body}</span>
              </li>
            ))}
          </ul>
          <Link to="/about" className="link-line mt-9 w-fit text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-foreground">
            {a.link_label || "More About the Studio"}
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Philosophy pillars ---------- */

function PhilosophyStrip({ home, pillars }: { home: PageContent; pillars: { title: string; body: string }[] }) {
  return (
    <section className="bg-secondary">
      <div className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8 md:py-28">
        <Reveal className="max-w-2xl">
          <p className="eyebrow text-earth">{home.philosophy?.eyebrow}</p>
          <h2 className="display-2 mt-4 text-3xl text-foreground md:text-5xl">{home.philosophy?.heading}</h2>
        </Reveal>
        <div className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {pillars.map((p, i) => (
            <Reveal key={p.title + i} delay={i * 80}>
              <span className="font-display text-lg italic text-earth">{String(i + 1).padStart(2, "0")}</span>
              <div className="rule-earth mt-3 w-16" />
              <h3 className="mt-4 text-lg font-semibold text-foreground">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Featured projects ---------- */

function SectionHead({ eyebrow, heading, to, label }: { eyebrow?: string; heading?: string; to: string; label?: string }) {
  return (
    <Reveal className="flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-xl">
        <p className="eyebrow text-earth">{eyebrow}</p>
        <h2 className="display-2 mt-4 text-3xl text-foreground md:text-5xl">{heading}</h2>
      </div>
      <Link to={to} className="link-line text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-foreground">
        {label}
      </Link>
    </Reveal>
  );
}

function FeaturedProjects({ home }: { home: PageContent }) {
  const { data: projects = [] } = usePublishedProjects();
  const { data: pp } = usePage<PageContent>("projects");
  const featured = useMemo(() => {
    const f = projects.filter((p) => p.is_featured);
    const list = f.length ? f : projects;
    return [...list].sort((a, b) => Number(b.status === "Completed") - Number(a.status === "Completed") || a.sort_order - b.sort_order).slice(0, 3);
  }, [projects]);
  if (!featured.length) return null;
  const labels = { completed: pp?.completed_label, study: pp?.study_label };

  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8 md:py-32">
      <SectionHead eyebrow={home.featured?.eyebrow} heading={home.featured?.heading} to="/projects" label={home.featured?.link_label} />
      <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {featured.map((p, i) => (
          <Reveal key={p.id} delay={i * 100}>
            <Link to={`/projects/${p.slug}`} className="group block">
              <div className="img-zoom aspect-[4/5]">
                <SiteImage src={p.cover_image_url ?? undefined} alt={`${p.name} — ${p.category?.name ?? ""}`} className="h-full w-full object-cover" loading="lazy" decoding="async" />
              </div>
              <div className="mt-5 flex items-start justify-between gap-4">
                <div>
                  <p className="eyebrow text-earth">{p.category?.name}</p>
                  <h3 className="display-2 mt-2 text-2xl text-foreground">{p.name}</h3>
                  <p className="mt-1 text-xs uppercase tracking-[0.15em] text-muted-foreground">{projectStatusLabel(p.status, labels)}</p>
                </div>
                <span className="mt-2 text-sm text-muted-foreground transition-transform duration-500 group-hover:translate-x-1 group-hover:text-earth">→</span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- Services teaser ---------- */

function ServicesTeaser({ home }: { home: PageContent }) {
  const { data: services = [] } = useServices();
  return (
    <section className="bg-foreground text-background">
      <div className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8 md:py-28">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className="eyebrow text-ivory/50">{home.services?.eyebrow}</p>
            <h2 className="display-2 mt-4 text-3xl md:text-5xl">{home.services?.heading}</h2>
          </div>
          <Link to="/services" className="link-line text-[0.72rem] font-semibold uppercase tracking-[0.2em]">{home.services?.link_label}</Link>
        </Reveal>
        <div className="mt-12 grid gap-px overflow-hidden border border-background/15 sm:grid-cols-2 lg:grid-cols-3">
          {services.slice(0, 6).map((s, i) => (
            <Reveal key={s.id} delay={i * 60}>
              <Link to="/services" className="group flex h-full flex-col justify-between gap-6 bg-foreground p-6 transition-colors hover:bg-primary">
                <div className="img-zoom aspect-[16/9]">
                  <SiteImage src={s.image_url ?? undefined} alt={s.title} className="h-full w-full object-cover" loading="lazy" decoding="async" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{s.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ivory/60">{s.description}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Process strip ---------- */

function ProcessStrip({ home, stages }: { home: PageContent; stages: { number: string; title: string; body: string }[] }) {
  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8 md:py-28">
      <SectionHead eyebrow={home.process?.eyebrow} heading={home.process?.heading} to="/process" label={home.process?.link_label} />
      <ol className="mt-14 grid gap-10 md:grid-cols-5 md:gap-6">
        {stages.map((s, i) => (
          <Reveal key={s.number + i} delay={i * 90}>
            <li className="relative">
              <span className="font-display text-4xl text-earth/90">{s.number}</span>
              <div className="mt-3 h-px w-full bg-border" />
              <h3 className="mt-4 text-sm font-semibold uppercase tracking-[0.12em] text-foreground">{s.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{s.body}</p>
            </li>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

/* ---------- Testimonials ---------- */

function Testimonials({ home }: { home: PageContent }) {
  const { data: items = [] } = useTestimonials();
  if (!items.length) return null;
  return (
    <section className="bg-secondary" aria-label={home.testimonials?.eyebrow}>
      <div className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8 md:py-28">
        <Reveal>
          <p className="eyebrow text-earth">{home.testimonials?.eyebrow}</p>
        </Reveal>
        <div className="mt-10 grid gap-10 lg:grid-cols-3 lg:gap-8">
          {items.map((t, i) => (
            <Reveal key={t.id} delay={i * 80} className="h-full">
              <figure className="flex h-full flex-col border-t border-earth/40 pt-6">
                <span aria-hidden="true" className="font-display text-5xl leading-none text-earth">“</span>
                <blockquote className="mt-3 text-sm leading-7 text-foreground/90">{t.quote}</blockquote>
                <figcaption className="mt-auto pt-8 text-sm font-semibold leading-relaxed text-foreground">{t.attribution}</figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Interior / exterior showcases ---------- */

function Showcase({ section, cfg, muted }: { section: "interior" | "exterior"; cfg?: { eyebrow?: string; heading?: string; link_label?: string }; muted?: boolean }) {
  const { data: items = [] } = useShowcase(section);
  if (!items.length) return null;
  return (
    <section className={muted ? "bg-secondary" : undefined}>
      <div className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8 md:py-28">
        <SectionHead eyebrow={cfg?.eyebrow} heading={cfg?.heading} to="/projects" label={cfg?.link_label} />
        <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
          {items.map((it: ShowcaseItem, i) => (
            <Reveal key={it.id} delay={i * 60} className={i === 0 ? "col-span-2 row-span-2 md:col-span-2" : ""}>
              <figure className="group relative h-full">
                <div className={cn("img-zoom h-full", i === 0 ? "aspect-[4/3] md:aspect-auto" : "aspect-square")}>
                  <SiteImage src={it.image_url} alt={it.title} className="h-full w-full object-cover" loading="lazy" decoding="async" />
                </div>
                {it.title && <figcaption className="photo-scrim absolute inset-x-0 bottom-0 p-4 text-xs font-semibold uppercase tracking-[0.15em] text-ivory">{it.title}</figcaption>}
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
