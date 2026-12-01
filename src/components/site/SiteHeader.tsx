import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { SiteImage } from "./SiteImage";
import type { SiteSettings } from "@/lib/types";

const navLinks = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Projects", to: "/projects" },
  { label: "Services", to: "/services" },
  { label: "Process", to: "/process" },
  { label: "Founder", to: "/founder" },
  { label: "Contact", to: "/contact" },
];

export function SiteHeader({ settings }: { settings?: SiteSettings | null }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const solid = scrolled || menuOpen;

  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 transition-colors duration-500", solid ? "border-b border-border bg-background/95 backdrop-blur-md" : "border-b border-transparent bg-transparent")}>
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 md:h-20 md:px-8">
        <Link to="/" className="group flex flex-col leading-none" aria-label={`${settings?.short_name ?? "Nexus"} home`}>
          {settings?.logo_url ? (
            <SiteImage src={settings.logo_url} alt={settings.site_name} className={cn("nexus-logo nexus-logo-header transition-[filter] duration-500", !solid && "nexus-logo-on-photo")} loading="eager" />
          ) : (
            <span className={cn("font-display text-2xl", solid ? "text-foreground" : "text-ivory")}>{settings?.short_name ?? ""}</span>
          )}
        </Link>

        <nav className="hidden items-center gap-5 xl:flex" aria-label="Primary">
          {navLinks.map((link) => (
            <NavLink key={link.to} to={link.to} solid={solid}>
              {link.label}
            </NavLink>
          ))}
          <Link to="/contact" className={cn("rounded-none border px-5 py-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.2em] transition-colors", solid ? "border-foreground bg-foreground text-background hover:border-earth hover:bg-earth" : "border-ivory/70 text-ivory hover:bg-ivory hover:text-foreground")}>
            Start Your Project
          </Link>
        </nav>

        <button type="button" className="flex h-10 w-10 items-center justify-center xl:hidden" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
          {menuOpen ? <X className="h-6 w-6 text-foreground" /> : <Menu className={cn("h-6 w-6", solid ? "text-foreground" : "text-ivory")} />}
        </button>
      </div>

      <div
        {...{ inert: menuOpen ? undefined : "" }}
        className={cn("fixed inset-0 top-16 z-40 flex flex-col bg-background transition-opacity duration-300 md:top-20 xl:hidden", menuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0")}
      >
        <nav className="flex flex-col gap-1 px-6 pt-8" aria-label="Mobile">
          {navLinks.map((link) => (
            <Link key={link.to} to={link.to} className="border-b border-border py-4 font-display text-2xl text-foreground">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="mt-8 px-6">
          <Link to="/contact" className="inline-flex border border-foreground bg-foreground px-6 py-3 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-background">
            Start Your Project
          </Link>
        </div>
      </div>
    </header>
  );
}

function NavLink({ to, solid, children }: { to: string; solid: boolean; children: ReactNode }) {
  const location = useLocation();
  const active = to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);
  return (
    <Link to={to} className={cn("link-line text-[0.72rem] font-semibold uppercase tracking-[0.18em] transition-colors", active && "is-active", solid ? (active ? "text-earth" : "text-foreground hover:text-earth") : "text-ivory/90 hover:text-ivory")}>
      {children}
    </Link>
  );
}
