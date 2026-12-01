import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { FileText, FolderPlus, Home, Image, Inbox, Settings, Upload } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { ErrorBox, PageHeader } from "../ui";

type Stats = {
  total: number;
  published: number;
  drafts: number;
  services: number;
  testimonials: number;
  media: number;
  newEnquiries: number;
  activity: { id: number; entity: string; action: string; label: string | null; created_at: string }[];
};

async function count(table: string, filter?: (q: any) => any) { // eslint-disable-line @typescript-eslint/no-explicit-any
  let q = supabase.from(table).select("id", { count: "exact", head: true });
  if (filter) q = filter(q);
  const { count: c, error } = await q;
  if (error) throw new Error(error.message);
  return c ?? 0;
}

const ENTITY: Record<string, string> = {
  projects: "Project",
  project_images: "Gallery",
  services: "Service",
  testimonials: "Testimonial",
  team_members: "Team member",
  awards: "Award",
  hero_slides: "Homepage slide",
  showcase_items: "Showcase image",
  categories: "Category",
  site_settings: "Website settings",
  page_content: "Page",
  media: "Image",
};
const ACTION: Record<string, string> = { insert: "added", update: "updated", delete: "deleted" };

function timeAgo(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function Dashboard() {
  const { data, error } = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: async (): Promise<Stats> => {
      const [total, published, services, testimonials, media, newEnquiries, act] = await Promise.all([
        count("projects"),
        count("projects", (q) => q.eq("is_published", true)),
        count("services"),
        count("testimonials"),
        count("media"),
        count("enquiries", (q) => q.eq("status", "new")),
        supabase.from("activity_log").select("*").order("created_at", { ascending: false }).limit(12),
      ]);
      if (act.error) throw new Error(act.error.message);
      return { total, published, drafts: total - published, services, testimonials, media, newEnquiries, activity: act.data ?? [] };
    },
  });

  const cards = [
    { label: "Total projects", value: data?.total, to: "/admin/projects" },
    { label: "Published", value: data?.published, to: "/admin/projects" },
    { label: "Drafts", value: data?.drafts, to: "/admin/projects" },
    { label: "Services", value: data?.services, to: "/admin/services" },
    { label: "Images", value: data?.media, to: "/admin/media" },
    { label: "New enquiries", value: data?.newEnquiries, to: "/admin/enquiries", highlight: Boolean(data?.newEnquiries) },
  ];

  const actions = [
    { label: "Add a project", to: "/admin/projects/new", icon: FolderPlus },
    { label: "Upload images", to: "/admin/media", icon: Upload },
    { label: "Edit homepage", to: "/admin/homepage", icon: Home },
    { label: "Edit pages", to: "/admin/pages", icon: FileText },
    { label: "View enquiries", to: "/admin/enquiries", icon: Inbox },
    { label: "Website settings", to: "/admin/settings", icon: Settings },
  ];

  return (
    <div>
      <PageHeader title="Dashboard" description="An overview of your website content." actions={<a className="btn btn-outline" href="/" target="_blank" rel="noreferrer">Open website</a>} />
      <ErrorBox error={error} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className={`admin-card p-4 transition-colors hover:border-earth ${c.highlight ? "border-earth bg-earth/5" : ""}`}>
            <p className="text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground">{c.label}</p>
            <p className="mt-2 font-display text-4xl text-foreground">{c.value ?? "–"}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className="admin-card p-5 lg:col-span-2">
          <h2 className="mb-4 font-display text-2xl">Quick actions</h2>
          <div className="grid grid-cols-2 gap-2">
            {actions.map((a) => (
              <Link key={a.label} to={a.to} className="flex items-center gap-2 rounded border border-border p-3 text-sm hover:border-earth hover:text-earth">
                <a.icon className="h-4 w-4 shrink-0" /> {a.label}
              </Link>
            ))}
          </div>
        </section>
        <section className="admin-card p-5 lg:col-span-3">
          <h2 className="mb-4 font-display text-2xl">Recent updates</h2>
          {!data?.activity.length ? (
            <p className="text-sm text-muted-foreground">No changes yet. Edits you make will be listed here.</p>
          ) : (
            <ul className="divide-y divide-border">
              {data.activity.map((a) => (
                <li key={a.id} className="flex items-start justify-between gap-3 py-2.5 text-sm">
                  <span className="min-w-0">
                    <span className="font-medium">{ENTITY[a.entity] ?? a.entity}</span> {ACTION[a.action] ?? a.action}
                    {a.label && <span className="text-muted-foreground"> — {a.label.replace(/\n/g, " ")}</span>}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(a.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground"><Image className="h-3.5 w-3.5" /> Changes publish to the live website instantly.</p>
    </div>
  );
}
