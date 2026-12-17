// POST /api/admin/update-now (auth required): asks the tni-watch-refresher Worker (Grok via the xAI API) to refresh the news feed right now.
// The request is signed Stripe-style: X-TNI-Signature: t=<unix seconds>,v1=<hex HMAC-SHA256 of "<t>.<raw JSON body>">.
// Secrets: UPDATE_WEBHOOK_SECRET (required, same value as the Worker's REFRESH_SECRET). UPDATE_WEBHOOK_URL (optional, defaults to the Worker's /refresh).
import { json, requireAdmin, sameOrigin } from "../_auth.js";
import { loadState, STATE_KEY } from "../_store.js";

const DEFAULT_URL = "https://tni-watch-refresher.nugraanandanidityo.workers.dev/refresh";
const GUARD_MS = 90 * 1000;
const enc = new TextEncoder();

/** Lowercase hex HMAC-SHA256(secret, msg) via Web Crypto. */
export async function signHex(secret, msg) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(msg)));
  let hex = "";
  for (let i = 0; i < sig.length; i++) hex += sig[i].toString(16).padStart(2, "0");
  return hex;
}

export async function onRequestPost({ request, env }) {
  const auth = await requireAdmin(request, env);
  if (auth instanceof Response) return auth;
  if (!sameOrigin(request)) return json({ ok: false, error: "forbidden", message: "Cross-origin request blocked." }, 403);
  if (!env.TNI_ADMIN_KV) return json({ ok: false, error: "kv_unbound", message: "TNI_ADMIN_KV binding is missing on this Pages deployment." }, 503);
  if (typeof env.UPDATE_WEBHOOK_SECRET !== "string" || !env.UPDATE_WEBHOOK_SECRET) {
    return json({ ok: false, error: "not_configured", message: "UPDATE_WEBHOOK_SECRET is not configured in Cloudflare Pages yet, so Update now is unavailable." }, 503);
  }
  const webhookUrl = typeof env.UPDATE_WEBHOOK_URL === "string" && env.UPDATE_WEBHOOK_URL ? env.UPDATE_WEBHOOK_URL : DEFAULT_URL;

  const s = await loadState(env);
  const prev = s.manualRefresh;
  if (prev && (prev.status === "triggered" || prev.status === "running")) {
    const age = Date.now() - Date.parse(prev.requestedAt);
    if (age >= 0 && age < GUARD_MS) {
      return json({ ok: false, error: "too_soon", message: "An update was just triggered — give it a moment to run.", manualRefresh: prev }, 409);
    }
  }

  const nowIso = new Date().toISOString();
  const body = JSON.stringify({ source: "tni-watch-admin", action: "update-now", requestedAt: nowIso, lookbackDays: (s.schedule && s.schedule.lookbackDays) || 14 });
  const t = Math.floor(Date.now() / 1000).toString();
  let res;
  try {
    const v1 = await signHex(env.UPDATE_WEBHOOK_SECRET, t + "." + body);
    res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-TNI-Signature": "t=" + t + ",v1=" + v1 },
      body,
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    return json({ ok: false, error: "webhook_unreachable", message: "Could not reach the update service. Try again in a moment." }, 502);
  }
  if (res.status === 409) {
    return json({ ok: false, error: "too_soon", message: "A refresh is already running on the refresher — give it a few minutes.", manualRefresh: prev }, 409);
  }
  if (res.status === 503) {
    return json({ ok: false, error: "not_configured", message: "The refresher Worker doesn't have an xAI API key yet." }, 503);
  }
  if (!res.ok) {
    return json({ ok: false, error: "webhook_failed", message: "The update service rejected the request (HTTP " + res.status + ")." }, 502);
  }

  const manualRefresh = { status: "triggered", requestedAt: nowIso, message: "Feed update started — Grok (xAI API) is scanning active sources now." };
  // Written straight to KV (not via saveState) so "Last change" is not bumped. All other fields are preserved.
  const raw = await env.TNI_ADMIN_KV.get(STATE_KEY, "json").catch(() => null);
  const base = raw && typeof raw === "object" ? raw : s;
  await env.TNI_ADMIN_KV.put(STATE_KEY, JSON.stringify({ ...base, manualRefresh }));
  return json({ ok: true, manualRefresh });
}

export function onRequest() {
  return json({ ok: false, error: "method_not_allowed" }, 405, { Allow: "POST" });
}
