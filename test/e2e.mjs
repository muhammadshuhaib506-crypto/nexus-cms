// End-to-end browser tests. Requires the site running (vite preview) against a seeded backend.
// Usage: BASE=http://127.0.0.1:4173 ADMIN_EMAIL=... ADMIN_PASSWORD=... USER_EMAIL=... USER_PASSWORD=... CHROME=/usr/bin/google-chrome node test/e2e.mjs
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import * as C from "../scripts/original-content.mjs";

const BASE = process.env.BASE ?? "http://127.0.0.1:4173";
const SHOTS = path.resolve("test/screenshots");
fs.mkdirSync(SHOTS, { recursive: true });
let pass = 0, fail = 0;
const failures = [];
function check(name, ok, extra = "") {
  ok ? pass++ : (fail++, failures.push(name));
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`);
}
const norm = (s) => String(s).replace(/\s+/g, " ").trim();

const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ["--no-sandbox"] });
// The sandbox has no route to Google Fonts etc.; abort external requests so pages can settle.
const origNewContext = browser.newContext.bind(browser);
browser.newContext = async (opts) => {
  const c = await origNewContext(opts);
  c.setDefaultTimeout(15000);
  await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  return c;
};
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
ctx.setDefaultTimeout(15000);
const page = await ctx.newPage();
const consoleErrors = [];
page.on("console", (m) => m.type() === "error" && consoleErrors.push(`${page.url()}: ${m.text()}`));
page.on("pageerror", (e) => consoleErrors.push(`${page.url()}: ${e.message}`));

async function settle(p = page) {
  await p.waitForLoadState("networkidle");
  // Scroll through the page so lazy images and reveal animations trigger.
  await p.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, 0);
  });
  await p.waitForLoadState("networkidle");
  await p.waitForTimeout(300);
}

async function brokenImages(p = page) {
  return p.evaluate(async () => {
    const imgs = [...document.querySelectorAll("img")];
    imgs.forEach((i) => (i.loading = "eager"));
    const wait = (i) => (i.complete ? null : new Promise((r) => { i.addEventListener("load", r); i.addEventListener("error", r); setTimeout(r, 8000); }));
    await Promise.all(imgs.map(wait));
    const bad = imgs.filter((i) => !i.naturalWidth).map((i) => i.getAttribute("src"));
    const unavailable = document.querySelectorAll(".image-unavailable").length;
    return { total: imgs.length, bad, unavailable };
  });
}

// ---------------------------------------------------------------- PUBLIC SITE
console.log("\n== Public website ==");
const routes = ["/", "/about", "/projects", ...C.projects.map((p) => `/projects/${p.slug}`), "/services", "/process", "/founder", "/contact", "/privacy"];
let allText = "";
for (const r of routes) {
  const res = await page.goto(BASE + r);
  await settle();
  const imgs = await brokenImages();
  const text = norm(await page.evaluate(() => document.body.textContent));
  allText += " " + text + " " + norm(await page.evaluate(() => [...document.querySelectorAll("img")].map((i) => i.alt).join(" ")));
  check(`${r} loads (HTTP ${res.status()}) with all ${imgs.total} images`, res.ok() && imgs.bad.length === 0 && imgs.unavailable === 0 && imgs.total > 0, imgs.bad.join(", "));
}
await page.goto(BASE + "/");
await settle();
await page.screenshot({ path: `${SHOTS}/home-desktop.png` });
await page.screenshot({ path: `${SHOTS}/home-desktop-full.png`, fullPage: true });
check("homepage title", (await page.title()).includes("Nexus Architecture and Interior"), await page.title());
check("hero slider has 4 slides", (await page.locator("section.home-hero img").count()) === 4);

// Content preservation: every original text string must appear somewhere on the rendered site.
console.log("\n== Content preservation vs. reference ==");
const strings = new Set();
const walk = (v, k = "") => {
  if (typeof v === "string") {
    if (k.startsWith("seo_") || k.endsWith("_url") || k.endsWith("image") || k === "hero_image" || v.startsWith("/images/") || v.startsWith("http") || k === "whatsapp_message" || k === "whatsapp_number" || k === "short_name" || k.startsWith("team_") || k.startsWith("awards_") || k.startsWith("success_")) return;
    strings.add(norm(v));
  } else if (Array.isArray(v)) v.forEach((x) => walk(x, k));
  else if (v && typeof v === "object") Object.entries(v).forEach(([kk, vv]) => walk(vv, kk));
};
walk(C.settings); walk(C.pages); walk(C.categories); walk(C.founder);
C.projects.forEach((p) => { walk({ name: p.name, summary: p.summary, overview: p.overview, concept: p.concept, highlights: p.highlights, interior: p.interior, materials: p.materials, category: p.category }); p.gallery.forEach(([, cap]) => strings.add(cap)); });
C.services.forEach(([t, , d]) => { strings.add(t); strings.add(d); });
C.testimonials.forEach(([q, a]) => { strings.add(norm(q)); strings.add(a); });
C.interiorShowcase.concat(C.exteriorShowcase).forEach(([, t]) => strings.add(t));
strings.add(norm(C.heroSlides[0].title)); strings.add(C.heroSlides[0].text);
strings.delete("");
const missing = [...strings].filter((s) => !allText.includes(s));
check(`all ${strings.size} original text blocks present on the new site`, missing.length === 0, missing.slice(0, 5).map((m) => `"${m.slice(0, 60)}"`).join(" | "));

// Remaining slides rotate in (6.5 s each) — verify all slide headlines render.
const seenSlides = new Set();
for (let i = 0; i < 4; i++) {
  seenSlides.add(norm(await page.locator("section.home-hero h1").textContent()));
  if (i < 3) await page.waitForTimeout(6600);
}
check("all 4 hero slide headlines rotate", C.heroSlides.every((s) => seenSlides.has(norm(s.title))), [...seenSlides].join(" | "));

// Contact info
const footer = norm(await page.locator("footer").textContent());
for (const v of [C.settings.phone, C.settings.landline, C.settings.email, C.settings.address, C.settings.hours]) check(`footer shows ${v}`, footer.includes(v));
const hrefs = await page.evaluate(() => [...document.querySelectorAll("a")].map((a) => a.href));
check("Instagram/Facebook/YouTube links present", [C.settings.instagram_url, C.settings.facebook_url, C.settings.youtube_url].every((u) => hrefs.includes(u)));
check("WhatsApp link present", hrefs.some((h) => h.startsWith("https://wa.me/919846678787")));

// Navigation
for (const [label, url] of [["About", "/about"], ["Projects", "/projects"], ["Services", "/services"], ["Process", "/process"], ["Founder", "/founder"], ["Contact", "/contact"]]) {
  await page.goto(BASE + "/");
  await page.locator('nav[aria-label="Primary"]').getByRole("link", { name: label, exact: true }).click();
  await page.waitForURL(BASE + url);
  check(`nav: ${label} → ${url}`, page.url() === BASE + url);
}
// Internal link crawl
await page.goto(BASE + "/");
await settle();
const internal = [...new Set((await page.evaluate(() => [...document.querySelectorAll("a")].map((a) => a.getAttribute("href")))).filter((h) => h?.startsWith("/")))];
for (const r of routes) {
  await page.goto(BASE + r);
  await page.waitForLoadState("networkidle");
  for (const h of await page.evaluate(() => [...document.querySelectorAll("a")].map((a) => a.getAttribute("href")))) if (h?.startsWith("/") && !internal.includes(h)) internal.push(h);
}
const brokenLinks = [];
for (const h of internal) {
  await page.goto(BASE + h);
  await page.waitForLoadState("networkidle");
  if (await page.locator("text=Page not found").count()) brokenLinks.push(h);
}
check(`all ${internal.length} internal links resolve`, brokenLinks.length === 0, brokenLinks.join(", "));
await page.goto(BASE + "/this-page-does-not-exist");
await page.waitForLoadState("networkidle");
check("unknown URL shows 404 page", (await page.locator("text=Page not found").count()) > 0);

// Projects filter
await page.goto(BASE + "/projects");
await settle();
check("projects page lists 5 projects", (await page.locator('a[href^="/projects/"]').count()) === 5);
await page.getByRole("tab", { name: "Interior Design" }).click();
check("category filter works (Interior Design → 1)", (await page.locator('main a[href^="/projects/"]').count()) === 1);
await page.getByRole("tab", { name: "All" }).click();

// Contact form
await page.goto(BASE + "/contact");
await settle();
await page.getByRole("button", { name: "Submit Enquiry" }).click();
check("contact form shows validation errors", (await page.locator("text=Please enter your full name.").count()) === 1);
await page.fill("#fullName", "E2E Test Client");
await page.fill("#email", "e2e@example.com");
await page.fill("#phone", "+91 98765 43210");
await page.selectOption("#projectType", "Luxury Villas");
await page.fill("#location", "Malappuram");
await page.selectOption("#budget", "Prefer to discuss");
await page.selectOption("#startDate", "Within 3 months");
await page.fill("#brief", "Automated end-to-end test enquiry for a villa project on a 20 cent plot.");
await page.getByRole("button", { name: "Submit Enquiry" }).click();
await page.getByText("Thank you — your enquiry has been received.").waitFor({ timeout: 8000 }).catch(() => {});
check("contact form submits successfully", (await page.getByText("Thank you — your enquiry has been received.").count()) === 1);

// Mobile
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const m = await mobile.newPage();
await m.goto(BASE + "/");
await settle(m);
await m.screenshot({ path: `${SHOTS}/home-mobile.png` });
const overflowPages = [];
for (const r of routes) {
  await m.goto(BASE + r);
  await m.waitForLoadState("networkidle");
  if (await m.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) overflowPages.push(r);
}
check("no horizontal overflow on mobile (390px)", overflowPages.length === 0, overflowPages.join(", "));
await m.goto(BASE + "/");
await m.getByRole("button", { name: "Open menu" }).click();
await m.locator('nav[aria-label="Mobile"]').getByRole("link", { name: "Services" }).click();
await m.waitForURL(BASE + "/services");
check("mobile menu navigation", m.url() === BASE + "/services");
await m.goto(BASE + "/projects/gabled-garden-residence");
await settle(m);
await m.screenshot({ path: `${SHOTS}/project-mobile.png`, fullPage: true });
const tablet = await browser.newContext({ viewport: { width: 820, height: 1180 } });
const t = await tablet.newPage();
await t.goto(BASE + "/");
await settle(t);
await t.screenshot({ path: `${SHOTS}/home-tablet.png` });
check("no horizontal overflow on tablet (820px)", !(await t.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)));

// ---------------------------------------------------------------- ADMIN
console.log("\n== Admin dashboard ==");
const a = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
a.on("pageerror", (e) => consoleErrors.push(`${a.url()}: ${e.message}`));
await a.goto(BASE + "/admin");
await a.waitForURL(/\/admin\/login/);
check("/admin redirects to login when signed out", a.url().includes("/admin/login"));
await a.goto(BASE + "/admin/projects/new");
await a.waitForURL(/\/admin\/login/);
check("protected sub-route redirects to login", a.url().includes("/admin/login"));

async function login(email, pw) {
  await a.fill("#email", email);
  await a.fill("#password", pw);
  await a.getByRole("button", { name: "Sign in" }).click();
}
await login(process.env.ADMIN_EMAIL, "wrong-password");
await a.getByText("Incorrect email or password.").waitFor({ timeout: 5000 }).catch(() => {});
check("wrong password rejected", (await a.getByText("Incorrect email or password.").count()) === 1);
await login(process.env.USER_EMAIL, process.env.USER_PASSWORD);
await a.getByText("This account does not have admin access.").waitFor({ timeout: 5000 }).catch(() => {});
check("non-admin account rejected", (await a.getByText("This account does not have admin access.").count()) === 1);
await login(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);
await a.waitForURL(/\/admin\/projects\/new$/, { timeout: 8000 }).catch(() => {});
check("admin login works and returns to requested page", a.url().endsWith("/admin/projects/new"));

// Dashboard
await a.goto(BASE + "/admin");
await a.waitForLoadState("networkidle");
const dash = norm(await a.locator("main").textContent());
check("dashboard shows project counts", dash.includes("Total projects5") && dash.includes("Published5") && dash.includes("Drafts0"), dash.slice(0, 120));
check("dashboard shows new enquiries", /New enquiries[1-9]/.test(dash));
await a.screenshot({ path: `${SHOTS}/admin-dashboard.png` });

// Create a project with uploaded photos
const imgA = path.resolve("public/images/clientStoneCottage.jpg");
const imgB = path.resolve("public/images/clientBungalowSide.jpg");
await a.goto(BASE + "/admin/projects/new");
await a.waitForLoadState("networkidle");
await a.getByRole("button", { name: "Publish" }).click();
check("project form validation", (await a.getByText("Project title is required").count()) === 1);
await a.locator("label:has-text('Project title') + input").fill("E2E Riverside Villa");
await a.locator("label:has-text('Category') + select").selectOption({ label: "Luxury Villas" });
await a.locator("label:has-text('Location') + input").fill("Edavanna, Malappuram");
await a.locator("label:has-text('Summary') + textarea").fill("A test villa created by the automated end-to-end suite.");
await a.locator("label:has-text('Architectural highlights') + textarea").fill("Riverside verandah\nTeak joinery");
await a.locator('input[data-testid="gallery-upload"]').setInputFiles([imgA, imgB]);
await a.getByText("2 images uploaded").waitFor({ timeout: 15000 }).catch(() => {});
const galleryCount = await a.locator('input[placeholder^="Caption"]').count();
check("multiple photo upload to gallery", galleryCount === 2, `${galleryCount} items`);
await a.locator('input[placeholder^="Caption"]').first().fill("E2E caption one");
await a.screenshot({ path: `${SHOTS}/admin-project-editor.png`, fullPage: true });
await a.getByRole("button", { name: "Publish" }).click();
await a.waitForURL(/\/admin\/projects\/[0-9a-f-]{36}$/, { timeout: 10000 }).catch(() => {});
check("project created", /\/admin\/projects\/[0-9a-f-]{36}$/.test(a.url()));

const pub = await ctx.newPage();
await pub.goto(BASE + "/projects");
await settle(pub);
check("new project appears on public Projects page", (await pub.getByText("E2E Riverside Villa").count()) > 0);
await pub.goto(BASE + "/projects/e2e-riverside-villa");
await settle(pub);
const detailImgs = await brokenImages(pub);
check("new project detail page shows uploaded photos", (await pub.getByText("E2E caption one").count()) === 1 && detailImgs.bad.length === 0 && (await pub.locator('img[src*="/storage/v1/object/public/media/"]').count()) >= 2, `${detailImgs.total} imgs, bad: ${detailImgs.bad}`);
check("new project highlights render", (await pub.getByText("Teak joinery").count()) === 1);

// Edit
await a.locator("label:has-text('Project title') + input").fill("E2E Riverside Villa Edited");
await a.getByRole("button", { name: "Save changes" }).click();
await a.getByText("Project saved and live").waitFor({ timeout: 8000 }).catch(() => {});
await pub.goto(BASE + "/projects/e2e-riverside-villa");
await pub.waitForLoadState("networkidle");
check("edit reflected on public site", (await pub.getByRole("heading", { name: "E2E Riverside Villa Edited" }).count()) === 1);

// Reorder gallery and verify order on public page
await a.getByRole("button", { name: "Move down" }).nth(0).click();
await a.getByRole("button", { name: "Save changes" }).click();
await a.waitForTimeout(1500);
await pub.goto(BASE + "/projects/e2e-riverside-villa");
await settle(pub);
const caps = await pub.locator("figure figcaption").allTextContents();
check("gallery reorder reflected publicly", caps[caps.length - 1]?.trim() === "E2E caption one", caps.join(" | "));

// Unpublish → hidden
await a.getByRole("button", { name: "Save as draft" }).click();
await a.getByText("Project saved as draft").waitFor({ timeout: 8000 }).catch(() => {});
await pub.goto(BASE + "/projects/e2e-riverside-villa");
await pub.waitForLoadState("networkidle");
check("draft project hidden from public (404)", (await pub.getByText("Page not found").count()) === 1);

// Delete
await a.goto(BASE + "/admin/projects");
await a.waitForLoadState("networkidle");
const row = a.locator("li", { hasText: "E2E Riverside Villa Edited" });
await row.getByRole("button", { name: "Delete" }).click();
await a.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
await a.getByText("Project deleted").waitFor({ timeout: 8000 }).catch(() => {});
await pub.goto(BASE + "/projects");
await settle(pub);
check("deleted project removed from public site", (await pub.getByText("E2E Riverside Villa").count()) === 0 && (await pub.locator('main a[href^="/projects/"]').count()) === 5);

// Feature toggle → homepage
await a.goto(BASE + "/admin/homepage");
await a.getByRole("button", { name: "Featured projects" }).click();
const kshRow = a.locator("li", { hasText: "Kerala Signature Homes" });
await kshRow.getByRole("switch").click();
await a.waitForTimeout(1200);
await pub.goto(BASE + "/");
await settle(pub);
const featuredNames = await pub.locator("section:has-text('Selected work from the studio.') h3").allTextContents();
check("featured projects controlled from admin", featuredNames.length === 3 && !featuredNames.includes("Kerala Signature Homes"), featuredNames.join(", "));
await a.locator("li", { hasText: "Ivory Luxury Interiors" }).getByRole("switch").click();
await a.waitForTimeout(1200);
await pub.goto(BASE + "/");
await settle(pub);
const featured2 = await pub.locator("section:has-text('Selected work from the studio.') h3").allTextContents();
check("featuring a different project updates homepage", featured2.includes("Kerala Signature Homes") && !featured2.includes("Ivory Luxury Interiors"), featured2.join(", "));
// restore
await a.locator("li", { hasText: "Kerala Signature Homes" }).getByRole("switch").click();
await a.locator("li", { hasText: "Ivory Luxury Interiors" }).getByRole("switch").click();
await a.waitForTimeout(1200);

// Hero slide edit
await a.getByRole("button", { name: "Hero slider" }).click();
await a.locator("li", { hasText: "Bedrooms Made" }).getByRole("button", { name: "Edit" }).click();
await a.locator("label:has-text('Headline') + textarea").fill("E2E Slide Headline");
await a.getByRole("dialog").getByRole("button", { name: "Save" }).click();
await a.getByText("Slide saved").waitFor({ timeout: 8000 }).catch(() => {});
const { data: slideOk } = { data: await (await fetch(`${process.env.SUPABASE_URL}/rest/v1/hero_slides?select=title&title=eq.E2E%20Slide%20Headline`, { headers: { apikey: process.env.SUPABASE_ANON_KEY, Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}` } })).json() };
check("hero slide edit saved to database", slideOk.length === 1);
await a.locator("li", { hasText: "E2E Slide Headline" }).getByRole("button", { name: "Edit" }).click();
await a.locator("label:has-text('Headline') + textarea").fill(C.heroSlides[3].title);
await a.getByRole("dialog").getByRole("button", { name: "Save" }).click();
await a.waitForTimeout(1000);

