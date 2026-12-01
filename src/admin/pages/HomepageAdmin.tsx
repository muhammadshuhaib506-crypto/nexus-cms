import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { cn, errorMessage } from "@/lib/utils";
import { PageHeader, Toggle, Loading } from "../ui";
import { CollectionManager, invalidateTable } from "../CollectionManager";
import { PageContentEditor } from "../PageContentEditor";
import { HOME_SCHEMA, type PageSchema } from "../pageSchemas";
import { useAdminProjects } from "./ProjectsAdmin";

const SECTION_TOGGLES: [string, string][] = [
  ["about", "About teaser"],
  ["philosophy", "Design philosophy"],
  ["featured", "Featured projects"],
  ["interior", "Interior gallery"],
  ["exterior", "Exterior gallery"],
  ["services", "Services"],
  ["process", "Process"],
  ["testimonials", "Testimonials"],
  ["cta", "Closing call-to-action"],
];

const HOME_WITH_TOGGLES: PageSchema = {
  ...HOME_SCHEMA,
  sections: [
    {
      title: "Visible sections",
      fields: [{ key: "sections", label: "Show these sections on the homepage", type: "group", fields: SECTION_TOGGLES.map(([key, label]) => ({ key, label, type: "toggle" as const })) }],
    },
    ...HOME_SCHEMA.sections,
  ],
};

const TABS = ["Hero slider", "Sections & text", "Featured projects", "Interior gallery", "Exterior gallery"] as const;

export default function HomepageAdmin() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Hero slider");
  return (
    <div>
      <PageHeader title="Homepage" description="Manage the hero slider, featured projects, gallery images, section headings and which sections are shown." />
      <div className="mb-6 flex gap-1 overflow-x-auto border-b border-border">
        {TABS.map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} className={cn("whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium", tab === t ? "border-earth text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}>
            {t}
          </button>
        ))}
      </div>
      {tab === "Hero slider" && (
        <CollectionManager
          config={{
            table: "hero_slides",
            title: "Hero slider",
            itemLabel: "Slide",
            hideHeader: true,
            imageKey: "image_url",
            titleKey: "title",
            subtitleKey: "text",
            activeKey: "is_active",
            defaults: { is_active: true },
            fields: [
              { key: "image_url", label: "Slide image", type: "image", required: true, hint: "Landscape photos at least 1600px wide work best." },
              { key: "title", label: "Headline", type: "textarea", rows: 2, required: true, hint: "Press Enter for a line break." },
              { key: "text", label: "Supporting text", type: "textarea", rows: 2 },
              { key: "is_active", label: "Show this slide", type: "toggle" },
            ],
          }}
        />
      )}
      {tab === "Sections & text" && <PageContentEditor schema={HOME_WITH_TOGGLES} embedded />}
      {tab === "Featured projects" && <FeaturedPicker />}
      {(tab === "Interior gallery" || tab === "Exterior gallery") && (
        <CollectionManager
          key={tab}
          config={{
            table: "showcase_items",
            title: tab,
            itemLabel: "Image",
            hideHeader: true,
            imageKey: "image_url",
            titleKey: "title",
            filter: { column: "section", value: tab === "Interior gallery" ? "interior" : "exterior" },
            fields: [
              { key: "image_url", label: "Image", type: "image", required: true },
              { key: "title", label: "Caption", type: "text" },
            ],
          }}
        />
      )}
    </div>
  );
}

function FeaturedPicker() {
  const qc = useQueryClient();
  const { data: projects = [], isLoading } = useAdminProjects();
  const toggle = useMutation({
    mutationFn: async ({ id, v }: { id: string; v: boolean }) => {
      const { error } = await supabase.from("projects").update({ is_featured: v }).eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidateTable(qc, "projects"),
    onError: (e) => toast.error(errorMessage(e)),
  });
  if (isLoading) return <Loading />;
  const featuredCount = projects.filter((p) => p.is_featured && p.is_published).length;
  return (
    <div>
      <p className="mb-4 text-sm text-muted-foreground">
        The homepage shows up to 3 featured, published projects (completed projects first). Currently featured: <strong>{featuredCount}</strong>. Project order is set on the <Link to="/admin/projects" className="text-earth underline">Projects</Link> page.
      </p>
      <ul className="admin-card divide-y divide-border">
        {projects.map((p) => (
          <li key={p.id} className="flex items-center gap-4 p-3">
            <img src={p.cover_image_url ?? ""} alt="" className="h-12 w-16 shrink-0 rounded bg-secondary object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{p.name}</p>
              <p className="text-xs text-muted-foreground">{p.is_published ? "Published" : "Draft — won't show until published"}</p>
            </div>
            <Toggle checked={p.is_featured} onChange={(v) => toggle.mutate({ id: p.id, v })} label="Featured" />
          </li>
        ))}
      </ul>
    </div>
  );
}
