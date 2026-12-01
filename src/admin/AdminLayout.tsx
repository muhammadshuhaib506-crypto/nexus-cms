import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Award, ExternalLink, FileText, FolderKanban, Home, Image, Inbox, LayoutDashboard, LogOut, Menu, MessageSquareQuote, Settings, Tags, Users, Wrench, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSettings } from "@/lib/queries";
import { useAuth } from "./auth";

const NAV = [
  { group: "Overview", items: [{ to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true }] },
  {
    group: "Portfolio",
    items: [
      { to: "/admin/projects", label: "Projects", icon: FolderKanban },
      { to: "/admin/categories", label: "Categories", icon: Tags },
      { to: "/admin/media", label: "Media library", icon: Image },
    ],
  },
  {
    group: "Website content",
    items: [
      { to: "/admin/homepage", label: "Homepage", icon: Home },
      { to: "/admin/pages", label: "Pages", icon: FileText },
      { to: "/admin/services", label: "Services", icon: Wrench },
      { to: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
      { to: "/admin/team", label: "Team", icon: Users },
      { to: "/admin/awards", label: "Awards", icon: Award },
    ],
  },
  {
    group: "Business",
    items: [
      { to: "/admin/enquiries", label: "Enquiries", icon: Inbox },
      { to: "/admin/settings", label: "Settings", icon: Settings },
    ],
  },
];

export default function AdminLayout() {
  const { session, signOut } = useAuth();
  const { data: settings } = useSettings();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const sidebar = (
    <nav className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
        {settings?.logo_url && <img src={settings.logo_url} alt="" className="h-8 w-auto object-contain brightness-0 invert" />}
        <span className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-white/60">Admin</span>
      </div>
      <div className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
        {NAV.map((g) => (
          <div key={g.group}>
            <p className="mb-1.5 px-2 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-white/40">{g.group}</p>
            <ul className="space-y-0.5">
              {g.items.map((it) => (
                <li key={it.to}>
                  <NavLink to={it.to} end={"end" in it ? it.end : false} className={({ isActive }) => cn("flex items-center gap-3 rounded px-2.5 py-2 text-sm transition-colors", isActive ? "bg-white/12 text-white" : "text-white/70 hover:bg-white/5 hover:text-white")}>
                    <it.icon className="h-4 w-4 shrink-0" /> {it.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="space-y-1 border-t border-white/10 p-3">
        <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded px-2.5 py-2 text-sm text-white/70 hover:bg-white/5 hover:text-white"><ExternalLink className="h-4 w-4" /> View website</a>
        <button type="button" onClick={signOut} className="flex w-full items-center gap-3 rounded px-2.5 py-2 text-sm text-white/70 hover:bg-white/5 hover:text-white"><LogOut className="h-4 w-4" /> Log out</button>
        <p className="truncate px-2.5 pt-1 text-[0.68rem] text-white/40">{session?.user.email}</p>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-secondary/60">
      <Helmet>
        <title>Admin — {settings?.site_name ?? "Website"}</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 bg-foreground lg:block">{sidebar}</aside>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background px-4 lg:hidden">
        <button type="button" onClick={() => setOpen(true)} className="btn btn-ghost p-2" aria-label="Open menu"><Menu className="h-5 w-5" /></button>
        <span className="text-xs font-semibold uppercase tracking-[0.2em]">{settings?.short_name} Admin</span>
        <span className="w-9" />
      </header>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-foreground">
            <button type="button" onClick={() => setOpen(false)} className="absolute right-2 top-4 p-2 text-white/70" aria-label="Close menu"><X className="h-5 w-5" /></button>
            {sidebar}
          </aside>
        </div>
      )}
      <main className="px-4 py-6 md:px-8 md:py-8 lg:ml-60">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
