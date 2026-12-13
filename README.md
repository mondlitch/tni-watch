# TNI Watch

**Indonesian Defence & Military News** — a Janes / Naval News–style, red-and-white (Merah Putih) news site covering the Indonesian Army (TNI-AD), Navy (TNI-AL), Air Force (TNI-AU) and the Ministry of Defence (Kemhan).

Stories are rewritten summaries of public reporting from Indonesian and international defence outlets and official X accounts. Every story links to its original source. The edition is refreshed weekly by an automated routine that rewrites `data/stories.json` and pushes to this repo.

Live site: https://mondlitch.github.io/tni-watch/

## Structure (development branch: React + Vite)

```
index.html                      Vite entry (fonts, favicon, early <html lang> from localStorage)
vite.config.js                  base "/", bundles -> dist/static/
public/_redirects               Cloudflare Pages SPA fallback (/* /index.html 200)
public/data/stories.json        the current news edition (the file the weekly update touches)
public/data/equipment.json      equipment catalogue (198 platforms)
public/assets/                  photos (equipment/, img/) and top-down Compare sprites (sprites/)
src/main.jsx, src/App.jsx       React root + routes: /, /equipment, /about (+ /index.html, /equipment.html, /about.html aliases)
src/context/LangContext.jsx     shared EN | ID state (localStorage key tni-watch-lang, ?lang= override)
src/components/                 Navbar, Footer, Pic, Modal, SpecModal, CompareTray, CompareModal, EquipmentCard, StoryReader…
src/pages/                      NewsPage, EquipmentPage, AboutPage
src/lib/compareEngine.js        top-down canvas Compare engine (planes, helicopters, tanks, APCs, artillery) + COMPARISON OVERVIEW
src/lib/equipmentCore.js        shared equipment helpers;  src/lib/newsCore.js  news text helpers
src/lib/i18n/                   EN | ID UI strings
src/styles/styles.css           editorial red & white theme, responsive
```

`npm install`, then `npm run dev` (local dev), `npm run build` (outputs `dist/`) and `npm run preview`.
Deploy `dist/` to Cloudflare Pages (build command `npm run build`, output directory `dist`). The `main` branch keeps the original no-build vanilla site.

## data/stories.json format

```json
{
  "updated": "12 Dec 2026, 5:15 pm NZDT",
  "window": "28 Nov – 12 Dec 2026",
  "stories": [
    {
      "id": "army-cenderawasih-standby",
      "branch": "Army",            // "Army" | "Navy" | "Air Force" | "Joint"
      "lead": true,                // lead stories fill the front-page hero (1 main + 4 secondary)
      "headline": "…",
      "summary": "…",              // rewritten summary
      "headline_id": "…",          // Bahasa Indonesia headline (optional, falls back to headline)
      "summary_id": "…",           // Bahasa Indonesia summary (optional, falls back to summary)
      "source": "Pantau.com",      // outlet name, or "@handle (X)"
      "sourceType": "Outlet",      // "Outlet" | "X"
      "original": "…",             // original headline / post text
      "url": "https://…",          // verified original link
      "published": "3 Dec 2026, 2:50 pm NZDT",
      "sortKey": "2026-12-03T14:50:00+13:00"   // ISO 8601, used for ordering
    }
  ]
}
```

Stories are sorted newest-first by `sortKey`. The first five `lead: true` stories (by date) make up the hero.

## Languages (EN | ID)

A compact **EN | ID** toggle in the masthead switches the whole UI between English and Bahasa Indonesia. The choice is saved in `localStorage` (key `tni-watch-lang`, default `en`) and `<html lang>` updates to match; `?lang=id` / `?lang=en` in the URL overrides it. UI strings live in the `I18N` table at the top of `app.js`.

Each story carries optional Indonesian text in `headline_id` and `summary_id` (same facts, natural journalistic Bahasa Indonesia). If either is missing the site falls back to the English `headline` / `summary`. Search matches both languages. The weekly update should write both language versions for new stories.

## Rolling archive (1 year)

`data/stories.json` holds up to a rolling **1 year** of stories (append new editions, drop anything older than 365 days). The site only features the **latest week** first:

- "This week" = stories within 7 days of the newest story of `sortKey`. The hero, side leads and initial feed use only these.
- Older stories sit in the archive behind a **Load more stories (N older)** button (12 per click), under an "Earlier archive" divider.
- Search always covers the whole archive (15 results per page); branch / source filters reset back to this-week-first (or show the first archive batch if a filter has nothing this week).

## Run locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

(Opening `index.html` directly from disk won't load the JSON in most browsers — serve it over HTTP.)

## Hosting

- **GitHub Pages:** Settings → Pages → Deploy from branch → `main` / root. Already enabled for this repo.
- **Render:** New → Static Site → this repo, build command empty, publish directory `.`.
- **Vercel:** Import the repo, framework preset "Other", no build command, output directory `.`.

## Weekly updates

The update routine merges the new edition into `data/stories.json` (same schema, dedupe by `id`, prune anything older than 1 year), commits, and pushes to `main`. GitHub Pages redeploys automatically.

---

Not affiliated with TNI, Kemhan or any outlet credited. Always check the original source.

## Pages

- `index.html` — weekly news feed (`app.js`, `data/stories.json`).
- `equipment.html` — interactive guide to the TNI's major equipment (`equipment.js`, `data/equipment.json`): branch / category / status filters, bilingual search, spec drawer and 2–3 item compare.
- `about.html` — about, editorial standards, privacy policy, disclaimer and contact.
- `lang.js` — shared EN | ID toggle for the secondary pages (same `tni-watch-lang` localStorage key and `?lang=` override as the news page).

### `data/equipment.json`

Top level: {updated, note_en, note_id, platforms[]}. Each platform has id, branch (Navy | Army | Air Force), category (submarines | frigates | amphibious | tanks | armour | artillery | fighters | transports | trainers), name, cls, status (service | order), inService, onOrder, count_en/id, origin_en/id, manufacturer, role_en/id, units?, summary_en/id, specs{}, key[], ref, image, imageAlt, imageCredit, imageSource, context?. Only major platforms are listed (no patrol craft or small arms). Photos are in `assets/equipment/<id>.jpg`; context: true marks a class photo that isn't an Indonesian unit.

## Developer page (`/admin`)

Hidden page (not linked in the nav) for managing news sources, deleting/restoring stories and equipment, and setting the update timing. Backed by Cloudflare Pages Functions in `functions/api/` and the KV namespace bound as `TNI_ADMIN_KV`.

- Build for Cloudflare: `npm run build:cf` -> `dist/` with `_worker.js` (compiled Functions) and `_routes.json` (only /api/* invokes the worker; everything else is static + _redirects).
- Required secret: ADMIN_PASSWORD (encrypted, Cloudflare Pages -> Settings -> Variables and Secrets). Until it is set, /api/admin/* returns 503 and nobody can sign in. Optional: SESSION_SECRET to sign session cookies separately.
- Local full-stack test: `npx wrangler pages dev dist --kv TNI_ADMIN_KV --binding ADMIN_PASSWORD=<local-test-value>`. On vite dev/preview the API is stubbed (nothing hidden; /admin shows "preview mode").
- Seed/fallback data: public/data/sources.json (sources + default schedule) until the first save to KV.
