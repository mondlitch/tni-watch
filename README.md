# TNI Watch

**Indonesian Defence & Military News** — a Janes / Naval News–style, red-and-white (Merah Putih) news site covering the Indonesian Army (TNI-AD), Navy (TNI-AL), Air Force (TNI-AU) and the Ministry of Defence (Kemhan).

Stories are rewritten summaries of public reporting from Indonesian and international defence outlets and official X accounts. Every story links to its original source. The edition is refreshed weekly by an automated routine that rewrites `data/stories.json` and pushes to this repo.

Live site: https://mondlitch.github.io/tni-watch/

## Structure

```
index.html          page shell (masthead, sticky nav, hero, feed, sidebar, reader drawer)
styles.css          editorial red & white theme, responsive (desktop → foldables → phones)
app.js              dependency-free renderer: filters, search, hero, sidebar, reader
data/stories.json   the current edition (the only file the weekly update touches)
```

No framework, no build step. All paths are relative, so it works from a domain root or a subpath (e.g. GitHub Pages project sites).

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
