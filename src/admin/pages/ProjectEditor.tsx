import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, ImagePlus, Image as ImageIcon, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/lib/supabase";
import type { Project, ProjectImage, ProjectStatus } from "@/lib/types";
import { cn, errorMessage, slugify } from "@/lib/utils";
import { ErrorBox, Field, Loading, PageHeader, Spinner, TextArea, TextInput, Toggle } from "../ui";
import { ImageField, MediaPickerModal, useUploader } from "../ImagePicker";
import { invalidateTable } from "../CollectionManager";
import { useAdminCategories } from "./ProjectsAdmin";

type GalleryItem = { key: string; image_url: string; caption: string };

type Draft = {
  name: string;
  slug: string;
  category_id: string;
  status: ProjectStatus;
  location: string;
  year: string;
  completion_date: string;
  cover_image_url: string | null;
  summary: string;
  overview: string;
  concept: string;
  highlights: string;
  interior: string;
  materials: string;
  is_published: boolean;
  is_featured: boolean;
};

const empty: Draft = {
  name: "",
  slug: "",
  category_id: "",
  status: "Completed",
  location: "Kerala, India",
  year: String(new Date().getFullYear()),
  completion_date: "",
  cover_image_url: null,
  summary: "",
  overview: "",
  concept: "",
  highlights: "",
  interior: "",
  materials: "",
  is_published: false,
  is_featured: false,
};

const schema = z.object({
  name: z.string().trim().min(2, "Project title is required (at least 2 characters).").max(140),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Web address may only contain lowercase letters, numbers and single hyphens."),
  summary: z.string().trim().min(10, "Add a short summary (at least 10 characters).").max(600),
  cover_image_url: z.string().min(1, "Choose a cover photo."),
  year: z.string().max(10),
  location: z.string().max(140),
});

let keySeq = 0;
const newKey = () => `g${Date.now()}-${keySeq++}`;

