// GET /api/public-state: public, read-only list of hidden story / equipment IDs live equipment edits, and admin-added equipment and articles.
import { json } from "./_auth.js";
import { loadState } from "./_store.js";

export async function onRequestGet({ env }) {
  const s = await loadState(env);
  return json({ hiddenStories: s.hiddenStories, hiddenEquipment: s.hiddenEquipment, equipmentOverrides: s.equipmentOverrides || {}, customEquipment: s.customEquipment || [], customStories: s.customStories || [] });
}