// Section toggle + heading edit
await a.getByRole("button", { name: "Sections & text" }).click();
await a.waitForLoadState("networkidle");
await a.locator("label", { hasText: "Testimonials" }).getByRole("switch").click();
await a.locator("fieldset", { hasText: "Featured projects section" }).locator("label:has-text('Heading') + input").fill("E2E Featured Heading");
await a.getByRole("button", { name: "Save & publish" }).first().click();
await a.getByText("Changes published").waitFor({ timeout: 8000 }).catch(() => {});
await pub.goto(BASE + "/");
await settle(pub);
check("homepage section hidden via toggle", (await pub.getByText("Client Voices").count()) === 0);
check("homepage heading edited", (await pub.getByText("E2E Featured Heading").count()) === 1);
await a.locator("label", { hasText: "Testimonials" }).getByRole("switch").click();
await a.locator("fieldset", { hasText: "Featured projects section" }).locator("label:has-text('Heading') + input").fill("Selected work from the studio.");
await a.getByRole("button", { name: "Save & publish" }).first().click();
await a.waitForTimeout(1200);

// Services CRUD
await a.goto(BASE + "/admin/services");
await a.waitForLoadState("networkidle");
await a.getByRole("button", { name: "Add service" }).click();
await a.locator("label:has-text('Service name') + input").fill("E2E Turnkey Execution");
await a.locator("label:has-text('Description') + textarea").fill("Test service description.");
await a.getByRole("dialog").getByRole("button", { name: "Save" }).click();
await a.getByText("Service saved").waitFor({ timeout: 8000 }).catch(() => {});
await pub.goto(BASE + "/services");
await settle(pub);
check("new service appears on Services page", (await pub.getByText("E2E Turnkey Execution").count()) === 1);
await a.locator("li", { hasText: "E2E Turnkey Execution" }).getByRole("button", { name: "Delete" }).click();
await a.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
await a.getByText("Service deleted").waitFor({ timeout: 8000 }).catch(() => {});
await pub.goto(BASE + "/services");
await settle(pub);
check("deleted service removed", (await pub.getByText("E2E Turnkey Execution").count()) === 0);

