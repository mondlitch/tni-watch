// TNI Watch refresher: a Cloudflare Worker that refreshes the TNI Watch news feed through the xAI (Grok) API.
//
// - Cron trigger: Mondays 8:00 am NZ time. Cron runs in UTC: "0 19 * * SUN" = Monday 08:00 NZDT (UTC+13).
//   DST caveat: from April to September NZ is on NZST (UTC+12), so the same cron fires at 07:00 NZST.
//   Change it to "0 20 * * SUN" for winter if the exact hour matters.
// - POST /refresh: called by the Pages Function /api/admin/update-now. Signed Stripe-style with REFRESH_SECRET:
//   X-TNI-Signature: t=<unix seconds>,v1=<hex HMAC-SHA256 of "<t>.<raw body>">  (5 minute tolerance).
// - GET /status: public, non-secret summary of the last run.
// - POST /setup/xai-key: one-time key hand-off (body = key) authorised by a token whose SHA-256 is SETUP_TOKEN_SHA256.
//   The key is kept in this Worker's Durable Object storage (only this Worker's code can read it).
//   If an XAI_API_KEY secret is set on the Worker it takes precedence.
//
// The long-running work happens in a Durable Object alarm (up to 15 minutes of wall time), so the HTTP request
// returns immediately and the free-plan 30 s waitUntil limit doesn't apply.
//
// Output: KV key "stories_live" holds the merged archive in the stories.json schema ({ updated, window, stories }).
// The site reads it through /api/stories (no rebuild needed). manualRefresh in KV key "state" tracks Update now runs.

const STORIES_KEY = "stories_live";
const STATE_KEY = "state";
const LOG_KEY = "refresh_log";
const XAI_URL = "https://api.x.ai/v1/responses";
const DEFAULT_MODEL = "grok-4.7";
const MAX_ARCHIVE = 400;
const MAX_NEW = 15;
const BRANCHES = ["Army", "Navy", "Air Force", "Joint"];
const SIG_TOLERANCE_S = 300;
const JOB_STALE_MS = 20 * 60 * 1000;
const SEED_URL = "https://tni-watch.pages.dev/data/stories.json";
const DEFAULT_SOURCES = [
  { name: "Antara News", url: "https://www.antaranews.com/tag/tni" },
  { name: "Kompas", url: "https://www.kompas.com/tag/tni" },
  { name: "Indomiliter", url: "https://www.indomiliter.com/" },
  { name: "Airspace Review", url: "https://www.airspace-review.com/" },
  { name: "Naval News", url: "https://www.navalnews.com/" },
  { name: "Defense News", url: "https://www.defensenews.com/" },
  { name: "Janes", url: "https://www.janes.com/" },
  { name: "Kemhan RI", url: "https://www.kemhan.go.id/" },
];
// Official accounts searched with x_search (written without "@"). Sources of type "x" in /admin are added to these.
const OFFICIAL_X = ["Puspen_TNI", "tni_ad", "_TNIAU", "tni_al", "Kemhan_RI", "dispenad", "Dispenal", "Dispenau"];
// Known problem sites: ipdefenseforum.com redirects; tni.mil.id needs JavaScript (still allowed if Grok can read it).
const EXCLUDED_DOMAINS = ["ipdefenseforum.com"];

const enc = new TextEncoder();
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });

async function hmacHex(secret, msg) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(msg))));
}
async function sha256Hex(s) { return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s)))); }
function hex(b) { let h = ""; for (let i = 0; i < b.length; i++) h += b[i].toString(16).padStart(2, "0"); return h; }
function safeEqual(a, b) {
  a = String(a); b = String(b);
  let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
}
export async function verifySignature(secret, header, raw, nowS = Math.floor(Date.now() / 1000)) {
  if (!secret || !header) return false;
  const parts = {};
  for (const p of String(header).split(",")) { const i = p.indexOf("="); if (i > 0) parts[p.slice(0, i).trim()] = p.slice(i + 1).trim(); }
  if (!/^\d{9,11}$/.test(parts.t || "") || !/^[0-9a-f]{64}$/.test(parts.v1 || "")) return false;
  if (Math.abs(nowS - Number(parts.t)) > SIG_TOLERANCE_S) return false;
  return safeEqual(await hmacHex(secret, parts.t + "." + raw), parts.v1);
}

