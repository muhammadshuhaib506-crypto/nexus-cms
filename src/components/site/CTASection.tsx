import { Link } from "react-router-dom";
import { Phone } from "lucide-react";
import { Reveal } from "./Reveal";
import { useSettings, useStudio } from "@/lib/queries";
import { telHref } from "@/lib/utils";
import type { Cta } from "@/lib/types";

/** Shared closing call-to-action band used across pages. Falls back to the studio-wide CTA text. */
export function CTASection({ cta }: { cta?: Partial<Cta> }) {
  const { data: studio } = useStudio();
  const { data: settings } = useSettings();
  const base = studio?.cta;
  const eyebrow = cta?.eyebrow || base?.eyebrow;
  const title = cta?.title || base?.title;
  const body = cta?.body || base?.body;
  return (
    <section className="bg-sand">
      <div className="mx-auto w-full max-w-7xl px-5 py-20 text-center md:px-8 md:py-28">
        <Reveal>
          {eyebrow && <p className="eyebrow text-earth">{eyebrow}</p>}
          {title && <h2 className="display-2 mx-auto mt-4 max-w-2xl text-3xl text-foreground md:text-5xl">{title}</h2>}
          {body && <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">{body}</p>}
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link to="/contact" className="inline-flex min-h-12 items-center rounded-none border border-foreground bg-foreground px-8 py-3.5 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-background transition-colors hover:border-earth hover:bg-earth">
              Start Your Project
            </Link>
            <Link to="/projects" className="inline-flex min-h-12 items-center rounded-none border border-foreground/30 px-8 py-3.5 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-background">
              Explore Our Work
            </Link>
          </div>
          {settings?.phone && (
            <a href={telHref(settings.phone)} className="mt-6 inline-flex items-center gap-2 text-sm text-foreground">
              <Phone className="h-4 w-4" />
              {settings.phone}
            </a>
          )}
        </Reveal>
      </div>
    </section>
  );
}
