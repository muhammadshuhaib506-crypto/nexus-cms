/** Describes the editable structure of each page's content (page_content.content). */
export type PField =
  | { key: string; label: string; type: "text" | "textarea" | "image" | "toggle"; hint?: string; rows?: number }
  | { key: string; label: string; type: "stringlist"; hint?: string; itemLabel?: string }
  | { key: string; label: string; type: "images"; hint?: string }
  | { key: string; label: string; type: "objlist"; hint?: string; itemLabel: string; fields: PField[] }
  | { key: string; label: string; type: "group"; hint?: string; fields: PField[] };

export type PageSchema = { key: string; title: string; description: string; publicPath: string; sections: { title: string; fields: PField[] }[] };

const hero = (): PField[] => [
  { key: "hero_image", label: "Banner image", type: "image" },
  { key: "hero_eyebrow", label: "Small label above title", type: "text" },
  { key: "hero_title", label: "Page title", type: "text" },
  { key: "hero_description", label: "Intro text", type: "textarea", rows: 2 },
];
const cta = (key = "cta", label = "Closing call-to-action"): PField => ({
  key,
  label,
  type: "group",
  hint: "Leave blank to use the site-wide call-to-action text.",
  fields: [
    { key: "eyebrow", label: "Small label", type: "text" },
    { key: "title", label: "Heading", type: "text" },
    { key: "body", label: "Text", type: "textarea", rows: 2 },
  ],
});
const seo = (): PField[] => [
  { key: "seo_title", label: "SEO title (browser tab & Google)", type: "text" },
  { key: "seo_description", label: "SEO description", type: "textarea", rows: 2 },
];
const titleBody: PField[] = [
  { key: "title", label: "Title", type: "text" },
  { key: "body", label: "Text", type: "textarea", rows: 3 },
];