// Awards → About page section
await a.goto(BASE + "/admin/awards");
await a.getByRole("button", { name: "Add award" }).click();
await a.locator("label:has-text('Award / achievement') + input").fill("E2E Test Award");
await a.locator("label:has-text('Year') + input").fill("2026");
await a.getByRole("dialog").getByRole("button", { name: "Save" }).click();
await a.getByText("Award saved").waitFor({ timeout: 8000 }).catch(() => {});
await pub.goto(BASE + "/about");
await settle(pub);
check("award appears on About page", (await pub.getByText("E2E Test Award").count()) === 1);
await a.locator("li", { hasText: "E2E Test Award" }).getByRole("button", { name: "Delete" }).click();
await a.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
await a.waitForTimeout(1000);

// Team member → About page
await a.goto(BASE + "/admin/team");
await a.getByRole("button", { name: "Add team member" }).click();
await a.locator("label:has-text('Name') + input").fill("E2E Team Member");
await a.locator("label:has-text('Designation') + input").fill("Site Engineer");
await a.getByRole("dialog").getByRole("button", { name: "Save" }).click();
await a.getByText("Team member saved").waitFor({ timeout: 8000 }).catch(() => {});
await pub.goto(BASE + "/about");
await settle(pub);
check("team member appears on About page", (await pub.getByText("E2E Team Member").count()) === 1);
await a.locator("li", { hasText: "E2E Team Member" }).getByRole("button", { name: "Delete" }).click();
await a.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
await a.waitForTimeout(1000);

