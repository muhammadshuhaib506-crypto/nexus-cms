// TEST-ONLY local gateway emulating Supabase's single API origin.
// /auth/v1 -> GoTrue, /rest/v1 -> PostgREST, /storage/v1 -> minimal storage emulation
// Storage writes run as the caller's JWT role so the migration's storage.objects RLS is enforced.
import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import pg from "pg";
import Busboy from "busboy";

const SECRET = process.env.JWT_SECRET;
const FILES = "/opt/supa/storage-files";
const pool = new pg.Pool({ connectionString: "postgres://postgres@127.0.0.1:54322/postgres" });

function verify(token) {
  const [h, p, s] = (token || "").split(".");
  if (!s) return null;
  const sig = crypto.createHmac("sha256", SECRET).update(`${h}.${p}`).digest("base64url");
  if (sig !== s) return null;
  const claims = JSON.parse(Buffer.from(p, "base64url").toString());
  if (claims.exp && claims.exp < Date.now() / 1000) return null;
  return claims;
}

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.setHeader("Access-Control-Expose-Headers", "*");
}

function proxy(req, res, port, stripPrefix) {
  const upstream = http.request(
    { host: "127.0.0.1", port, path: req.url.slice(stripPrefix.length) || "/", method: req.method, headers: { ...req.headers, host: `127.0.0.1:${port}` } },
    (up) => {
      const headers = { ...up.headers };
      delete headers["access-control-allow-origin"];
      res.writeHead(up.statusCode, headers);
      up.pipe(res);
    },
  );
  upstream.on("error", (e) => { res.writeHead(502); res.end(String(e)); });
  req.pipe(upstream);
}

async function asRole(claims, fn) {
  const c = await pool.connect();
  try {
    await c.query("begin");
    await c.query(`set local role ${claims.role === "authenticated" ? "authenticated" : claims.role === "service_role" ? "service_role" : "anon"}`);
    await c.query("select set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', $2, true)", [JSON.stringify(claims), claims.sub || ""]);
    const r = await fn(c);
    await c.query("commit");
    return r;
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

const json = (res, code, body) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(body)); };

async function storage(req, res) {
  const u = new URL(req.url, "http://x");
  const p = decodeURIComponent(u.pathname.replace(/^\/storage\/v1/, ""));
  const token = (req.headers.authorization || "").replace(/^Bearer /, "");
  // Public read
  let m = p.match(/^\/object\/public\/([^/]+)\/(.+)$/);
  if (req.method === "GET" && m) {
    const f = path.join(FILES, m[1], m[2]);
    if (!f.startsWith(FILES) || !fs.existsSync(f)) return json(res, 404, { error: "not_found" });
    res.writeHead(200, { "Content-Type": (await pool.query("select metadata->>'mimetype' t from storage.objects where bucket_id=$1 and name=$2", [m[1], m[2]])).rows[0]?.t || "application/octet-stream" });
    return fs.createReadStream(f).pipe(res);
  }
  const claims = verify(token);
  if (!claims) return json(res, 401, { statusCode: "401", error: "Unauthorized", message: "invalid jwt" });
  m = p.match(/^\/object\/([^/]+)\/(.+)$/);
  if ((req.method === "POST" || req.method === "PUT") && m) {
    const [, bucket, name] = m;
    const chunks = [];
    let mimetype = req.headers["content-type"];
    await new Promise((resolve, reject) => {
      if ((req.headers["content-type"] || "").startsWith("multipart/form-data")) {
        const bb = Busboy({ headers: req.headers });
        bb.on("file", (_n, stream, info) => { mimetype = info.mimeType; stream.on("data", (d) => chunks.push(d)); });
        bb.on("close", resolve); bb.on("error", reject);
        req.pipe(bb);
      } else { req.on("data", (d) => chunks.push(d)); req.on("end", resolve); req.on("error", reject); }
    });
    const buf = Buffer.concat(chunks);
    try {
      const row = await asRole(claims, (c) => c.query(
        "insert into storage.objects (bucket_id, name, owner, metadata) values ($1,$2,$3,$4) returning id",
        [bucket, name, claims.sub || null, { mimetype, size: buf.length }],
      ));
      const f = path.join(FILES, bucket, name);
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, buf);
      return json(res, 200, { Key: `${bucket}/${name}`, Id: row.rows[0].id });
    } catch (e) {
      const code = e.code === "42501" ? 403 : e.code === "23505" ? 409 : 400;
      return json(res, code, { statusCode: String(code), error: e.code === "42501" ? "Unauthorized" : "Error", message: e.code === "42501" ? "new row violates row-level security policy" : e.message });
    }
  }
  m = p.match(/^\/object\/([^/]+)\/?$/);
  if (req.method === "DELETE" && m) {
    let body = ""; for await (const d of req) body += d;
    const { prefixes = [] } = JSON.parse(body || "{}");
    try {
      const r = await asRole(claims, (c) => c.query("delete from storage.objects where bucket_id=$1 and name = any($2) returning name", [m[1], prefixes]));
      for (const { name } of r.rows) fs.rmSync(path.join(FILES, m[1], name), { force: true });
      return json(res, 200, r.rows.map((x) => ({ name: x.name, bucket_id: m[1] })));
    } catch (e) { return json(res, 400, { message: e.message }); }
  }
  return json(res, 404, { message: `not emulated: ${req.method} ${p}` });
}

http.createServer((req, res) => {
  cors(res);
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
  if (req.url.startsWith("/auth/v1")) return proxy(req, res, 9999, "/auth/v1");
  if (req.url.startsWith("/rest/v1")) return proxy(req, res, 3000, "/rest/v1");
  if (req.url.startsWith("/storage/v1")) return storage(req, res).catch((e) => json(res, 500, { message: e.message }));
  json(res, 404, { message: "unknown route" });
}).listen(54321, "127.0.0.1", () => console.log("gateway on :54321"));
