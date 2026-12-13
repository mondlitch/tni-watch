// GET /api/admin/session -> { configured, authenticated } (always 200, so the /admin page can check
// sign-in state without a console 401). Reveals nothing beyond whether the caller is signed in.
import { json, requireAdmin } from "../_auth.js";

export async function onRequestGet({ request, env }) {
  if (!env.ADMIN_PASSWORD) return json({ ok: true, configured: false, authenticated: false });
  const auth = await requireAdmin(request, env);
  return json({ ok: true, configured: true, authenticated: !(auth instanceof Response) });
}