const runner = (env) => env.RUNNER.get(env.RUNNER.idFromName("main"));

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/status")) {
      return runner(env).fetch("https://runner/status");
    }
    if (url.pathname === "/refresh") {
      if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
      const raw = await request.text();
      if (raw.length > 8000) return json({ ok: false, error: "too_large" }, 413);
      if (!(await verifySignature(env.REFRESH_SECRET, request.headers.get("X-TNI-Signature"), raw))) return json({ ok: false, error: "bad_signature" }, 401);
      let body = {};
      try { body = JSON.parse(raw) || {}; } catch { body = {}; }
      return runner(env).fetch("https://runner/start", { method: "POST", body: JSON.stringify({ trigger: "manual", requestedAt: typeof body.requestedAt === "string" ? body.requestedAt : new Date().toISOString(), lookbackDays: body.lookbackDays }) });
    }
    if (url.pathname === "/setup/xai-key" && request.method === "POST") {
      return runner(env).fetch("https://runner/setup", { method: "POST", headers: { "X-Setup-Token": request.headers.get("X-Setup-Token") || "" }, body: await request.text() });
    }
    return json({ ok: false, error: "not_found" }, 404);
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runner(env).fetch("https://runner/start", { method: "POST", body: JSON.stringify({ trigger: "weekly", cron: event.cron, requestedAt: new Date().toISOString() }) }));
  },
};

export class RefreshRunner {
  constructor(state, env) { this.state = state; this.env = env; }
  async key() { return (typeof this.env.XAI_API_KEY === "string" && this.env.XAI_API_KEY) || (await this.state.storage.get("xaiKey")) || ""; }

  async fetch(request) {
    const path = new URL(request.url).pathname;
    const st = this.state.storage;
    if (path === "/status") {
      const [job, last, k] = await Promise.all([st.get("job"), st.get("lastRun"), this.key()]);
      return json({ ok: true, service: "tni-watch-refresher", model: this.env.XAI_MODEL || DEFAULT_MODEL, xaiKeyConfigured: !!k, running: !!job, lastRun: last || null });
    }
    if (path === "/setup") {
      const want = String(this.env.SETUP_TOKEN_SHA256 || "");
      const tok = request.headers.get("X-Setup-Token") || "";
      if (!/^[0-9a-f]{64}$/.test(want) || !tok) return json({ ok: false, error: "setup_disabled" }, 403);
      const got = await sha256Hex(tok);
      if (!safeEqual(got, want) || (await st.get("setupUsed")) === want) return json({ ok: false, error: "forbidden" }, 403);
      const k = (await request.text()).trim();
      if (k.length < 20 || k.length > 300 || /\s/.test(k)) return json({ ok: false, error: "bad_key" }, 400);
      await st.put("xaiKey", k);
      await st.put("setupUsed", want);
      return json({ ok: true, stored: true });
    }
    if (path === "/start") {
      let p = {};
      try { p = await request.json(); } catch { p = {}; }
      const job = await st.get("job");
      if (job && Date.now() - job.queuedAt < JOB_STALE_MS) return json({ ok: false, error: "busy", message: "A refresh is already running.", job: { trigger: job.trigger, queuedAt: new Date(job.queuedAt).toISOString() } }, 409);
      if (p.trigger === "weekly") {
        const s = await this.env.TNI_ADMIN_KV.get(STATE_KEY, "json").catch(() => null);
        if (s && s.schedule && s.schedule.paused) { await st.put("lastRun", { trigger: "weekly", status: "skipped", message: "Weekly schedule is paused in /admin.", at: new Date().toISOString() }); return json({ ok: true, skipped: "paused" }); }
      }
      if (!(await this.key())) return json({ ok: false, error: "no_xai_key", message: "The xAI API key isn't set up on the refresher yet." }, 503);
      await st.put("job", { trigger: p.trigger === "weekly" ? "weekly" : "manual", requestedAt: p.requestedAt || new Date().toISOString(), lookbackDays: p.lookbackDays, queuedAt: Date.now() });
      await st.setAlarm(Date.now() + 3000); // let update-now record "triggered" first
      return json({ ok: true, accepted: true, message: "Refresh queued." }, 202);
    }
    return json({ ok: false, error: "not_found" }, 404);
  }

