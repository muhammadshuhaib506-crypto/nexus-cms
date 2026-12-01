import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { FloatingSocialButtons } from "./SocialButtons";
import { Seo } from "./Seo";
import { useSettings } from "@/lib/queries";
import { supabaseConfigured } from "@/lib/supabase";

export function PublicLayout() {
  const { data: settings, error } = useSettings();
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  if (!supabaseConfigured || error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center">
        <div className="max-w-md">
          <h1 className="display-2 text-3xl">Website temporarily unavailable</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {supabaseConfigured ? "We couldn't load the site content. Please refresh in a moment." : "The site is not connected to its database yet (missing environment variables)."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="public-site">
      <Seo />
      <SiteHeader settings={settings} />
      <Outlet />
      <SiteFooter settings={settings} />
      <FloatingSocialButtons settings={settings} />
    </div>
  );
}

export function PageLoading() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-secondary" aria-busy="true">
      <span className="eyebrow animate-pulse text-earth">Loading</span>
    </main>
  );
}
