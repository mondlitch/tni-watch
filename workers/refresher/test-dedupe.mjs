import fs from "node:fs";
import { modelDedupe, estimateCost } from "./src/index.js";
const ed = JSON.parse(fs.readFileSync("../../public/data/stories.json","utf8"));
const fresh = JSON.parse(fs.readFileSync("/tmp/tni-new.json","utf8"));
const d = await modelDedupe({ apiKey: process.env.XAI_API_KEY, model: "grok-4.7", fresh, existing: ed.stories, fetchImpl: fetch });
console.log([...d.drop].map(i => fresh[i].headline), estimateCost(d.usage));