  async alarm() {
    const st = this.state.storage;
    const job = await st.get("job");
    if (!job) return;
    const kv = this.env.TNI_ADMIN_KV;
    let result;
    try {
      if (job.trigger === "manual") await setManual(kv, { status: "running", requestedAt: job.requestedAt, startedAt: new Date().toISOString(), message: "Grok (xAI API) is scanning the sources now." });
      result = await runRefresh({ kv, apiKey: await this.key(), model: this.env.XAI_MODEL || DEFAULT_MODEL, lookbackDays: job.lookbackDays, trigger: job.trigger, maxToolCalls: Number(this.env.XAI_MAX_TOOL_CALLS) || 24, effort: this.env.XAI_REASONING_EFFORT || "low" });
      if (job.trigger === "manual") await setManual(kv, { status: "done", requestedAt: job.requestedAt, finishedAt: new Date().toISOString(), addedCount: result.added, message: result.message });
    } catch (e) {
      const msg = "Refresh failed: " + String((e && e.message) || e).slice(0, 300);
      result = { status: "failed", message: msg, added: 0 };
      if (job.trigger === "manual") await setManual(kv, { status: "failed", requestedAt: job.requestedAt, finishedAt: new Date().toISOString(), message: msg }).catch(() => {});
    }
    const entry = { trigger: job.trigger, status: result.status || "done", message: result.message, added: result.added, headlines: result.headlines || [], usage: result.usage || null, estCostUsd: result.estCostUsd ?? null, rejected: result.rejected || [], at: new Date().toISOString() };
    await st.put("lastRun", entry);
    try {
      const log = (await kv.get(LOG_KEY, "json").catch(() => null)) || [];
      await kv.put(LOG_KEY, JSON.stringify([entry].concat(Array.isArray(log) ? log : []).slice(0, 20)));
    } catch {}
    await st.delete("job");
  }
}

async function setManual(kv, m) {
  const s = (await kv.get(STATE_KEY, "json").catch(() => null)) || {};
  await kv.put(STATE_KEY, JSON.stringify({ ...s, manualRefresh: m }));
}

// ---------- refresh logic (exported for local testing) ----------

