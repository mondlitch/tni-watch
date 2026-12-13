// POST /api/admin/logout -> clears the session cookie.
import { json, clearSessionCookie } from "../_auth.js";

export function onRequestPost() {
  return json({ ok: true }, 200, { "Set-Cookie": clearSessionCookie() });
}

export function onRequest() {
  return json({ ok: false, error: "method_not_allowed" }, 405, { Allow: "POST" });
}
