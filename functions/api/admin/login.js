// POST /api/admin/login { password } -> sets signed HttpOnly session cookie.
import { json, notConfigured, checkPassword, makeSessionCookie, sameOrigin } from "../_auth.js";

const MAX_FAILS = 10;      // per IP per window
const WINDOW_S = 900;      // 15 minutes

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_PASSWORD) return notConfigured();
  if (!sameOrigin(request)) return json({ ok: false, error: "forbidden", message: "Cross-origin request blocked." }, 403);

  const kv = env.TNI_ADMIN_KV;
  const ip = request.headers.get("CF-Connecting-IP") || "local";
  const failKey = "login_fail:" + ip;
  if (kv) {
    const n = Number(await kv.get(failKey)) || 0;
    if (n >= MAX_FAILS) return json({ ok: false, error: "rate_limited", message: "Too many attempts. Try again in 15 minutes." }, 429);
  }

  let body = null;
  try { body = await request.json(); } catch { body = null; }
  const password = body && typeof body.password === "string" ? body.password : "";
  if (!password || password.length > 512 || !(await checkPassword(env, password))) {
    if (kv) {
      const n = (Number(await kv.get(failKey)) || 0) + 1;
      await kv.put(failKey, String(n), { expirationTtl: WINDOW_S });
    }
    return json({ ok: false, error: "invalid_password", message: "Wrong password." }, 401);
  }
  if (kv) await kv.delete(failKey);
  return json({ ok: true }, 200, { "Set-Cookie": await makeSessionCookie(env) });
}

export function onRequest() {
  return json({ ok: false, error: "method_not_allowed" }, 405, { Allow: "POST" });
}