export async function runRefresh({ kv, apiKey, model = DEFAULT_MODEL, lookbackDays, trigger = "manual", fetchImpl = fetch, now = new Date(), maxToolCalls = 24, effort = "low" }) {
  if (!apiKey) throw new Error("xAI API key missing");
  const state = (await kv.get(STATE_KEY, "json").catch(() => null)) || {};
  let edition = await kv.get(STORIES_KEY, "json").catch(() => null);
  if (!edition || !Array.isArray(edition.stories)) {
    const r = await fetchImpl(SEED_URL, { cf: { cacheTtl: 0 } });
    if (!r.ok) throw new Error("Couldn't load the current archive (HTTP " + r.status + ")");
    edition = await r.json();
  }
  const existing = edition.stories.filter((s) => s && typeof s === "object");

  const lb = clampInt(lookbackDays || (state.schedule && state.schedule.lookbackDays) || 14, 3, 30);
  let fromMs = now.getTime() - lb * 86400000;
  const last = Date.parse(edition.refreshedAt || "");
  if (Number.isFinite(last)) fromMs = Math.max(fromMs, last - 3 * 86400000);
  fromMs = Math.min(fromMs, now.getTime() - 3 * 86400000);
  const from = new Date(fromMs), to = now;

  const srcList = Array.isArray(state.sources) && state.sources.length ? state.sources.filter((s) => s && s.enabled !== false && typeof s.url === "string") : DEFAULT_SOURCES;
  const outlets = srcList.filter((s) => s.type !== "x").map((s) => ({ name: String(s.name || "").slice(0, 80), url: s.url })).filter((s) => !EXCLUDED_DOMAINS.some((d) => s.url.includes(d)));
  const handles = uniq(OFFICIAL_X.concat(srcList.filter((s) => s.type === "x").map((s) => xHandle(s.url)).filter(Boolean))).slice(0, 20);

  const recent = existing.slice().sort((a, b) => Date.parse(b.sortKey) - Date.parse(a.sortKey)).slice(0, 60);
  const prompt = buildPrompt({ from, to, outlets, handles, recent });
  const t0 = Date.now();
  const resp = await callXai({ apiKey, model, prompt, from, to, handles, fetchImpl, opts: { maxToolCalls, effort } });
  const seconds = Math.round((Date.now() - t0) / 1000);

  const { text, citations } = extractOutput(resp);
  const parsed = parseJsonLoose(text);
  const cand = parsed && Array.isArray(parsed.stories) ? parsed.stories : [];

  const seenUrls = new Set(existing.map((s) => normUrl(s.url)).filter(Boolean));
  const seenTitles = existing.map((s) => tokens(s.headline + " " + (s.original || "")));
  const ids = new Set(existing.map((s) => s.id));
  const citeSet = new Set(citations.map(normUrl));
  const fresh = [], rejected = [];
  let leadUsed = false;
  for (const c of cand.slice(0, 25)) {
    if (fresh.length >= MAX_NEW) break;
    const v = await validateCandidate(c, { seenUrls, seenTitles, citeSet, fromMs: fromMs - 2 * 86400000, now, fetchImpl });
    if (!v.ok) { rejected.push(String((c && c.headline) || "?").slice(0, 80) + " — " + v.why); continue; }
    const s = v.story;
    const pre = s.branch === "Air Force" ? "af" : s.branch.toLowerCase();
    s.id = uniqueId(pre + "-" + kebab(s.headline).replace(new RegExp("^" + (pre === "af" ? "air-force" : pre) + "-"), "").slice(0, 48).replace(/-+$/, ""), ids);
    ids.add(s.id);
    if (s.lead && leadUsed) s.lead = false;
    if (s.lead) leadUsed = true;
    seenUrls.add(normUrl(s.url));
    seenTitles.push(tokens(s.headline + " " + s.original));
    fresh.push(s);
  }

  // Second, tool-free pass: drop candidates that repeat an event already in the archive (cheap; ignored if it fails).
  let dedupeUsage = null;
  if (fresh.length) {
    try {
      const d = await modelDedupe({ apiKey, model, fresh, existing, fetchImpl });
      dedupeUsage = d.usage;
      for (let i = fresh.length - 1; i >= 0; i--) if (d.drop.has(i)) { rejected.push(fresh[i].headline.slice(0, 80) + " — same event as an existing story"); fresh.splice(i, 1); }
    } catch {}
  }

  const merged = fresh.concat(existing).sort((a, b) => (Date.parse(b.sortKey) || 0) - (Date.parse(a.sortKey) || 0)).slice(0, MAX_ARCHIVE);
  const out = {
    updated: nzPublished(now),
    window: windowLabel(from, to),
    refreshedAt: now.toISOString(),
    refreshedBy: "xai:" + model,
    stories: merged,
  };
  await kv.put(STORIES_KEY, JSON.stringify(out));
  const usage = resp.usage || null;
  const cost = estimateCost(usage), cost2 = estimateCost(dedupeUsage);
  const n = fresh.length;
  return {
    status: "done", added: n, total: merged.length, seconds, usage, estCostUsd: cost == null ? null : Math.round((cost + (cost2 || 0)) * 10000) / 10000, rejected: rejected.slice(0, 15),
    headlines: fresh.map((s) => s.headline),
    message: n ? "Updated feed with " + n + " new " + (n === 1 ? "story" : "stories") + " via Grok (xAI API)." : "No new stories found this time (feed unchanged).",
  };
}

