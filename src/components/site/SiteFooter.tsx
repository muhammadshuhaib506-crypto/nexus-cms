import { Link } from "react-router-dom";
import { SiteImage } from "./SiteImage";
import { SocialButtons } from "./SocialButtons";
import { useServices } from "@/lib/queries";
import { telHref } from "@/lib/utils";
import type { SiteSettings } from "@/lib/types";

const exploreLinks = [
  { label: "About Us", to: "/about" },
  { label: "Projects", to: "/projects" },
  { label: "Services", to: "/services" },
  { label: "Design Process", to: "/process" },
  { label: "Founder", to: "/founder" },
  { label: "Contact Us", to: "/contact" },
  { label: "Privacy Policy", to: "/privacy" },
];

export function SiteFooter({ settings: s }: { settings?: SiteSettings | null }) {
  const { data: services = [] } = useServices();
  return (
    <footer className="bg-foreground text-background">
      <div className="mx-auto w-full max-w-7xl px-5 py-16 md:px-8 md:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link to="/" className="flex flex-col leading-none" aria-label={`${s?.short_name ?? ""} home`}>
              {s?.logo_url && <SiteImage src={s.logo_url} alt={s.site_name} className="nexus-logo nexus-logo-footer" loading="lazy" />}
            </Link>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-background/70">{s?.description}</p>
            <SocialButtons settings={s} className="mt-6" />
          </div>

          <nav className="md:col-span-3" aria-label="Footer">
            <h3 className="eyebrow text-background/50">Explore</h3>
            <ul className="mt-5 space-y-3">
              {exploreLinks.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="link-line text-sm text-background/80 hover:text-background">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-2">
            <h3 className="eyebrow text-background/50">Services</h3>
            <ul className="mt-5 space-y-3">
              {services.slice(0, 6).map((sv) => (
                <li key={sv.id}>
                  <Link to="/services" className="link-line text-sm text-background/80 hover:text-background">{sv.title}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="eyebrow text-background/50">Contact</h3>
            <ul className="mt-5 space-y-3 break-words text-sm text-background/80">
              {s?.phone && <li><a href={telHref(s.phone)} className="link-line">{s.phone}</a></li>}
              {s?.landline && <li><a href={telHref(s.landline)} className="link-line">{s.landline}</a></li>}
              {s?.email && <li><a href={`mailto:${s.email}`} className="link-line">{s.email}</a></li>}
              {s?.address && <li>{s.address}</li>}
              {s?.hours && <li>{s.hours}</li>}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-background/15 pt-6 text-xs text-background/50 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {s?.site_name}. All rights reserved.</p>
          <p>{s?.footer_tags}</p>
        </div>
      </div>
    </footer>
  );
}