export const PAGE_SCHEMAS: PageSchema[] = [
  {
    key: "studio",
    title: "Company content (shared)",
    description: "About text, vision pillars, design philosophy and process steps — shown on the homepage, About and Process pages.",
    publicPath: "/about",
    sections: [
      {
        title: "About the company",
        fields: [
          { key: "about_headline", label: "Headline", type: "text" },
          { key: "about_intro", label: "Company introduction", type: "textarea", rows: 7 },
          { key: "about_pillars", label: "Vision & commitment pillars", type: "objlist", itemLabel: "Pillar", fields: titleBody },
        ],
      },
      { title: "Design philosophy", fields: [{ key: "philosophy", label: "Principles", type: "objlist", itemLabel: "Principle", fields: titleBody }] },
      {
        title: "Design process",
        fields: [
          {
            key: "process",
            label: "Process stages",
            type: "objlist",
            itemLabel: "Stage",
            fields: [
              { key: "number", label: "Number (e.g. 01)", type: "text" },
              { key: "title", label: "Title", type: "text" },
              { key: "body", label: "Description", type: "textarea", rows: 2 },
            ],
          },
        ],
      },
      { title: "Default call-to-action", fields: [cta("cta", "Call-to-action band (used on all pages)")] },
    ],
  },
  {
    key: "about",
    title: "About Us page",
    description: "Banner, studio section, side image, guiding-principle images, team and awards headings.",
    publicPath: "/about",
    sections: [
      { title: "Banner", fields: hero() },
      {
        title: "The studio",
        fields: [
          { key: "studio_eyebrow", label: "Small label", type: "text" },
          { key: "studio_heading", label: "Heading", type: "text" },
          { key: "studio_paragraph", label: "Second paragraph (the first is the company introduction)", type: "textarea", rows: 3 },
          { key: "side_image", label: "Side image", type: "image" },
          { key: "side_image_alt", label: "Side image description (alt text)", type: "text" },
          { key: "side_caption", label: "Side image caption", type: "text" },
        ],
      },
      {
        title: "What guides us",
        fields: [
          { key: "guide_eyebrow", label: "Small label", type: "text" },
          { key: "guide_heading", label: "Heading", type: "text" },
          { key: "guide_images", label: "Images (one per principle, in order)", type: "images" },
        ],
      },
      {
        title: "Team & awards headings",
        fields: [
          { key: "team_eyebrow", label: "Team label", type: "text", hint: "The team section appears when you add team members (other than the founder)." },
          { key: "team_heading", label: "Team heading", type: "text" },
          { key: "awards_eyebrow", label: "Awards label", type: "text", hint: "The awards section appears when you add awards." },
          { key: "awards_heading", label: "Awards heading", type: "text" },
        ],
      },
      { title: "SEO", fields: seo() },
    ],
  },
  {
    key: "projects",
    title: "Projects page",
    description: "Projects listing banner, labels and calls-to-action (the projects themselves are under Projects).",
    publicPath: "/projects",
    sections: [
      { title: "Banner", fields: hero() },
      {
        title: "Listing",
        fields: [
          { key: "intro_note", label: "Note above filters", type: "text" },
          { key: "completed_label", label: "Label for completed projects", type: "text" },
          { key: "study_label", label: "Label for design studies", type: "text" },
        ],
      },
      { title: "Calls-to-action", fields: [cta("cta", "Projects list CTA"), cta("detail_cta", "Project detail page CTA")] },
      { title: "SEO", fields: seo() },
    ],
  },
  {
    key: "services",
    title: "Services page",
    description: "Services page banner and CTA (services themselves are under Services).",
    publicPath: "/services",
    sections: [
      { title: "Banner", fields: hero() },
      { title: "Listing", fields: [{ key: "link_label", label: "Link text under each service", type: "text" }] },
      { title: "Call-to-action", fields: [cta()] },
      { title: "SEO", fields: seo() },
    ],
  },
  {
    key: "process",
    title: "Process page",
    description: "Banner, 'what to expect' section and CTA. Process stages are edited in Company content.",
    publicPath: "/process",
    sections: [
      { title: "Banner", fields: hero() },
      {
        title: "What you can expect",
        fields: [
          { key: "expect_eyebrow", label: "Small label", type: "text" },
          { key: "expect_heading", label: "Heading", type: "text" },
          { key: "expect_body", label: "Text", type: "textarea", rows: 3 },
          { key: "expect_image", label: "Image", type: "image" },
        ],
      },
      { title: "Call-to-action", fields: [cta()] },
      { title: "SEO", fields: seo() },
    ],
  },
  {
    key: "founder",
    title: "Founder page",
    description: "Banner and headings. The founder's name, title, message and photo are edited under Team.",
    publicPath: "/founder",
    sections: [
      { title: "Banner", fields: hero() },
      {
        title: "Content",
        fields: [
          { key: "message_eyebrow", label: "Label above the message", type: "text" },
          { key: "highlights_heading", label: "Projects heading", type: "text" },
          { key: "highlights_label", label: "Projects label", type: "text" },
        ],
      },
      { title: "Call-to-action", fields: [cta()] },
      { title: "SEO", fields: seo() },
    ],
  },
  {
    key: "contact",
    title: "Contact page",
    description: "Banner, form text and dropdown options. Phone, email and address are in Website Settings.",
    publicPath: "/contact",
    sections: [
      {
        title: "Banner",
        fields: [
          { key: "hero_image", label: "Banner image", type: "image" },
          { key: "hero_eyebrow", label: "Small label", type: "text" },
          { key: "hero_title", label: "Title", type: "text" },
        ],
      },
      {
        title: "Enquiry form",
        fields: [
          { key: "form_eyebrow", label: "Small label", type: "text" },
          { key: "form_heading", label: "Heading", type: "text" },
          { key: "budget_options", label: "Budget options", type: "stringlist", itemLabel: "Option" },
          { key: "start_options", label: "Start date options", type: "stringlist", itemLabel: "Option" },
          { key: "success_title", label: "Thank-you heading", type: "text" },
          { key: "success_body", label: "Thank-you message", type: "textarea", rows: 2 },
          { key: "side_image", label: "Image under contact details", type: "image" },
        ],
      },
      { title: "SEO", fields: seo() },
    ],
  },
  {
    key: "privacy",
    title: "Privacy Policy",
    description: "Privacy policy banner and sections.",
    publicPath: "/privacy",
    sections: [
      { title: "Banner", fields: hero() },
      { title: "Policy sections", fields: [{ key: "sections", label: "Sections", type: "objlist", itemLabel: "Section", fields: [{ key: "title", label: "Heading", type: "text" }, { key: "body", label: "Text (blank line = new paragraph)", type: "textarea", rows: 5 }] }] },
      { title: "SEO", fields: seo() },
    ],
  },
];

export const HOME_SCHEMA: PageSchema = {
  key: "home",
  title: "Homepage text",
  description: "Section headings and the About teaser.",
  publicPath: "/",
  sections: [
    {
      title: "About teaser",
      fields: [
        {
          key: "about",
          label: "About teaser",
          type: "group",
          hint: "Headline and text come from Company content.",
          fields: [
            { key: "eyebrow", label: "Small label", type: "text" },
            { key: "image_main", label: "Main image", type: "image" },
            { key: "image_main_alt", label: "Main image description", type: "text" },
            { key: "image_secondary", label: "Small overlapping image", type: "image" },
            { key: "image_secondary_alt", label: "Small image description", type: "text" },
            { key: "link_label", label: "Link text", type: "text" },
          ],
        },
      ],
    },
    ...(
      [
        ["philosophy", "Design philosophy section", false],
        ["featured", "Featured projects section", true],
        ["interior", "Interior gallery section", true],
        ["exterior", "Exterior gallery section", true],
        ["services", "Services section", true],
        ["process", "Process section", true],
      ] as const
    ).map(([key, label, link]) => ({
      title: label,
      fields: [
        {
          key,
          label,
          type: "group" as const,
          fields: [
            { key: "eyebrow", label: "Small label", type: "text" as const },
            { key: "heading", label: "Heading", type: "text" as const },
            ...(link ? [{ key: "link_label", label: "Link text", type: "text" as const }] : []),
          ],
        },
      ],
    })),
    { title: "Testimonials section", fields: [{ key: "testimonials", label: "Testimonials section", type: "group", fields: [{ key: "eyebrow", label: "Small label", type: "text" }] }] },
  ],
};
