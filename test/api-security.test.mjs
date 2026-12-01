// API-level security tests against a running Supabase(-compatible) backend.
// Usage: SUPABASE_URL=... SUPABASE_ANON_KEY=... ADMIN_EMAIL=... ADMIN_PASSWORD=... USER_EMAIL=... USER_PASSWORD=... node test/api-security.test.mjs
import { createClient } from "@supabase/supabase-js";
const { SUPABASE_URL: url, SUPABASE_ANON_KEY: key } = process.env;
let pass = 0, fail = 0;
const check = (name, ok, extra = "") => { ok ? pass++ : fail++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`); };
const anon = createClient(url, key, { auth: { persistSession: false } });
const user = createClient(url, key, { auth: { persistSession: false } });
const admin = createClient(url, key, { auth: { persistSession: false } });

// --- Visitors ---
const pubProjects = await anon.from("projects").select("slug,is_published");
check("visitor can read published projects", !pubProjects.error && pubProjects.data.length > 0, `${pubProjects.data?.length} rows`);
check("visitor sees only published projects", pubProjects.data.every((p) => p.is_published));
let r = await anon.from("projects").update({ name: "HACKED" }).eq("slug", "twin-gable-residence").select();
check("visitor cannot edit projects", Boolean(r.error) || r.data.length === 0, r.error?.message);
r = await anon.from("services").insert({ title: "spam" });
check("visitor cannot insert services", Boolean(r.error), r.error?.message);
r = await anon.from("site_settings").update({ phone: "000" }).eq("id", 1).select();
check("visitor cannot change settings", Boolean(r.error) || r.data.length === 0, r.error?.message);
r = await anon.from("enquiries").select("*");
check("visitor cannot read enquiries", Boolean(r.error) || r.data.length === 0, r.error?.message);
r = await anon.from("enquiries").insert({ full_name: "Test Visitor", email: "v@example.com", phone: "9876543210", project_type: "Interior Design", project_location: "Calicut", budget: "Prefer to discuss", start_date: "Exploring options", brief: "Automated test enquiry — please ignore this message." });
check("visitor can submit an enquiry", !r.error, r.error?.message);
r = await anon.from("enquiries").insert({ full_name: "X", email: "bad", phone: "1", project_type: "", project_location: "", budget: "", brief: "short" });
check("invalid enquiry rejected by database", Boolean(r.error), r.error?.message);
r = await anon.from("admin_users").select("*");
check("visitor cannot list admins", Boolean(r.error) || r.data.length === 0);
r = await anon.storage.from("media").upload(`uploads/anon-${Date.now()}.png`, new Blob([new Uint8Array([137, 80, 78, 71])], { type: "image/png" }));
check("visitor cannot upload files", Boolean(r.error), r.error?.message);

// --- Signed-in non-admin ---
r = await user.auth.signInWithPassword({ email: process.env.USER_EMAIL, password: process.env.USER_PASSWORD });
check("non-admin can sign in to auth", !r.error);
r = await user.rpc("is_admin");
check("non-admin is_admin() = false", r.data === false);
r = await user.from("projects").update({ name: "HACKED" }).eq("slug", "twin-gable-residence").select();
check("non-admin cannot edit projects", Boolean(r.error) || r.data.length === 0);
r = await user.from("enquiries").select("*");
check("non-admin cannot read enquiries", Boolean(r.error) || r.data.length === 0);
r = await user.storage.from("media").upload(`uploads/user-${Date.now()}.png`, new Blob([new Uint8Array([1])], { type: "image/png" }));
check("non-admin cannot upload files", Boolean(r.error), r.error?.message);
r = await user.from("admin_users").insert({ user_id: (await user.auth.getUser()).data.user.id });
check("non-admin cannot make themselves admin", Boolean(r.error), r.error?.message);

// --- Admin ---
r = await admin.auth.signInWithPassword({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD });
check("admin can sign in", !r.error, r.error?.message);
r = await admin.rpc("is_admin");
check("admin is_admin() = true", r.data === true);
r = await admin.from("enquiries").select("*");
check("admin can read enquiries", !r.error && r.data.length > 0, `${r.data?.length} rows`);
r = await admin.from("projects").select("id").eq("is_published", false);
check("admin can query drafts", !r.error);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
