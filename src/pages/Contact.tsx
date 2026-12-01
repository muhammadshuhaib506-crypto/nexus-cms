import { useState, type FormEvent, type ReactNode } from "react";
import { z } from "zod";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { SiteImage } from "@/components/site/SiteImage";
import { Reveal } from "@/components/site/Reveal";
import { Seo } from "@/components/site/Seo";
import { PageLoading } from "@/components/site/PublicLayout";
import { useCategories, usePage, useSettings } from "@/lib/queries";
import { telHref } from "@/lib/utils";
import type { PageContent } from "@/lib/types";

const enquirySchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(255),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number.")
    .max(20)
    .regex(/^[+\d\s()-]+$/, "Phone number contains invalid characters."),
  projectType: z.string().min(1, "Please choose a project type."),
  location: z.string().trim().min(2, "Please enter the project location.").max(150),
  budget: z.string().min(1, "Please choose an approximate budget."),
  startDate: z.string().max(40),
  brief: z.string().trim().min(20, "Please describe your project in at least 20 characters.").max(3000),
});

type FieldErrors = Partial<Record<keyof z.infer<typeof enquirySchema>, string>>;

const inputCls =
  "flex h-11 w-full rounded-sm border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-earth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30";

export default function Contact() {
  const { data: c, isLoading } = usePage<PageContent>("contact");
  const { data: s } = useSettings();
  const { data: categories = [] } = useCategories();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  if (isLoading || !c) return <PageLoading />;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const raw = Object.fromEntries(
      ["fullName", "email", "phone", "projectType", "location", "budget", "startDate", "brief"].map((k) => [k, String(fd.get(k) ?? "")]),
    );
    const parsed = enquirySchema.safeParse(raw);
    if (!parsed.success) {
      const fe: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FieldErrors;
        if (key && !fe[key]) fe[key] = issue.message;
      }
      setErrors(fe);
      return;
    }
    setErrors({});
    if (!supabaseConfigured) {
      setStatus("error");
      return;
    }
    setStatus("sending");
    const { error } = await supabase.from("enquiries").insert({
      full_name: parsed.data.fullName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      project_type: parsed.data.projectType,
      project_location: parsed.data.location,
      budget: parsed.data.budget,
      start_date: parsed.data.startDate,
      brief: parsed.data.brief,
    });
    if (error) {
      console.error("Enquiry submission failed", error.message);
      setStatus("error");
      return;
    }
    setStatus("success");
    form.reset();
  }

  const projectTypes = [...categories.map((x) => x.name), "Design Consultation"];

  return (
    <main>
      <Seo title={c.seo_title} description={c.seo_description} image={c.hero_image} />
      <section className="relative flex min-h-[52vh] items-end overflow-hidden bg-foreground">
        <SiteImage src={c.hero_image} alt="Architectural interior with natural light" className="absolute inset-0 h-full w-full object-cover" loading="eager" />
        <div className="photo-scrim absolute inset-0" />
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-14 pt-40 md:px-8 md:pb-20">
          <p className="eyebrow text-ivory/70">{c.hero_eyebrow}</p>
          <h1 className="display-1 mt-4 max-w-3xl text-4xl text-ivory md:text-6xl">{c.hero_title}</h1>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-20">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow text-earth">{c.form_eyebrow}</p>
            <h2 className="display-2 mt-4 text-3xl text-foreground md:text-4xl">{c.form_heading}</h2>

            {status === "success" ? (
              <div className="mt-10 border border-earth/40 bg-secondary p-8" role="status">
                <h3 className="display-2 text-2xl text-foreground">{c.success_title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{c.success_body}</p>
                <button type="button" onClick={() => setStatus("idle")} className="link-line mt-6 inline-block w-fit text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-foreground">
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form className="mt-10 space-y-6" onSubmit={handleSubmit} noValidate>
                <div className="grid gap-6 sm:grid-cols-2">
                  <Field id="fullName" label="Full Name" error={errors.fullName}>
                    <input id="fullName" name="fullName" placeholder="Your name" autoComplete="name" className={inputCls} />
                  </Field>
                  <Field id="email" label="Email Address" error={errors.email}>
                    <input id="email" name="email" type="email" placeholder="you@example.com" autoComplete="email" className={inputCls} />
                  </Field>
                  <Field id="phone" label="Phone Number" error={errors.phone}>
                    <input id="phone" name="phone" type="tel" placeholder="+91 00000 00000" autoComplete="tel" className={inputCls} />
                  </Field>
                  <Field id="projectType" label="Project Type" error={errors.projectType}>
                    <Select id="projectType" name="projectType" placeholder="Select a project type" options={projectTypes} />
                  </Field>
                  <Field id="location" label="Project Location" error={errors.location}>
                    <input id="location" name="location" placeholder="City / site address" className={inputCls} />
                  </Field>
                  <Field id="budget" label="Approximate Budget" error={errors.budget}>
                    <Select id="budget" name="budget" placeholder="Select a budget range" options={c.budget_options ?? []} />
                  </Field>
                  <Field id="startDate" label="Expected Start Date">
                    <Select id="startDate" name="startDate" placeholder="When would you like to begin?" options={c.start_options ?? []} />
                  </Field>
                </div>
                <Field id="brief" label="Project Brief" error={errors.brief}>
                  <textarea id="brief" name="brief" rows={6} placeholder="Describe your site, requirements, style preferences and anything else that matters to you." className={`${inputCls} h-auto min-h-[150px]`} />
                </Field>

                {status === "error" && (
                  <p className="text-sm text-destructive" role="alert">Something went wrong while sending your enquiry. Please try again, or reach us directly.</p>
                )}

                <button type="submit" disabled={status === "sending"} className="inline-flex min-h-11 items-center rounded-none bg-foreground px-8 py-3.5 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-background transition-colors hover:bg-earth disabled:opacity-60">
                  {status === "sending" ? "Sending…" : "Submit Enquiry"}
                </button>
              </form>
            )}
          </Reveal>

          <Reveal delay={120} className="lg:col-span-5">
            <div className="bg-foreground p-8 text-background md:p-10">
              <h2 className="display-2 text-2xl">Studio contact</h2>
              <ul className="mt-6 space-y-4 break-words text-sm text-background/80">
                <li>
                  <span className="eyebrow block text-background/50">Phone</span>
                  {s?.phone && <a href={telHref(s.phone)} className="link-line block w-fit">{s.phone}</a>}
                  {s?.landline && <a href={telHref(s.landline)} className="link-line mt-2 block w-fit">{s.landline}</a>}
                </li>
                {s?.email && (
                  <li>
                    <span className="eyebrow block text-background/50">Email</span>
                    <a href={`mailto:${s.email}`} className="link-line block w-fit">{s.email}</a>
                  </li>
                )}
                {s?.address && (
                  <li>
                    <span className="eyebrow block text-background/50">Studio</span>
                    {s.address}
                  </li>
                )}
                {s?.hours && (
                  <li>
                    <span className="eyebrow block text-background/50">Hours</span>
                    {s.hours}
                  </li>
                )}
              </ul>
              {s?.contact_note && <p className="mt-8 border-t border-background/15 pt-5 text-xs leading-relaxed text-background/50">{s.contact_note}</p>}
            </div>
            {c.side_image && (
              <div className="mt-8">
                <div className="img-zoom aspect-[16/10]">
                  <SiteImage src={c.side_image} alt="Warm, refined living space designed by the studio" className="h-full w-full object-cover" loading="lazy" decoding="async" />
                </div>
              </div>
            )}
          </Reveal>
        </div>
      </section>
    </main>
  );
}

function Select({ id, name, placeholder, options }: { id: string; name: string; placeholder: string; options: string[] }) {
  return (
    <select id={id} name={name} defaultValue="" className={`${inputCls} appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23777%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:12px] bg-[right_0.85rem_center] bg-no-repeat pr-9`}>
      <option value="" disabled>{placeholder}</option>
      {options.map((o) => (
        <option key={o} value={o}>{o}</option>
      ))}
    </select>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-xs font-semibold uppercase tracking-[0.15em] text-foreground">{label}</label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
