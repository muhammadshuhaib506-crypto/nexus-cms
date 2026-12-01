// Generates src/lib/fallbackData.json from the original content, used when the site
// runs without a database connection (e.g. before Supabase is configured).
import { writeFileSync } from "node:fs";
import * as C from "./original-content.mjs";
let n = 0;
const id = () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;
const now = "2026-12-01T00:00:00Z";
const categories = C.categories.map((name, i) => ({ id: id(), name, sort_order: i }));
const catId = (name) => categories.find((c) => c.name === name)?.id ?? null;
const projects = C.projects.map((p, i) => {
  const pid = id();
  return {
    id: pid, slug: p.slug, name: p.name, category_id: catId(p.category), status: p.status, location: p.location, year: p.year,
    completion_date: null, cover_image_url: p.cover, summary: p.summary, overview: p.overview, concept: p.concept,
    highlights: p.highlights, interior: p.interior, materials: p.materials, is_published: true, is_featured: p.featured,
    sort_order: i, created_at: now, updated_at: now, category: { name: p.category },
    images: p.gallery.map(([u, c], k) => ({ id: id(), project_id: pid, image_url: u, caption: c, sort_order: k })),
  };
});
const data = {
  settings: { id: 1, ...C.settings, updated_at: now },
  pages: C.pages,
  heroSlides: C.heroSlides.map((h, i) => ({ id: id(), ...h, sort_order: i, is_active: true })),
  categories,
  projects,
  services: C.services.map(([title, image_url, description], i) => ({ id: id(), title, image_url, description, sort_order: i, is_active: true })),
  testimonials: C.testimonials.map(([quote, attribution], i) => ({ id: id(), quote, attribution, sort_order: i, is_active: true })),
  team: [{ id: id(), ...C.founder, photo_url: null, is_founder: true, sort_order: 0, is_active: true }],
  awards: [],
  showcase: [
    ...C.interiorShowcase.map(([image_url, title], i) => ({ id: id(), section: "interior", image_url, title, sort_order: i })),
    ...C.exteriorShowcase.map(([image_url, title], i) => ({ id: id(), section: "exterior", image_url, title, sort_order: i })),
  ],
};
writeFileSync(new URL("../src/lib/fallbackData.json", import.meta.url), JSON.stringify(data));
console.log("fallbackData.json written");