function buildPrompt({ from, to, outlets, handles, recent }) {
  const d = (x) => x.toISOString().slice(0, 10);
  return [
    "Find Indonesian military and defence news published between " + d(from) + " and " + d(to) + " (UTC dates; today is " + d(to) + ").",
    "",
    "Scope: TNI Angkatan Darat (Army), TNI Angkatan Laut (Navy, including the Marine Corps), TNI Angkatan Udara (Air Force), TNI headquarters (Joint) and the Ministry of Defence (Kemhan). Prioritise procurement and new equipment, defence industry (PT PAL, PT DI, Pindad, Len), exercises, operations, incidents and accidents, leadership changes, defence policy and international defence cooperation. Skip routine ceremonies, social/charity posts, sport, opinion pieces and anything not about Indonesia's military.",
    "",
    "Preferred sources (search these first; other reputable outlets are fine if they are the best source for an event):",
    outlets.map((s) => "- " + s.name + ": " + s.url).join("\n"),
    "Official X accounts (via x_search): " + handles.map((h) => "@" + h).join(", ") + ".",
    "Note: ipdefenseforum.com redirects (skip it). tni.mil.id often needs JavaScript; use news coverage instead if you can't read it.",
    "",
    "Already published on the site — do NOT return these events again, even from a different outlet:",
    recent.map((s) => "- " + String(s.headline).slice(0, 140) + " | " + s.url).join("\n"),
    "",
    "Rules:",
    "- Only include items you actually found with your search tools in this run, with the exact article or post URL you saw. Never invent URLs, names, numbers, quotes or dates.",
    "- One entry per event: merge duplicate coverage and pick the best primary source (prefer the preferred sources and official accounts).",
    "- Be efficient with searches: search each preferred source or topic once, open only articles you will use, then answer. You have a limited tool budget.",
    "- Aim for 5 to 15 genuinely new, distinct stories. Return fewer, or an empty list, if there aren't enough.",
    "- Write original summaries (don't copy article text): 3 to 5 factual sentences (60 to 120 words). English must be New Zealand English (defence, programme, organisation). Indonesian must be natural Bahasa Indonesia with the same facts.",
    "- branch is one of Army, Navy, Air Force, Joint (Joint = TNI HQ, Kemhan, multi-service or policy).",
    "- sourceType is X for an X post, otherwise Outlet. source is the outlet or account name (e.g. \"Antara News\", \"Puspen TNI\").",
    "- original is the article's original headline (or the post text, trimmed) in its original language.",
    "- publishedAt is the publication time as ISO 8601 with offset (e.g. 2026-12-14T10:30:00+07:00); use the date at 12:00 local time if only the date is known.",
    "- imageUrl is the article's main photo (og:image) if you saw it, otherwise an empty string.",
    "- lead is true for at most one story: the most significant of the batch.",
    "",
    "Return ONLY a JSON object, no markdown fences, in exactly this shape:",
    '{"stories":[{"branch":"Navy","headline":"...","summary":"...","headline_id":"...","summary_id":"...","source":"...","sourceType":"Outlet","original":"...","url":"https://...","publishedAt":"2026-12-14T10:30:00+07:00","imageUrl":"","imageAlt":"...","lead":false}]}',
  ].join("\n");
}

export async function modelDedupe({ apiKey, model, fresh, existing, fetchImpl }) {
  const arch = existing.slice().sort((a, b) => Date.parse(b.sortKey) - Date.parse(a.sortKey)).slice(0, 150)
    .map((s) => "- " + String(s.sortKey || "").slice(0, 10) + " " + String(s.headline).slice(0, 160)).join("\n");
  const cands = fresh.map((s, i) => i + ". " + s.sortKey.slice(0, 10) + " " + s.headline + " :: " + s.summary.slice(0, 260)).join("\n");
  const prompt = "Existing TNI Watch stories:\n" + arch + "\n\nNew candidates:\n" + cands +
    "\n\nWhich candidates report the SAME event or announcement as an existing story (including the same news from another outlet, or a restatement with no significant new development)? A genuinely new development (e.g. a test that has now actually happened after an earlier 'preparing' story, a contract signed after talks) is NOT a duplicate. Reply with JSON only: {\"duplicates\":[candidate numbers]}";
  const r = await fetchImpl(XAI_URL, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + apiKey },
    body: JSON.stringify({ model, input: [{ role: "user", content: prompt }], reasoning: { effort: "low" }, store: false }), signal: AbortSignal.timeout(120000) });
  if (!r.ok) throw new Error("dedupe HTTP " + r.status);
  const resp = await r.json();
  const p = parseJsonLoose(extractOutput(resp).text);
  const drop = new Set(((p && p.duplicates) || []).map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < fresh.length));
  return { drop, usage: resp.usage || null };
}