// Page content editing
await a.goto(BASE + "/admin/pages");
await a.getByRole("button", { name: /About Us page/ }).click();
await a.waitForLoadState("networkidle");
const aboutTitle = a.locator("label:has-text('Page title') + input").first();
await aboutTitle.fill("E2E About Title");
await a.getByRole("button", { name: "Save & publish" }).first().click();
await a.getByText("Changes published").waitFor({ timeout: 8000 }).catch(() => {});
await pub.goto(BASE + "/about");
await pub.waitForLoadState("networkidle");
check("page text edited from admin", (await pub.getByRole("heading", { name: "E2E About Title" }).count()) === 1);
await aboutTitle.fill(C.pages.about.hero_title);
await a.getByRole("button", { name: "Save & publish" }).first().click();
await a.waitForTimeout(1200);

// Settings
await a.goto(BASE + "/admin/settings");
await a.waitForLoadState("networkidle");
const phoneInput = a.locator("label:has-text('Mobile number') + input");
await phoneInput.fill("98466 00000");
await a.locator("label:has-text('Instagram link') + input").fill("not a url");
await a.getByRole("button", { name: "Save settings" }).click();
check("settings validation (bad URL)", (await a.getByText("Enter a full link starting with https://").count()) === 1);
await a.locator("label:has-text('Instagram link') + input").fill(C.settings.instagram_url);
await a.getByRole("button", { name: "Save settings" }).click();
await a.getByText("Settings saved").waitFor({ timeout: 8000 }).catch(() => {});
await pub.goto(BASE + "/contact");
await pub.waitForLoadState("networkidle");
check("phone number updated across site", (await pub.locator("footer").getByText("98466 00000").count()) === 1);
await phoneInput.fill(C.settings.phone);
await a.getByRole("button", { name: "Save settings" }).click();
await a.waitForTimeout(1200);

