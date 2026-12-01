import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, ExternalLink, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import type { Category, Project } from "@/lib/types";
import { cn, errorMessage } from "@/lib/utils";
import { Badge, ConfirmModal, Empty, ErrorBox, Loading, PageHeader, Toggle } from "../ui";
import { invalidateTable } from "../CollectionManager";

export function useAdminProjects() {
  return useQuery({
    queryKey: ["admin", "projects"],
    queryFn: async () => {
      const { data, error } = await supabase.from("projects").select("*, category:categories(name), images:project_images(id)").order("sort_order").order("created_at");
      if (error) throw new Error(error.message);
      return data as (Project & { images: { id: string }[] })[];
    },
  });
}

export function useAdminCategories() {
  return useQuery({
    queryKey: ["admin", "categories", "all"],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").order("sort_order");
      if (error) throw new Error(error.message);
      return data as Category[];
    },
  });
}

export default function ProjectsAdmin() {
  const qc = useQueryClient();
  const { data: projects = [], isLoading, error } = useAdminProjects();
  const { data: categories = [] } = useAdminCategories();
  const [status, setStatus] = useState<"all" | "published" | "draft">("all");
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [deleting, setDeleting] = useState<Project | null>(null);

  const filtered = useMemo(
    () =>
      projects.filter(
        (p) =>
          (status === "all" || (status === "published" ? p.is_published : !p.is_published)) &&
          (cat === "all" || p.category_id === cat) &&
          (!q || p.name.toLowerCase().includes(q.toLowerCase())),
      ),
    [projects, status, cat, q],
  );
  const canReorder = status === "all" && cat === "all" && !q;

  const patch = useMutation({
    mutationFn: async ({ id, values }: { id: string; values: Partial<Project> }) => {
      const { error } = await supabase.from("projects").update(values).eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidateTable(qc, "projects"),
    onError: (e) => toast.error(errorMessage(e)),
  });

  const move = useMutation({
    mutationFn: async ({ index, dir }: { index: number; dir: -1 | 1 }) => {
      const list = [...projects];
      const [x] = list.splice(index, 1);
      list.splice(index + dir, 0, x);
      await Promise.all(list.map((p, i) => (p.sort_order === i ? null : supabase.from("projects").update({ sort_order: i }).eq("id", p.id))).filter(Boolean));
    },
    onSuccess: () => invalidateTable(qc, "projects"),
    onError: (e) => toast.error(errorMessage(e)),
  });

  const remove = useMutation({
    mutationFn: async (p: Project) => {
      const { error } = await supabase.from("projects").delete().eq("id", p.id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Project deleted");
      setDeleting(null);
      invalidateTable(qc, "projects");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <div>
      <PageHeader
        title="Projects"
        description="Add, edit, publish and order the portfolio. Published projects appear on the website immediately."
        actions={
          <>
            <Link to="/admin/categories" className="btn btn-outline">Categories</Link>
            <Link to="/admin/projects/new" className="btn btn-primary"><Plus className="h-4 w-4" /> New project</Link>
          </>
        }
      />
      <div className="mb-4 flex flex-wrap gap-2">
        <input className="admin-input max-w-xs" placeholder="Search projects…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="admin-input w-auto" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
        </select>
        <select className="admin-input w-auto" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <ErrorBox error={error} />
      {isLoading ? (
        <Loading />
      ) : filtered.length === 0 ? (
        <Empty>No projects match. <Link to="/admin/projects/new" className="text-earth underline">Create one</Link>.</Empty>
      ) : (
        <ul className="admin-card divide-y divide-border">
          {filtered.map((p, i) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap sm:gap-4">
              {canReorder && (
                <div className="flex flex-col">
                  <button type="button" className="btn btn-ghost p-1" disabled={i === 0 || move.isPending} onClick={() => move.mutate({ index: i, dir: -1 })} aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
                  <button type="button" className="btn btn-ghost p-1" disabled={i === filtered.length - 1 || move.isPending} onClick={() => move.mutate({ index: i, dir: 1 })} aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
                </div>
              )}
              <Link to={`/admin/projects/${p.id}`} className="h-16 w-24 shrink-0 overflow-hidden rounded bg-secondary">
                {p.cover_image_url && <img src={p.cover_image_url} alt="" className="h-full w-full object-cover" loading="lazy" />}
              </Link>
              <div className="min-w-0 flex-1">
                <Link to={`/admin/projects/${p.id}`} className="block truncate text-sm font-semibold hover:text-earth">{p.name}</Link>
                <p className="text-xs text-muted-foreground">
                  {p.category?.name ?? "Uncategorised"} · {p.status === "Completed" ? "Completed" : "Design study"} · {p.images.length} photo{p.images.length === 1 ? "" : "s"}
                </p>
                <div className="mt-1 flex gap-1.5">
                  {p.is_published ? <Badge tone="green">Published</Badge> : <Badge tone="amber">Draft</Badge>}
                  {p.is_featured && <Badge tone="blue">Featured</Badge>}
                </div>
              </div>
              <div className="flex w-full items-center justify-end gap-1 sm:w-auto">
                <div className="mr-2"><Toggle checked={p.is_published} onChange={(v) => patch.mutate({ id: p.id, values: { is_published: v } }, { onSuccess: () => toast.success(v ? "Published" : "Moved to drafts") })} label="Live" /></div>
                <button type="button" title={p.is_featured ? "Remove from homepage" : "Feature on homepage"} className={cn("btn btn-ghost btn-sm", p.is_featured && "text-amber-500")} onClick={() => patch.mutate({ id: p.id, values: { is_featured: !p.is_featured } })}>
                  <Star className="h-4 w-4" fill={p.is_featured ? "currentColor" : "none"} />
                </button>
                {p.is_published && (
                  <a href={`/projects/${p.slug}`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm" title="View on website"><ExternalLink className="h-4 w-4" /></a>
                )}
                <Link to={`/admin/projects/${p.id}`} className="btn btn-ghost btn-sm" aria-label="Edit"><Pencil className="h-4 w-4" /></Link>
                <button type="button" className="btn btn-ghost btn-sm text-destructive" onClick={() => setDeleting(p)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <ConfirmModal
        open={Boolean(deleting)}
        title="Delete project?"
        message={<>“{deleting?.name}” and its gallery will be permanently removed from the website. Uploaded photos stay in the Media library.</>}
        busy={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting)}
      />
    </div>
  );
}
