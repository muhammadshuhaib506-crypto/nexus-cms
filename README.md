# Nexus Architecture & Interior — Website + Admin CMS

A new, independent website for **Nexus Architecture and Interior** with a built-in admin dashboard.
All content, project details, contact information and the original client photographs from the previous
site are included and loaded into the database on setup.

- **Frontend:** React 18 + TypeScript + Vite + Tailwind CSS v4 (same design system as the original: Cormorant Garamond + Manrope, warm white / charcoal / earth palette)
- **Backend:** Supabase (PostgreSQL + Auth + Storage) with Row Level Security
- **Hosting:** any static host — Vercel config included (`vercel.json`)
- No dependency on Lovable or the previous site's backend.

---

## 1. Set up Supabase (≈10 minutes)

1. Create a free project at <https://supabase.com> (region: Mumbai `ap-south-1` is closest to Kerala).
2. Open **SQL Editor** and run these three files **in order** (paste each file's contents → Run):
   1. `supabase/migrations/0001_schema.sql` — tables, security policies, storage bucket
   2. `supabase/migrations/0002_seed.sql` — all original website content
   3. `supabase/migrations/0003_media_functions.sql` — image library helpers
   4. `supabase/migrations/0004_hardening.sql` — security hardening
3. **Authentication → Providers → Email:** keep Email enabled and **turn off "Allow new users to sign up"** (only invited admins should exist).
4. **Authentication → Users → Add user → Create new user:** enter the client's email and a strong password (tick *Auto confirm user*).
5. Make that user an admin — in the SQL Editor run:
   ```sql
   insert into public.admin_users (user_id, email)
   select id, email from auth.users where email = 'client@example.com';
   ```
6. **Authentication → URL Configuration:** set *Site URL* to the live domain (e.g. `https://nexusarchitectureandinteriors.com`) and add `https://nexusarchitectureandinteriors.com/admin/reset-password` to *Redirect URLs* (for "Forgot password").
7. **Project Settings → API:** copy the *Project URL* and the *anon public* key.

## 2. Run locally

```bash
cp .env.example .env        # paste the URL and anon key
npm install
npm run dev                 # http://localhost:5173  ·  admin: /admin
```

## 3. Deploy to Vercel

1. Push this folder to a new GitHub repository.
2. In Vercel: **Add New → Project → Import** the repo (framework: Vite — detected automatically).
3. Add environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Deploy, then add the custom domain under **Settings → Domains**.

`vercel.json` routes every page URL to the app so `/projects/...` and `/admin/...` work on refresh.

---

## Admin dashboard (`/admin`)

| Module | What the client can do |
|---|---|
| **Dashboard** | Totals (projects, published, drafts, services, images, new enquiries), recent changes, quick actions |
| **Projects** | Add / edit / delete; upload many photos at once; captions; reorder gallery; cover photo; category; status (Completed / Upcoming); location; year; completion date; highlights; publish or save as draft; feature on homepage; reorder projects; search & filter |
| **Categories** | Add / rename / reorder / delete project categories (used in filters and the enquiry form) |
| **Media library** | Upload (button or drag-and-drop), preview, alt text, copy link, **replace** (updates the image everywhere it is used), delete (warns if the image is in use) |
| **Homepage** | Hero slider (add/edit/reorder/hide slides), section on/off switches, all section headings, About teaser images, featured projects, interior & exterior galleries |
| **Pages** | Every heading, paragraph, image and list on About, Projects, Services, Process, Founder, Contact and Privacy pages, plus shared company content (intro, vision pillars, philosophy, process steps, call-to-action) and per-page SEO |
| **Services / Testimonials / Team / Awards** | Add, edit, delete, reorder, show/hide. The team member marked *founder* drives the Founder page; other members and any awards add sections to the About page automatically |
| **Enquiries** | Contact-form submissions with status (new / contacted / closed), email/phone links, delete |
| **Settings** | Logo, favicon, company name/tagline/description, phones, email, address, hours, WhatsApp number + message, Instagram / Facebook / YouTube links, SEO title/description, social sharing image |

Every change is written to the database and appears on the public site immediately.

### Security
- Email/password login via Supabase Auth; `/admin/*` routes are protected and the admin code is only downloaded after visiting `/admin`.
- Being signed in is not enough: the account must be listed in `admin_users`. All writes are enforced **in the database** by Row Level Security (`public.is_admin()`), so they cannot be bypassed from the browser.
- Visitors can read published content and submit enquiries only. Draft projects are invisible to the public.
- Uploads go to the `media` storage bucket; only admins can upload, replace or delete files.

---

## Project structure

```
public/images/            original client photographs + logo (bundled with the site)
supabase/migrations/      schema, seed content, helper functions
scripts/                  original-content.mjs (source text) → build-seed.mjs generates 0002_seed.sql
src/pages/                public pages (all content loaded from the database)
src/components/site/      header, footer, hero, CTA, social rail, SEO
src/admin/                admin dashboard
test/                     API security tests + end-to-end browser tests
```

## Tests

```bash
# API security (needs a running backend + an admin and a non-admin user)
SUPABASE_URL=... SUPABASE_ANON_KEY=... ADMIN_EMAIL=... ADMIN_PASSWORD=... USER_EMAIL=... USER_PASSWORD=... node test/api-security.test.mjs

# End-to-end (site served with `npm run build && npm run preview`)
BASE=http://127.0.0.1:4173 CHROME=/path/to/chrome <same env as above> node test/e2e.mjs
```

The end-to-end suite creates, edits, publishes, unpublishes and deletes test content, then restores
the originals. Run it against a staging project, not the live database.