// Media library: upload, replace (updates references), delete
await a.goto(BASE + "/admin/media");
await a.waitForLoadState("networkidle");
const before = await a.locator("main .grid > button").count();
await a.locator('main input[type="file"][multiple]').setInputFiles([imgA]);
await a.getByText("1 image uploaded").waitFor({ timeout: 10000 }).catch(() => {});
await a.waitForTimeout(800);
const after = await a.locator("main .grid > button").count();
check("media upload adds to library", after === before + 1, `${before} → ${after}`);
await a.locator("main .grid > button").first().click();
await a.getByText("Not used").waitFor({ timeout: 5000 }).catch(() => {});
check("media usage check (new image unused)", (await a.getByText("Not used").count()) === 1);
const oldSrc = await a.getByRole("dialog").locator("img").getAttribute("src");
await a.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
await a.locator('[role="dialog"][aria-label="Delete image?"]').getByRole("button", { name: "Delete" }).click();
await a.getByText("Image deleted").waitFor({ timeout: 8000 }).catch(() => {});
const gone = await fetch(new URL(oldSrc, BASE)).then((r) => r.status);
check("media delete removes file from storage", gone === 404, `status ${gone}`);

// Replace: put a fresh upload into the hero slider, then replace it in the library
await a.locator('main input[type="file"][multiple]').setInputFiles([imgB]);
await a.getByText("1 image uploaded").waitFor({ timeout: 10000 }).catch(() => {});
await a.waitForTimeout(800);
const upUrl = await a.locator("main .grid > button img").first().getAttribute("src");
const admin = await a.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => k.includes("auth-token")))).access_token);
const H = { apikey: process.env.SUPABASE_ANON_KEY, Authorization: `Bearer ${admin}`, "Content-Type": "application/json", Prefer: "return=representation" };
const svc = await (await fetch(`${process.env.SUPABASE_URL}/rest/v1/services?title=eq.Design%20Consultation`, { method: "PATCH", headers: H, body: JSON.stringify({ image_url: upUrl }) })).json();
check("(setup) service points at uploaded image", svc.length === 1);
await a.locator("main .grid > button").first().click();
await a.getByText("1 place").waitFor({ timeout: 5000 }).catch(() => {});
check("media usage detects references", (await a.getByText("1 place").count()) === 1);
await a.locator('input[type="file"]:not([multiple])').last().setInputFiles([imgA]);
await a.getByText(/Image replaced in 1 place/).waitFor({ timeout: 10000 }).catch(() => {});
check("replace image reports updated references", (await a.getByText(/Image replaced in 1 place/).count()) === 1);
const svc2 = await (await fetch(`${process.env.SUPABASE_URL}/rest/v1/services?title=eq.Design%20Consultation&select=image_url`, { headers: H })).json();
check("replace image updated the service's image", svc2[0].image_url !== upUrl && svc2[0].image_url.includes("/storage/v1/object/public/media/"));
await pub.goto(BASE + "/services");
await settle(pub);
check("replaced image loads on public Services page", (await brokenImages(pub)).bad.length === 0);
await fetch(`${process.env.SUPABASE_URL}/rest/v1/services?title=eq.Design%20Consultation`, { method: "PATCH", headers: H, body: JSON.stringify({ image_url: "/images/clientHipRoofBungalow.jpg" }) });