const SYSTEM = "You are the news editor for TNI Watch, a bilingual (New Zealand English and Bahasa Indonesia) website tracking Indonesian military and defence news. You research with the web_search and x_search tools, report only verified facts from sources you actually opened, and reply with strict JSON only.";

async function callXai({ apiKey, model, prompt, from, to, handles, fetchImpl, opts = {} }) {
  const body = {
    model,
    input: [{ role: "system", content: SYSTEM }, { role: "user", content: prompt }],
    tools: [
      { type: "web_search", filters: { excluded_domains: EXCLUDED_DOMAINS } },
      { type: "x_search", allowed_x_handles: handles, from_date: from.toISOString().slice(0, 10), to_date: to.toISOString().slice(0, 10) },
    ],
    store: false,
  };
  if (opts.maxToolCalls) body.max_tool_calls = opts.maxToolCalls;
  if (opts.effort) body.reasoning = { effort: opts.effort };
  let lastErr;
  for (let attempt = 0; attempt < 2; attempt++) {
    let r;
    try {
      r = await fetchImpl(XAI_URL, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + apiKey }, body: JSON.stringify(body), signal: AbortSignal.timeout(11 * 60 * 1000) });
    } catch (e) { lastErr = new Error("xAI API unreachable: " + String((e && e.message) || e).slice(0, 120)); continue; }
    if (r.ok) return r.json();
    const t = (await r.text().catch(() => "")).slice(0, 300).replace(/\s+/g, " ");
    lastErr = new Error("xAI API HTTP " + r.status + (t ? ": " + t : ""));
    if (r.status === 400 && (body.max_tool_calls || body.reasoning) && /max_tool_calls|reasoning|effort/i.test(t)) { delete body.max_tool_calls; delete body.reasoning; attempt--; continue; }
    if (r.status < 500 && r.status !== 429) break;
    await new Promise((res) => setTimeout(res, 5000));
  }
  throw lastErr;
}

export function extractOutput(resp) {
  let text = "";
  const citations = [];
  for (const item of (resp && resp.output) || []) {
    if (item && item.type === "message" && Array.isArray(item.content)) {
      for (const c of item.content) {
        if (c && typeof c.text === "string") text += c.text;
        for (const a of (c && c.annotations) || []) if (a && typeof a.url === "string") citations.push(a.url);
      }
    }
  }
  if (!text && resp && typeof resp.output_text === "string") text = resp.output_text;
  for (const u of (resp && resp.citations) || []) if (typeof u === "string") citations.push(u); else if (u && typeof u.url === "string") citations.push(u.url);
  return { text, citations };
}

export function parseJsonLoose(text) {
  if (!text) return null;
  const t = text.replace(/^\s*```(?:json)?/i, "").replace(/```\s*$/, "").trim();
  try { return JSON.parse(t); } catch {}
  const i = t.indexOf("{"), j = t.lastIndexOf("}");
  if (i >= 0 && j > i) { try { return JSON.parse(t.slice(i, j + 1)); } catch {} }
  return null;
}

