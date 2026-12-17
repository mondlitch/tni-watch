import { runRefresh, extractOutput } from "./src/index.js";
import fs from "node:fs";
const ed = JSON.parse(fs.readFileSync("../../public/data/stories.json", "utf8"));
const src = JSON.parse(fs.readFileSync("../../public/data/sources.json", "utf8"));
const store = { stories_live: JSON.stringify(ed), state: JSON.stringify({ sources: src.sources, schedule: src.schedule }) };
const kv = { async get(k, t) { const v = store[k]; return v == null ? null : t === "json" ? JSON.parse(v) : v; }, async put(k, v) { store[k] = v; } };
let raw;
const fetchImpl = async (u, o) => { const r = await fetch(u, o); if (String(u).startsWith("https://api.x.ai")) { const c = r.clone(); raw = await c.text(); fs.writeFileSync("/tmp/tni-xai-raw.json", raw); } return r; };
const t0 = Date.now();
try {
  const res = await runRefresh({ kv, apiKey: process.env.XAI_API_KEY, fetchImpl });
  console.log(JSON.stringify(res, null, 1));
  const out = JSON.parse(store.stories_live);
  fs.writeFileSync("/tmp/tni-new.json", JSON.stringify(out.stories.filter(s => s.addedBy === "xai"), null, 1));
  console.log("total", out.stories.length, out.updated, out.window);
} catch (e) { console.log("ERR", e.message); }
console.log("secs", (Date.now() - t0) / 1000);