// Enquiries
await a.goto(BASE + "/admin/enquiries");
await a.waitForLoadState("networkidle");
const enq = a.locator("li", { hasText: "E2E Test Client" }).first();
await enq.getByRole("button").first().click();
check("enquiry details visible to admin", (await enq.getByText("Automated end-to-end test enquiry").count()) === 1);
await enq.getByRole("button", { name: "contacted", exact: true }).click();
await a.waitForTimeout(800);
check("enquiry status updated", (await a.locator("li", { hasText: "E2E Test Client" }).filter({ hasText: /^.*contacted/ }).count()) >= 1);
const enqCount = await a.locator("li", { hasText: "E2E Test Client" }).count();
await a.locator("li", { hasText: "E2E Test Client" }).first().getByRole("button", { name: "Delete" }).click();
await a.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
await a.getByText("Enquiry deleted").waitFor({ timeout: 8000 }).catch(() => {});
for (let i = 0; i < 20 && (await a.locator("li", { hasText: "E2E Test Client" }).count()) !== enqCount - 1; i++) await a.waitForTimeout(250);
check("enquiry deleted", (await a.locator("li", { hasText: "E2E Test Client" }).count()) === enqCount - 1);

// Mobile admin
const ma = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, storageState: await a.context().storageState() })).newPage();
await ma.goto(BASE + "/admin/projects");
await ma.waitForLoadState("networkidle");
await ma.screenshot({ path: `${SHOTS}/admin-mobile.png` });
check("admin usable on mobile (no overflow)", !(await ma.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)));
await ma.getByRole("button", { name: "Open menu" }).click();
await ma.getByRole("link", { name: "Settings" }).click();
await ma.waitForURL(/\/admin\/settings/);
check("admin mobile menu navigation", ma.url().endsWith("/admin/settings"));

// Logout
await a.goto(BASE + "/admin");
await a.getByRole("button", { name: "Log out" }).click();
await a.waitForURL(/\/admin\/login/, { timeout: 5000 }).catch(() => {});
check("logout returns to login", a.url().includes("/admin/login"));
await a.goto(BASE + "/admin/settings");
await a.waitForURL(/\/admin\/login/);
check("after logout, admin pages are blocked", a.url().includes("/admin/login"));

// Persistence: restart-independent re-read from DB
const persisted = await (await fetch(`${process.env.SUPABASE_URL}/rest/v1/projects?select=slug`, { headers: { apikey: process.env.SUPABASE_ANON_KEY, Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}` } })).json();
check("database state persisted (5 original projects)", persisted.length === 5);

const realErrors = consoleErrors.filter((e) => !e.includes("401") && !e.includes("400 (Bad Request)") && !e.includes("ERR_FAILED") && !e.includes("fonts.g"));
check("no JavaScript errors in the browser", realErrors.length === 0, realErrors.slice(0, 3).join(" || "));

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
if (fail) console.log("Failed:", failures.join("; "));
process.exit(fail ? 1 : 0);
