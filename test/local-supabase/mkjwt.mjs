import crypto from "node:crypto";
const b = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const role = process.argv[2];
const h = b({ alg: "HS256", typ: "JWT" }), p = b({ role, iss: "supabase-local", iat: 1700000000, exp: 2000000000 });
console.log(`${h}.${p}.${crypto.createHmac("sha256", process.env.JWT_SECRET).update(`${h}.${p}`).digest("base64url")}`);