async function validateCandidate(c, { seenUrls, seenTitles, citeSet, fromMs, now, fetchImpl }) {
  if (!c || typeof c !== "object") return { ok: false, why: "not an object" };
  const str = (v, n) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : "");
  const headline = str(c.headline, 300), summary = str(c.summary, 4000), hid = str(c.headline_id, 300), sid = str(c.summary_id, 4000);
  if (headline.length < 15 || summary.length < 80 || hid.length < 10 || sid.length < 80) return { ok: false, why: "missing EN/ID text" };
  if (!BRANCHES.includes(c.branch)) return { ok: false, why: "bad branch" };
  let url = str(c.url, 1000);
  if (!/^https?:\/\/[^\s/]+\.[^\s/]+/i.test(url)) return { ok: false, why: "bad url" };
  url = url.replace(/^http:/i, "https:");
  const nu = normUrl(url);
  if (seenUrls.has(nu)) return { ok: false, why: "duplicate url" };
  const tk = tokens(headline + " " + str(c.original, 400));
  if (seenTitles.some((t) => jaccard(t, tk) >= 0.6)) return { ok: false, why: "duplicate headline" };
  let ts = Date.parse(c.publishedAt);
  if (!Number.isFinite(ts)) ts = now.getTime();
  if (ts > now.getTime()) ts = now.getTime();
  if (ts < fromMs) return { ok: false, why: "too old" };

  const isX = c.sourceType === "X" || /^https:\/\/(www\.)?(x|twitter)\.com\//i.test(url);
  const cited = citeSet.has(nu);
  let image = /^https:\/\/\S+$/i.test(str(c.imageUrl, 1000)) ? str(c.imageUrl, 1000) : "";
  if (isX) {
    if (!/\/status\/\d+/.test(url) && !cited) return { ok: false, why: "X url without status id" };
  } else {
    const page = await probe(url, fetchImpl);
    if (page.status === 404 || page.status === 410) return { ok: false, why: "url " + page.status };
    if (!page.ok && !cited) return { ok: false, why: "url unverified (" + (page.status || "network") + ")" };
    if (page.image) image = page.image;
    if (page.finalUrl && seenUrls.has(normUrl(page.finalUrl))) return { ok: false, why: "duplicate url (redirect)" };
  }
  const iso = nzIso(new Date(ts));
  const source = str(c.source, 120) || hostName(url);
  return {
    ok: true,
    story: {
      id: "", branch: c.branch, lead: c.lead === true,
      headline, summary, source, sourceType: isX ? "X" : "Outlet",
      original: str(c.original, 400) || headline, url,
      published: nzPublished(new Date(ts)), sortKey: iso,
      imageAlt: str(c.imageAlt, 300) || headline, imageCredit: image ? source : "", imageType: image ? "source" : "none",
      headline_id: hid, summary_id: sid, image,
      addedBy: "xai",
    },
  };
}

