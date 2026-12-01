import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/lib/supabase";
import type { SiteSettings } from "@/lib/types";
import { errorMessage } from "@/lib/utils";
import { ErrorBox, Field, Loading, PageHeader, Spinner, TextArea, TextInput } from "../ui";
import { ImageField } from "../ImagePicker";

const url = z.string().trim().url("Enter a full link starting with https://").or(z.literal(""));
const schema = z.object({
  site_name: z.string().trim().min(2, "Company name is required."),
  short_name: z.string().trim().min(1, "Short name is required."),
  email: z.string().trim().email("Enter a valid email address.").or(z.literal("")),
  phone: z.string().trim().regex(/^[+\d\s()-]*$/, "Phone may contain only digits, spaces, +, - and brackets."),
  landline: z.string().trim().regex(/^[+\d\s()-]*$/, "Phone may contain only digits, spaces, +, - and brackets."),
  whatsapp_number: z.string().trim().regex(/^\d*$/, "Digits only, with country code (e.g. 919846678787)."),
  instagram_url: url,
  facebook_url: url,
  youtube_url: url,
});

type Key = keyof SiteSettings;

export default function SettingsAdmin() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "site_settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).single();
      if (error) throw new Error(error.message);
      return data as SiteSettings;
    },
  });
  const [s, setS] = useState<SiteSettings | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  useEffect(() => {
    if (data) setS(data);
  }, [data]);

  const save = useMutation({
    mutationFn: async (v: SiteSettings) => {
      const parsed = schema.safeParse(Object.fromEntries(Object.keys(schema.shape).map((k) => [k, v[k as Key] ?? ""])));
      if (!parsed.success) {
        const errs: Record<string, string> = {};
        parsed.error.issues.forEach((i) => (errs[String(i.path[0])] ??= i.message));
        setErrors(errs);
        throw new Error("Please fix the highlighted fields.");
      }
      setErrors({});
      const { id: _id, updated_at: _u, ...rest } = v; // eslint-disable-line @typescript-eslint/no-unused-vars
      const clean = Object.fromEntries(Object.entries(rest).map(([k, val]) => [k, typeof val === "string" ? val.trim() || null : val]));
      const { error } = await supabase.from("site_settings").update(clean).eq("id", 1);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Settings saved");
      qc.invalidateQueries({ queryKey: ["site_settings"] });
      qc.invalidateQueries({ queryKey: ["admin", "site_settings"] });
      qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  if (isLoading || !s) return error ? <ErrorBox error={error} /> : <Loading />;
  const set = (k: Key) => (v: string | null) => setS((x) => (x ? { ...x, [k]: v } : x));
  const text = (k: Key, label: string, hint?: string, placeholder?: string) => (
    <Field label={label} hint={hint} error={errors[k]}>
      <TextInput value={s[k] as string} onChange={set(k)} placeholder={placeholder} />
    </Field>
  );

  return (
    <div className="pb-20">
      <PageHeader
        title="Website settings"
        description="Branding, contact details, WhatsApp, social media and SEO."
        actions={<button type="button" className="btn btn-primary" disabled={save.isPending} onClick={() => save.mutate(s)}>{save.isPending && <Spinner />} Save settings</button>}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="admin-card space-y-5 p-5 md:p-6">
          <h2 className="font-display text-2xl">Branding</h2>
          {text("site_name", "Company name")}
          {text("short_name", "Short name")}
          {text("tagline", "Tagline")}
          <Field label="Company description" hint="Shown in the footer.">
            <TextArea value={s.description} onChange={set("description")} rows={3} />
          </Field>
          {text("footer_tags", "Footer tagline")}
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Logo" hint="Transparent PNG recommended."><ImageField value={s.logo_url} onChange={set("logo_url")} aspect="aspect-[3/1]" /></Field>
            <Field label="Favicon" hint="Square PNG, 64×64 or larger."><ImageField value={s.favicon_url} onChange={set("favicon_url")} aspect="aspect-square max-w-[120px]" /></Field>
          </div>
        </section>

        <section className="admin-card space-y-5 p-5 md:p-6">
          <h2 className="font-display text-2xl">Contact details</h2>
          {text("phone", "Mobile number")}
          {text("landline", "Landline")}
          {text("email", "Email")}
          <Field label="Address"><TextArea value={s.address} onChange={set("address")} rows={2} /></Field>
          {text("hours", "Opening hours")}
          {text("contact_note", "Note under contact details")}
        </section>

        <section className="admin-card space-y-5 p-5 md:p-6">
          <h2 className="font-display text-2xl">WhatsApp & social media</h2>
          {text("whatsapp_number", "WhatsApp number", "Country code + number, digits only.", "919846678787")}
          <Field label="WhatsApp pre-filled message"><TextArea value={s.whatsapp_message} onChange={set("whatsapp_message")} rows={2} /></Field>
          {text("instagram_url", "Instagram link", "Leave empty to hide the icon.")}
          {text("facebook_url", "Facebook link")}
          {text("youtube_url", "YouTube link")}
        </section>

        <section className="admin-card space-y-5 p-5 md:p-6">
          <h2 className="font-display text-2xl">SEO (homepage & defaults)</h2>
          {text("seo_title", "SEO title", "Shown in Google results and the browser tab.")}
          <Field label="SEO description" hint="About 150 characters."><TextArea value={s.seo_description} onChange={set("seo_description")} rows={3} /></Field>
          <Field label="Social sharing image" hint="Shown when the website link is shared on WhatsApp, Facebook etc."><ImageField value={s.og_image_url} onChange={set("og_image_url")} /></Field>
        </section>
      </div>
    </div>
  );
}
