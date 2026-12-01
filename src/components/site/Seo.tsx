import { Helmet } from "react-helmet-async";
import { useSettings } from "@/lib/queries";

/** Per-page <head> tags. Falls back to the site-wide SEO settings. */
export function Seo({ title, description, image, type = "website" }: { title?: string; description?: string; image?: string | null; type?: string }) {
  const { data: s } = useSettings();
  const t = title || s?.seo_title || s?.site_name || "";
  const d = description || s?.seo_description || s?.description || "";
  const img = image || s?.og_image_url || undefined;
  const abs = (u?: string) => (u && u.startsWith("/") ? `${window.location.origin}${u}` : u);
  return (
    <Helmet>
      {t && <title>{t}</title>}
      {d && <meta name="description" content={d} />}
      {t && <meta property="og:title" content={t} />}
      {d && <meta property="og:description" content={d} />}
      <meta property="og:type" content={type} />
      {img && <meta property="og:image" content={abs(img)} />}
      {s?.favicon_url && <link rel="icon" href={s.favicon_url} />}
    </Helmet>
  );
}
