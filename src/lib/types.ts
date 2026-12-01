export type SiteSettings = {
  id: number;
  site_name: string;
  short_name: string;
  tagline: string;
  description: string;
  logo_url: string | null;
  favicon_url: string | null;
  phone: string | null;
  landline: string | null;
  email: string | null;
  address: string | null;
  hours: string | null;
  contact_note: string | null;
  whatsapp_number: string | null;
  whatsapp_message: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  youtube_url: string | null;
  footer_tags: string | null;
  seo_title: string | null;
  seo_description: string | null;
  og_image_url: string | null;
  updated_at: string;
};

export type TitleBody = { title: string; body: string };
export type Cta = { eyebrow: string; title: string; body: string };

export type StudioContent = {
  about_headline: string;
  about_intro: string;
  about_pillars: TitleBody[];
  philosophy: TitleBody[];
  process: { number: string; title: string; body: string }[];
  cta: Cta;
};

// Page content is edited through typed forms; on the public side we read it loosely.
export type PageContent = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

export type HeroSlide = {
  id: string;
  image_url: string;
  title: string;
  text: string;
  sort_order: number;
  is_active: boolean;
};

export type Category = { id: string; name: string; sort_order: number };

export type ProjectStatus = "Completed" | "Design Study";

export type ProjectImage = {
  id: string;
  project_id: string;
  image_url: string;
  caption: string;
  sort_order: number;
};

export type Project = {
  id: string;
  slug: string;
  name: string;
  category_id: string | null;
  status: ProjectStatus;
  location: string;
  year: string;
  completion_date: string | null;
  cover_image_url: string | null;
  summary: string;
  overview: string;
  concept: string;
  highlights: string[];
  interior: string;
  materials: string;
  is_published: boolean;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  category?: { name: string } | null;
  images?: ProjectImage[];
};

export type Service = {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
};

export type Testimonial = { id: string; quote: string; attribution: string; sort_order: number; is_active: boolean };

export type TeamMember = {
  id: string;
  name: string;
  designation: string;
  message: string;
  photo_url: string | null;
  is_founder: boolean;
  sort_order: number;
  is_active: boolean;
};

export type Award = { id: string; title: string; year: string; description: string; sort_order: number; is_active: boolean };

export type ShowcaseItem = { id: string; section: "interior" | "exterior"; image_url: string; title: string; sort_order: number };

export type Media = {
  id: string;
  url: string;
  storage_path: string | null;
  filename: string;
  alt: string;
  mime_type: string | null;
  size_bytes: number | null;
  created_at: string;
};

export type Enquiry = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  project_type: string;
  project_location: string;
  budget: string;
  start_date: string;
  brief: string;
  status: "new" | "contacted" | "closed";
  created_at: string;
};
