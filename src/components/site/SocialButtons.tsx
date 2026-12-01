import { cn } from "@/lib/utils";
import type { SiteSettings } from "@/lib/types";

const icons: Record<string, { cls: string; path: string }> = {
  Instagram: {
    cls: "social-instagram",
    path: "M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.64.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.17 8.8 2.16 12 2.16zM12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.69.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.2-4.35-2.62-6.78-6.98-6.98C15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 100 12.32 6.16 6.16 0 000-12.32zM12 16a4 4 0 110-8 4 4 0 010 8zm6.41-11.85a1.44 1.44 0 100 2.88 1.44 1.44 0 000-2.88z",
  },
  Facebook: {
    cls: "social-facebook",
    path: "M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07z",
  },
  YouTube: {
    cls: "social-youtube",
    path: "M23.5 6.2a3 3 0 00-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 00.5 6.2 31.3 31.3 0 000 12a31.3 31.3 0 00.5 5.8 3 3 0 002.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 002.1-2.1A31.3 31.3 0 0024 12a31.3 31.3 0 00-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z",
  },
  WhatsApp: {
    cls: "social-whatsapp",
    path: "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z",
  },
};

export const socialIcons = icons;

export function socialLinks(s?: SiteSettings | null) {
  if (!s) return [];
  return [
    { label: "Instagram", href: s.instagram_url },
    { label: "Facebook", href: s.facebook_url },
    { label: "YouTube", href: s.youtube_url },
  ].filter((l): l is { label: string; href: string } => Boolean(l.href));
}

export function whatsappHref(s?: SiteSettings | null) {
  if (!s?.whatsapp_number) return null;
  const num = s.whatsapp_number.replace(/[^\d]/g, "");
  const msg = s.whatsapp_message ? `?text=${encodeURIComponent(s.whatsapp_message)}` : "";
  return `https://wa.me/${num}${msg}`;
}

/** Official-brand social buttons; links open in a new tab. */
export function SocialButtons({ settings, className }: { settings?: SiteSettings | null; className?: string }) {
  return (
    <div className={cn("flex gap-3", className)}>
      {socialLinks(settings).map((s) => {
        const icon = icons[s.label];
        return (
          <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`Nexus on ${s.label}`} title={s.label} className={cn("social-btn", icon?.cls)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon?.path} /></svg>
          </a>
        );
      })}
    </div>
  );
}

/** Fixed social rail visible on every page (right edge). */
export function FloatingSocialButtons({ settings }: { settings?: SiteSettings | null }) {
  const wa = whatsappHref(settings);
  const links = socialLinks(settings);
  if (!links.length && !wa) return null;
  return (
    <div aria-label="Follow Nexus on social media" className="social-rail fixed right-2 top-1/2 z-30 flex -translate-y-1/2 flex-col gap-1.5 rounded-full border border-border bg-background/85 p-1.5 backdrop-blur-md md:right-4 md:gap-2.5 md:p-2">
      {links.map((s) => {
        const icon = icons[s.label];
        return (
          <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`Nexus on ${s.label}`} title={s.label} className={`social-btn social-btn-sm ${icon?.cls}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon?.path} /></svg>
          </a>
        );
      })}
      {wa && (
        <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="Chat with Nexus on WhatsApp" title="WhatsApp" className={`social-btn social-btn-sm ${icons.WhatsApp.cls}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons.WhatsApp.path} /></svg>
        </a>
      )}
    </div>
  );
}
