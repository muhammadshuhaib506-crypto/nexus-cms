import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { CollectionManager } from "../CollectionManager";
import { PageContentEditor } from "../PageContentEditor";
import { PAGE_SCHEMAS } from "../pageSchemas";
import { PageHeader } from "../ui";

export function PagesAdmin() {
  const [key, setKey] = useState<string | null>(null);
  const schema = PAGE_SCHEMAS.find((s) => s.key === key);
  if (schema) {
    return (
      <div>
        <button type="button" onClick={() => setKey(null)} className="mb-3 text-xs text-muted-foreground hover:text-foreground">← All pages</button>
        <PageContentEditor key={schema.key} schema={schema} />
      </div>
    );
  }
  return (
    <div>
      <PageHeader title="Pages" description="Edit the text and images of every page. The homepage has its own section." />
      <ul className="admin-card divide-y divide-border">
        {PAGE_SCHEMAS.map((s) => (
          <li key={s.key}>
            <button type="button" onClick={() => setKey(s.key)} className="flex w-full items-center justify-between gap-4 p-4 text-left hover:bg-secondary/60">
              <span>
                <span className="block text-sm font-semibold">{s.title}</span>
                <span className="block text-xs text-muted-foreground">{s.description}</span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const ServicesAdmin = () => (
  <CollectionManager
    config={{
      table: "services",
      title: "Services",
      description: "Services appear on the Services page, the homepage (first six) and the footer.",
      itemLabel: "Service",
      imageKey: "image_url",
      titleKey: "title",
      subtitleKey: "description",
      activeKey: "is_active",
      defaults: { is_active: true },
      fields: [
        { key: "title", label: "Service name", type: "text", required: true, maxLength: 120 },
        { key: "description", label: "Description", type: "textarea", rows: 4 },
        { key: "image_url", label: "Image", type: "image" },
        { key: "is_active", label: "Show on website", type: "toggle" },
      ],
    }}
  />
);

export const TestimonialsAdmin = () => (
  <CollectionManager
    config={{
      table: "testimonials",
      title: "Testimonials",
      description: "Client reviews shown on the homepage.",
      itemLabel: "Testimonial",
      titleKey: "attribution",
      subtitleKey: "quote",
      activeKey: "is_active",
      defaults: { is_active: true },
      fields: [
        { key: "quote", label: "Testimonial", type: "textarea", rows: 7, required: true },
        { key: "attribution", label: "Client name & place", type: "text", required: true },
        { key: "is_active", label: "Show on website", type: "toggle" },
      ],
    }}
  />
);

export const TeamAdmin = () => (
  <CollectionManager
    config={{
      table: "team_members",
      title: "Team",
      description: "The member marked as founder appears on the Founder page; other members appear in a team section on the About page.",
      itemLabel: "Team member",
      imageKey: "photo_url",
      titleKey: "name",
      subtitleKey: "designation",
      activeKey: "is_active",
      defaults: { is_active: true, is_founder: false },
      fields: [
        { key: "name", label: "Name", type: "text", required: true },
        { key: "designation", label: "Designation", type: "text" },
        { key: "message", label: "Message / bio", type: "textarea", rows: 5, hint: "For the founder this is the message shown on the Founder page." },
        { key: "photo_url", label: "Photo", type: "image" },
        { key: "is_founder", label: "This is the founder", type: "toggle" },
        { key: "is_active", label: "Show on website", type: "toggle" },
      ],
    }}
  />
);

export const AwardsAdmin = () => (
  <CollectionManager
    config={{
      table: "awards",
      title: "Awards & achievements",
      description: "When at least one award is visible, an Awards section appears on the About page.",
      itemLabel: "Award",
      titleKey: "title",
      subtitleKey: "year",
      activeKey: "is_active",
      defaults: { is_active: true },
      fields: [
        { key: "title", label: "Award / achievement", type: "text", required: true },
        { key: "year", label: "Year", type: "text" },
        { key: "description", label: "Description", type: "textarea", rows: 3 },
        { key: "is_active", label: "Show on website", type: "toggle" },
      ],
    }}
  />
);

export const CategoriesAdmin = () => (
  <CollectionManager
    config={{
      table: "categories",
      title: "Project categories",
      description: "Categories are used for the filter on the Projects page and the enquiry form. Deleting a category leaves its projects uncategorised.",
      itemLabel: "Category",
      titleKey: "name",
      fields: [{ key: "name", label: "Category name", type: "text", required: true, maxLength: 80 }],
    }}
  />
);
