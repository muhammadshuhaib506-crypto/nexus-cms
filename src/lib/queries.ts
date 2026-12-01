import { useQuery } from "@tanstack/react-query";
import { supabase, supabaseConfigured } from "./supabase";
import type {
  Award,
  Category,
  HeroSlide,
  PageContent,
  Project,
  Service,
  ShowcaseItem,
  SiteSettings,
  StudioContent,
  TeamMember,
  Testimonial,
} from "./types";

async function unwrap<T>(p: PromiseLike<{ data: T | null; error: { message: string } | null }>): Promise<T> {
  const { data, error } = await p;
  if (error) throw new Error(error.message);
  return data as T;
}

const STALE = 60_000;

export function useSettings() {
  return useQuery({
    queryKey: ["site_settings"],
    staleTime: STALE,
    enabled: supabaseConfigured,
    queryFn: () => unwrap<SiteSettings>(supabase.from("site_settings").select("*").eq("id", 1).single()),
  });
}

export function usePage<T = PageContent>(key: string) {
  return useQuery({
    queryKey: ["page_content", key],
    staleTime: STALE,
    queryFn: async () => {
      const row = await unwrap<{ content: T } | null>(
        supabase.from("page_content").select("content").eq("key", key).maybeSingle(),
      );
      return (row?.content ?? {}) as T;
    },
  });
}

export const useStudio = () => usePage<StudioContent>("studio");

export function useHeroSlides() {
  return useQuery({
    queryKey: ["hero_slides", "public"],
    staleTime: STALE,
    queryFn: () =>
      unwrap<HeroSlide[]>(supabase.from("hero_slides").select("*").eq("is_active", true).order("sort_order")),
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    staleTime: STALE,
    queryFn: () => unwrap<Category[]>(supabase.from("categories").select("*").order("sort_order")),
  });
}

const PROJECT_SELECT = "*, category:categories(name), images:project_images(*)";

function sortImages(p: Project): Project {
  return { ...p, images: [...(p.images ?? [])].sort((a, b) => a.sort_order - b.sort_order) };
}

/** Published projects only (RLS also enforces this for visitors). */
export function usePublishedProjects() {
  return useQuery({
    queryKey: ["projects", "public"],
    staleTime: STALE,
    queryFn: async () =>
      (
        await unwrap<Project[]>(
          supabase.from("projects").select(PROJECT_SELECT).eq("is_published", true).order("sort_order"),
        )
      ).map(sortImages),
  });
}

export function useProject(slug: string | undefined) {
  return useQuery({
    queryKey: ["projects", "public", slug],
    enabled: Boolean(slug),
    staleTime: STALE,
    queryFn: async () => {
      const p = await unwrap<Project | null>(
        supabase.from("projects").select(PROJECT_SELECT).eq("slug", slug!).eq("is_published", true).maybeSingle(),
      );
      return p ? sortImages(p) : null;
    },
  });
}

export function useServices() {
  return useQuery({
    queryKey: ["services", "public"],
    staleTime: STALE,
    queryFn: () => unwrap<Service[]>(supabase.from("services").select("*").eq("is_active", true).order("sort_order")),
  });
}

export function useTestimonials() {
  return useQuery({
    queryKey: ["testimonials", "public"],
    staleTime: STALE,
    queryFn: () =>
      unwrap<Testimonial[]>(supabase.from("testimonials").select("*").eq("is_active", true).order("sort_order")),
  });
}

export function useTeam() {
  return useQuery({
    queryKey: ["team_members", "public"],
    staleTime: STALE,
    queryFn: () =>
      unwrap<TeamMember[]>(supabase.from("team_members").select("*").eq("is_active", true).order("sort_order")),
  });
}

export function useAwards() {
  return useQuery({
    queryKey: ["awards", "public"],
    staleTime: STALE,
    queryFn: () => unwrap<Award[]>(supabase.from("awards").select("*").eq("is_active", true).order("sort_order")),
  });
}

export function useShowcase(section: "interior" | "exterior") {
  return useQuery({
    queryKey: ["showcase_items", "public", section],
    staleTime: STALE,
    queryFn: () =>
      unwrap<ShowcaseItem[]>(supabase.from("showcase_items").select("*").eq("section", section).order("sort_order")),
  });
}

export { unwrap };
