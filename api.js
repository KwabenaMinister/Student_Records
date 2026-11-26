import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";
import { applyOp, newClass, sanitizeClass } from "../../public/ops.js";

const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const sha = (s) => crypto.createHash("sha256").update(String(s)).digest();
const sign = (exp) => { const b = String(exp); return b + "." + crypto.createHmac("sha256", sha("sr:" + process.env.APP_PASSWORD)).update(b).digest("hex"); };
function valid(t) {
  const [e, h] = String(t || "").split(".");
  if (!e || !h || !(+e > Date.now())) return false;
  const x = sign(e).split(".")[1];
  return x.length === h.length && crypto.timingSafeEqual(Buffer.from(x), Buffer.from(h));
}

export default async (req) => {
  try {
    if (!process.env.APP_PASSWORD) return J({ error: "APP_PASSWORD is not set on the server" }, 500);
    const path = new URL(req.url).pathname;

    if (path === "/api/login" && req.method === "POST") {
      const auth = getStore({ name: "auth", consistency: "strong" });
      const f = (await auth.get("fails", { type: "json" })) || { n: 0, until: 0 };
      if (f.until > Date.now()) return J({ error: "Too many wrong attempts. Try again in 15 minutes." }, 429);
      const { password = "" } = await req.json().catch(() => ({}));
      if (!crypto.timingSafeEqual(sha(password), sha(process.env.APP_PASSWORD))) {
        f.n++; if (f.n >= 8) { f.until = Date.now() + 15 * 60e3; f.n = 0; }
        await auth.setJSON("fails", f);
        return J({ error: "Wrong password" }, 401);
      }
      if (f.n || f.until) await auth.setJSON("fails", { n: 0, until: 0 });
      return J({ token: sign(Date.now() + 30 * 864e5) });
    }

    const tk = (req.headers.get("authorization") || "").replace(/^Bearer /, "");
    if (!valid(tk)) return J({ error: "Please sign in" }, 401);
    const classes = getStore({ name: "classes", consistency: "strong" });

    if (path === "/api/state" && req.method === "GET") {
      const { blobs } = await classes.list();
      const out = {};
      await Promise.all(blobs.map(async (b) => { const d = await classes.get(b.key, { type: "json" }); if (d) out[b.key] = d; }));
      return J({ classes: out });
    }

    if (path === "/api/op" && req.method === "POST") {
      const { cid, op } = await req.json().catch(() => ({}));
      if (!/^[a-z0-9]{3,20}$/.test(cid || "") || !op || typeof op !== "object") return J({ error: "Bad request" }, 400);
      if (op.type === "addClass") {
        const c = newClass(op); if (!c.name) return J({ error: "Class name required" }, 400);
        await classes.setJSON(cid, c, { onlyIfNew: true }); return J({ ok: true });
      }
      if (op.type === "restoreClass") {
        const c = sanitizeClass(op.data); if (!c) return J({ error: "Invalid backup data" }, 400);
        await classes.setJSON(cid, c, { onlyIfNew: true }); return J({ ok: true });
      }
      if (op.type === "delClass") { await classes.delete(cid); return J({ ok: true }); }
      for (let i = 0; i < 10; i++) {
        if (i) await new Promise((r) => setTimeout(r, Math.random() * 30 * i));
        const r = await classes.getWithMetadata(cid, { type: "json", consistency: "strong" });
        if (!r || !r.data) return J({ error: "Class not found" }, 404);
        if (!applyOp(r.data, op)) return J({ error: "Invalid change" }, 400);
        const w = await classes.setJSON(cid, r.data, { onlyIfMatch: r.etag });
        if (w.modified) return J({ ok: true });
      }
      return J({ error: "Server busy, retrying" }, 503);
    }
    return J({ error: "Not found" }, 404);
  } catch (e) {
    console.error(e); return J({ error: "Server error" }, 500);
  }
};
export const config = { path: "/api/*" };
