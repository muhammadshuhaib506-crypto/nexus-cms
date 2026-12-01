import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SiteImage } from "./SiteImage";

/** Dark photographic band at the top of every inner page (keeps header text legible). */
export function PageHero({ image, eyebrow, title, description, children, className }: {
  image?: string; eyebrow?: string; title?: string; description?: string; children?: ReactNode; className?: string;
}) {
  return (
    <section className={cn("relative flex min-h-[52vh] items-end overflow-hidden bg-foreground md:min-h-[60vh]", className)}>
      {image && <SiteImage src={image} alt="" className="absolute inset-0 h-full w-full object-cover" loading="eager" decoding="async" />}
      <div className="photo-scrim absolute inset-0" />
      <div className="relative mx-auto w-full max-w-7xl px-5 pb-14 pt-40 md:px-8 md:pb-20">
        {eyebrow && <p className="eyebrow text-ivory/70">{eyebrow}</p>}
        {title && <h1 className="display-1 mt-4 max-w-3xl text-4xl text-ivory md:text-6xl">{title}</h1>}
        {description && <p className="mt-5 max-w-xl text-base leading-relaxed text-ivory/80">{description}</p>}
        {children}
      </div>
    </section>
  );
}