async function probe(url, fetchImpl) {
  try {
    const r = await fetchImpl(url, { redirect: "follow", headers: { "User-Agent": "Mozilla/5.0 (compatible; TNIWatchBot/1.0; +https://tni-watch.pages.dev)", Accept: "text/html,application/xhtml+xml" }, signal: AbortSignal.timeout(10000) });
    let html = "";
    if (r.ok && r.body) {
      const reader = r.body.getReader();
      const dec = new TextDecoder();
      let n = 0;
      while (n < 200000) {
        const { done, value } = await reader.read();
        if (done) break;
        n += value.length;
        html += dec.decode(value, { stream: true });
        if (/<\/head>/i.test(html)) break;
      }
      try { reader.cancel(); } catch {}
    }
    let image = "";
    const m = html.match(/<meta[^>]+(?:property|name)=["'](?:og:image|og:image:url|twitter:image)["'][^>]*>/i);
    if (m) { const c = m[0].match(/content=["']([^"']+)["']/i); if (c) image = decodeEntities(c[1]); }
    if (image && image.startsWith("//")) image = "https:" + image;
    if (image && !/^https?:\/\//i.test(image)) { try { image = new URL(image, r.url || url).href; } catch { image = ""; } }
    if (image) image = image.replace(/^http:/i, "https:");
    return { ok: r.ok, status: r.status, image, finalUrl: r.url };
  } catch { return { ok: false, status: 0, image: "" }; }
}

// ---------- helpers ----------
function decodeEntities(s) { return s.replace(/&amp;/g, "&").replace(/&#0?38;/g, "&").replace(/&quot;/g, '"').replace(/&#x2F;/gi, "/"); }
function clampInt(v, lo, hi) { v = Math.round(Number(v)); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo; }
function uniq(a) { const s = new Set(), o = []; for (const x of a) { const k = x.toLowerCase(); if (!s.has(k)) { s.add(k); o.push(x); } } return o; }
function xHandle(u) { const m = /(?:x|twitter)\.com\/@?([A-Za-z0-9_]{1,15})/i.exec(String(u)); return m ? m[1] : ""; }
function hostName(u) { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return "Source"; } }
export function normUrl(u) {
  if (typeof u !== "string" || !u) return "";
  try {
    const x = new URL(u.trim());
    for (const k of [...x.searchParams.keys()]) if (/^(utm_|fbclid|gclid|ref$|s$|t$)/i.test(k)) x.searchParams.delete(k);
    const host = x.hostname.toLowerCase().replace(/^(www|m|amp)\./, "").replace(/^twitter\.com$/, "x.com");
    return host + x.pathname.replace(/\/amp\/?$/, "").replace(/\/+$/, "") + (x.searchParams.toString() ? "?" + x.searchParams.toString() : "");
  } catch { return u.trim().toLowerCase(); }
}
const STOP = new Set("the a an of to in on for and or with at by from as is are was be its it this that new over after into says said tni indonesia indonesian dan di ke dari yang untuk dengan pada ini itu akan".split(" "));
function tokens(s) { return new Set(String(s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w))); }
function jaccard(a, b) { if (!a.size || !b.size) return 0; let i = 0; for (const x of a) if (b.has(x)) i++; return i / (a.size + b.size - i); }
function kebab(s) { return String(s).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "story"; }
function uniqueId(base, taken) { let id = base || "story", n = 2; while (taken.has(id)) id = base + "-" + n++; return id; }
function nzParts(d, extra) {
  const p = {};
  new Intl.DateTimeFormat("en-NZ", { timeZone: "Pacific/Auckland", ...extra }).formatToParts(d).forEach((x) => { p[x.type] = x.value; });
  return p;
}
/** ISO-8601 with the Pacific/Auckland offset, e.g. 2026-12-13T17:57:00+13:00 */
export function nzIso(d) {
  const p = nzParts(d, { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
  const local = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  const off = Math.round((local - Math.floor(d.getTime() / 1000) * 1000) / 60000);
  const pad = (n) => String(n).padStart(2, "0"), a = Math.abs(off);
  return p.year + "-" + p.month + "-" + p.day + "T" + p.hour + ":" + p.minute + ":" + p.second + (off >= 0 ? "+" : "-") + pad(Math.floor(a / 60)) + ":" + pad(a % 60);
}
/** "13 Dec 2026, 5:57 pm NZDT" (same style as stories.json) */
export function nzPublished(d) {
  const p = nzParts(d, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZoneName: "short" });
  return p.day + " " + p.month + " " + p.year + ", " + p.hour + ":" + p.minute + " " + String(p.dayPeriod || "").toLowerCase() + " " + (p.timeZoneName || "NZT");
}
function windowLabel(a, b) {
  const pa = nzParts(a, { day: "numeric", month: "short", year: "numeric" }), pb = nzParts(b, { day: "numeric", month: "short", year: "numeric" });
  if (pa.year !== pb.year) return pa.day + " " + pa.month + " " + pa.year + " – " + pb.day + " " + pb.month + " " + pb.year;
  if (pa.month !== pb.month) return pa.day + " " + pa.month + " – " + pb.day + " " + pb.month + " " + pb.year;
  return pa.day + " – " + pb.day + " " + pb.month + " " + pb.year;
}
/** Rough USD estimate. Prefers xAI's own cost field when present; else grok-4.7 list prices ($2/M in, $6/M out incl. reasoning) + $5/1k tool calls. */
export function estimateCost(u) {
  if (!u) return null;
  if (Number.isFinite(u.cost_in_usd_ticks)) return Math.round(u.cost_in_usd_ticks / 1e10 * 10000) / 10000;
  const inT = u.input_tokens || 0, outT = u.output_tokens || 0;
  const tools = u.num_server_side_tools_used || 0;
  return Math.round(((inT * 2 + outT * 6) / 1e6 + tools * 0.005) * 10000) / 10000;
}
