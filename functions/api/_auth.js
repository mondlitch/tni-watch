// Shared helpers for TNI Watch Pages Functions (not a route: exports no onRequest handlers).
// Zero runtime dependencies: Web Crypto (crypto.subtle) only. Fails closed when ADMIN_PASSWORD is unset.

export const COOKIE = "tni_admin_session";
export const MAX_AGE = 604800; // 7 days
const enc = new TextEncoder();

export function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...extra,
    },
  });
}

export function notConfigured() {
  return json({ ok: false, error: "not_configured", message: "ADMIN_PASSWORD secret is not configured in Cloudflare Pages yet." }, 503);
}

function hasPassword(env) {
  return !!(env && typeof env.ADMIN_PASSWORD === "string" && env.ADMIN_PASSWORD.length > 0);
}
function secretOf(env) {
  return env.SESSION_SECRET || env.ADMIN_PASSWORD;
}

function b64url(bytes) {
  let s = "";
  const a = new Uint8Array(bytes);
  for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(msg)));
}

/** Constant-time string comparison: both sides are hashed to fixed-length digests, then XOR-compared. */
export async function safeEqual(a, b) {
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(String(a))),
    crypto.subtle.digest("SHA-256", enc.encode(String(b))),
  ]);
  const x = new Uint8Array(ha), y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

export async function checkPassword(env, password) {
  if (!hasPassword(env) || typeof password !== "string") return false;
  return safeEqual(password, env.ADMIN_PASSWORD);
}

/** Token = "<exp>.<HMAC-SHA256(secret, 'tni-admin|v1|<exp>')>" */
export async function makeSessionCookie(env) {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const sig = b64url(await hmac(secretOf(env), "tni-admin|v1|" + exp));
  return COOKIE + "=" + exp + "." + sig + "; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=" + MAX_AGE;
}

export function clearSessionCookie() {
  return COOKIE + "=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0";
}

function readCookie(request, name) {
  const raw = request.headers.get("Cookie") || "";
  for (const part of raw.split(";")) {
    const i = part.indexOf("=");
    if (i > -1 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
}

async function validSession(request, env) {
  const tok = readCookie(request, COOKIE);
  if (!tok) return false;
  const m = /^(\d{1,12})\.([A-Za-z0-9_-]{20,})$/.exec(tok);
  if (!m) return false;
  const exp = Number(m[1]);
  if (!(exp > Math.floor(Date.now() / 1000))) return false;
  const want = b64url(await hmac(secretOf(env), "tni-admin|v1|" + exp));
  return safeEqual(m[2], want);
}

/** Same-origin guard for state-changing requests (defence in depth on top of SameSite=Strict). */
export function sameOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return true; // same-origin fetches from older browsers may omit it; cookie is SameSite=Strict anyway
  try { return new URL(origin).host === new URL(request.url).host; } catch { return false; }
}

/** Returns { ok: true } or a ready-to-return 401 / 503 JSON Response. */
export async function requireAdmin(request, env) {
  if (!hasPassword(env)) return notConfigured();
  if (!(await validSession(request, env))) return json({ ok: false, error: "unauthorized", message: "Sign in required." }, 401);
  return { ok: true };
}
