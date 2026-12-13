import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Root-relative base: the SPA serves clean routes (/, /equipment, /about, /admin) on Cloudflare Pages
// (public/_redirects) and on `vite preview`. Runtime data and images live in public/ and are
// served unchanged at /data/... and /assets/...; Vite's own hashed bundles go to /static/.

// The /api/* Pages Functions (functions/) only run on Cloudflare (or `npx wrangler pages dev dist`).
// On vite dev/preview, answer the two read-only probes with harmless JSON so local pages stay
// error-free: nothing hidden, and the admin page shows "preview mode" instead of a sign-in error.
function localApiStub() {
  const handler = (req, res, next) => {
    const url = (req.url || "").split("?")[0];
    if (!url.startsWith("/api/")) return next();
    const send = (code, body) => {
      res.statusCode = code;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      res.end(JSON.stringify(body));
    };
    if (url === "/api/public-state") return send(200, { hiddenStories: [], hiddenEquipment: [], equipmentOverrides: {}, customEquipment: [], customStories: [] });
    if (url === "/api/admin/session") return send(200, { ok: false, preview: true });
    return send(501, { ok: false, error: "preview", message: "The admin API only runs on Cloudflare Pages (or wrangler pages dev)." });
  };
  return {
    name: "tni-local-api-stub",
    configureServer(server) { server.middlewares.use(handler); },
    configurePreviewServer(server) { server.middlewares.use(handler); }
  };
}

export default defineConfig({
  plugins: [react(), localApiStub()],
  base: "/",
  build: {
    outDir: "dist",
    assetsDir: "static",
    sourcemap: false,
    chunkSizeWarningLimit: 900
  }
});