export default function ProjectEditor() {
  const { id } = useParams();
  const isNew = !id || id === "new";
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: categories = [] } = useAdminCategories();

  const { data: existing, isLoading, error } = useQuery({
    queryKey: ["admin", "projects", id],
    enabled: !isNew,
    queryFn: async () => {
      const { data, error } = await supabase.from("projects").select("*, images:project_images(*)").eq("id", id!).single();
      if (error) throw new Error(error.message);
      return data as Project & { images: ProjectImage[] };
    },
  });

  const [d, setD] = useState<Draft>(empty);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [slugTouched, setSlugTouched] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [picker, setPicker] = useState(false);
  const { upload, busy: uploading } = useUploader();
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!existing) return;
    setD({
      name: existing.name,
      slug: existing.slug,
      category_id: existing.category_id ?? "",
      status: existing.status,
      location: existing.location,
      year: existing.year,
      completion_date: existing.completion_date ?? "",
      cover_image_url: existing.cover_image_url,
      summary: existing.summary,
      overview: existing.overview,
      concept: existing.concept,
      highlights: existing.highlights.join("\n"),
      interior: existing.interior,
      materials: existing.materials,
      is_published: existing.is_published,
      is_featured: existing.is_featured,
    });
    setSlugTouched(true);
    setGallery([...existing.images].sort((a, b) => a.sort_order - b.sort_order).map((g) => ({ key: g.id, image_url: g.image_url, caption: g.caption })));
  }, [existing]);

  useEffect(() => {
    if (isNew && !d.category_id && categories[0]) setD((x) => ({ ...x, category_id: categories[0].id }));
  }, [categories, isNew, d.category_id]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => {
    setD((x) => {
      const next = { ...x, [k]: v };
      if (k === "name" && !slugTouched) next.slug = slugify(String(v));
      return next;
    });
  };

  function addImages(urls: string[]) {
    setGallery((g) => [...g, ...urls.map((u) => ({ key: newKey(), image_url: u, caption: "" }))]);
    if (!d.cover_image_url && urls[0]) set("cover_image_url", urls[0]);
  }

  function moveImg(i: number, dir: -1 | 1) {
    setGallery((g) => {
      const n = [...g];
      const [x] = n.splice(i, 1);
      n.splice(i + dir, 0, x);
      return n;
    });
  }

  async function save(publish?: boolean) {
    const draft = { ...d, is_published: publish ?? d.is_published };
    const parsed = schema.safeParse({ ...draft, cover_image_url: draft.cover_image_url ?? "" });
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => (errs[String(i.path[0])] ??= i.message));
      setErrors(errs);
      toast.error("Please fix the highlighted fields.");
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const payload = {
        name: draft.name.trim(),
        slug: draft.slug,
        category_id: draft.category_id || null,
        status: draft.status,
        location: draft.location.trim(),
        year: draft.year.trim(),
        completion_date: draft.completion_date || null,
        cover_image_url: draft.cover_image_url,
        summary: draft.summary.trim(),
        overview: draft.overview.trim(),
        concept: draft.concept.trim(),
        highlights: draft.highlights.split("\n").map((s) => s.trim()).filter(Boolean),
        interior: draft.interior.trim(),
        materials: draft.materials.trim(),
        is_published: draft.is_published,
        is_featured: draft.is_featured,
      };
      let projectId = id;
      if (isNew) {
        const { data: maxRow } = await supabase.from("projects").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
        const { data, error } = await supabase.from("projects").insert({ ...payload, sort_order: (maxRow?.sort_order ?? -1) + 1 }).select("id").single();
        if (error) throw error;
        projectId = data.id;
      } else {
        const { error } = await supabase.from("projects").update(payload).eq("id", id!);
        if (error) throw error;
      }
      // Sync gallery: replace the set in the chosen order.
      const { error: delErr } = await supabase.from("project_images").delete().eq("project_id", projectId!);
      if (delErr) throw delErr;
      if (gallery.length) {
        const { error: insErr } = await supabase.from("project_images").insert(
          gallery.map((g, i) => ({ project_id: projectId, image_url: g.image_url, caption: g.caption.trim(), sort_order: i })),
        );
        if (insErr) throw insErr;
      }
      invalidateTable(qc, "projects");
      qc.invalidateQueries({ queryKey: ["admin", "projects", projectId] });
      toast.success(draft.is_published ? "Project saved and live on the website" : "Project saved as draft");
      setD(draft);
      if (isNew) navigate(`/admin/projects/${projectId}`, { replace: true });
    } catch (e) {
      const msg = errorMessage(e);
      if (msg.includes("projects_slug_key") || msg.includes("duplicate key")) {
        setErrors({ slug: "Another project already uses this web address." });
        toast.error("Another project already uses this web address.");
      } else toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  if (!isNew && isLoading) return <Loading />;
  if (error) return <ErrorBox error={error} />;

  return (
    <div className="pb-24">
      <Link to="/admin/projects" className="mb-3 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" /> All projects
      </Link>
      <PageHeader
        title={isNew ? "New project" : d.name || "Edit project"}
        actions={
          !isNew && existing?.is_published ? (
            <a href={`/projects/${d.slug}`} target="_blank" rel="noreferrer" className="btn btn-outline"><ExternalLink className="h-4 w-4" /> View live</a>
          ) : undefined
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="admin-card space-y-5 p-5 md:p-6">
            <h2 className="font-display text-2xl">Details</h2>
            <Field label="Project title *" error={errors.name}>
              <TextInput value={d.name} onChange={(v) => set("name", v)} placeholder="e.g. Twin Gable Residence" />
            </Field>
            <Field label="Web address" hint={`nexus…/projects/${d.slug || "your-project"}`} error={errors.slug}>
              <TextInput value={d.slug} onChange={(v) => { setSlugTouched(true); set("slug", slugify(v)); }} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Category">
                <select className="admin-input" value={d.category_id} onChange={(e) => set("category_id", e.target.value)}>
                  <option value="">— None —</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Project status">
                <select className="admin-input" value={d.status} onChange={(e) => set("status", e.target.value as ProjectStatus)}>
                  <option value="Completed">Completed project</option>
                  <option value="Design Study">Upcoming / design study</option>
                </select>
              </Field>
              <Field label="Location" error={errors.location}>
                <TextInput value={d.location} onChange={(v) => set("location", v)} placeholder="e.g. Malappuram, Kerala" />
              </Field>
              <Field label="Year" error={errors.year}>
                <TextInput value={d.year} onChange={(v) => set("year", v)} placeholder="2025" />
              </Field>
              <Field label="Completion date" hint="Optional — shown on completed projects.">
                <input type="date" className="admin-input" value={d.completion_date} onChange={(e) => set("completion_date", e.target.value)} />
              </Field>
            </div>
          </section>

          <section className="admin-card space-y-5 p-5 md:p-6">
            <h2 className="font-display text-2xl">Description</h2>
            <Field label="Summary *" hint="One or two sentences — used on project cards and as the detail page headline." error={errors.summary}>
              <TextArea value={d.summary} onChange={(v) => set("summary", v)} rows={3} />
            </Field>
            <Field label="Project overview"><TextArea value={d.overview} onChange={(v) => set("overview", v)} rows={4} /></Field>
            <Field label="Design concept"><TextArea value={d.concept} onChange={(v) => set("concept", v)} rows={3} /></Field>
            <Field label="Architectural highlights" hint="One highlight per line."><TextArea value={d.highlights} onChange={(v) => set("highlights", v)} rows={4} /></Field>
            <Field label="Interior details"><TextArea value={d.interior} onChange={(v) => set("interior", v)} rows={3} /></Field>
            <Field label="Materials & finishes"><TextArea value={d.materials} onChange={(v) => set("materials", v)} rows={2} /></Field>
          </section>

          <section className="admin-card p-5 md:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl">Photo gallery <span className="text-base text-muted-foreground">({gallery.length})</span></h2>
              <div className="flex gap-2">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setPicker(true)}><ImagePlus className="h-3.5 w-3.5" /> From library</button>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
                  {uploading ? <Spinner /> : <Upload className="h-3.5 w-3.5" />} Upload photos
                </button>
                <input ref={fileRef} type="file" accept="image/*" multiple hidden data-testid="gallery-upload" onChange={async (e) => {
                  const files = Array.from(e.target.files ?? []);
                  e.target.value = "";
                  if (!files.length) return;
                  const done = await upload(files);
                  addImages(done.map((m) => m.url));
                }} />
              </div>
            </div>
            {gallery.length === 0 ? (
              <div className="rounded border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                <ImageIcon className="mx-auto mb-2 h-6 w-6" /> Upload several photos at once, then add captions and arrange their order.
              </div>
            ) : (
              <ul className="space-y-3">
                {gallery.map((g, i) => (
                  <li key={g.key} className="flex items-center gap-3 rounded border border-border p-2">
                    <span className="flex flex-col">
                      <button type="button" className="btn btn-ghost p-1" disabled={i === 0} onClick={() => moveImg(i, -1)} aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
                      <button type="button" className="btn btn-ghost p-1" disabled={i === gallery.length - 1} onClick={() => moveImg(i, 1)} aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
                    </span>
                    <img src={g.image_url} alt="" className="h-16 w-24 shrink-0 rounded object-cover" />
                    <input className="admin-input" placeholder="Caption (e.g. Front elevation)" value={g.caption} onChange={(e) => setGallery((x) => x.map((it, k) => (k === i ? { ...it, caption: e.target.value } : it)))} />
                    <button type="button" className={cn("btn btn-ghost btn-sm whitespace-nowrap", d.cover_image_url === g.image_url && "text-earth")} onClick={() => set("cover_image_url", g.image_url)} title="Use as cover">
                      {d.cover_image_url === g.image_url ? "Cover ✓" : "Set cover"}
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm text-destructive" onClick={() => setGallery((x) => x.filter((_, k) => k !== i))} aria-label="Remove from gallery"><Trash2 className="h-4 w-4" /></button>
                  </li>
                ))}
              </ul>
            )}
            <MediaPickerModal open={picker} multiple onClose={() => setPicker(false)} onPick={addImages} />
          </section>
        </div>

        <aside className="space-y-6">
          <section className="admin-card space-y-4 p-5">
            <h2 className="font-display text-2xl">Publishing</h2>
            <Toggle checked={d.is_published} onChange={(v) => set("is_published", v)} label={d.is_published ? "Published (visible on website)" : "Draft (hidden)"} />
            <Toggle checked={d.is_featured} onChange={(v) => set("is_featured", v)} label="Feature on homepage" />
            <div className="flex flex-col gap-2 pt-2">
              <button type="button" className="btn btn-primary" disabled={saving || uploading} onClick={() => save(true)}>
                {saving && <Spinner />} {d.is_published && !isNew ? "Save changes" : "Publish"}
              </button>
              <button type="button" className="btn btn-outline" disabled={saving || uploading} onClick={() => save(false)}>Save as draft</button>
            </div>
          </section>
          <section className="admin-card p-5">
            <Field label="Cover photo *" error={errors.cover_image_url}>
              <ImageField value={d.cover_image_url} onChange={(u) => set("cover_image_url", u)} />
            </Field>
          </section>
        </aside>
      </div>
    </div>
  );
}
