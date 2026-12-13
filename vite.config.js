import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Root-relative base: the SPA serves clean routes (/, /equipment, /about) on Cloudflare Pages
// (public/_redirects) and on `vite preview`. Runtime data and images live in public/ and are
// served unchanged at /data/... and /assets/...; Vite's own hashed bundles go to /static/.
export default defineConfig({
  plugins: [react()],
  base: "/",
  build: {
    outDir: "dist",
    assetsDir: "static",
    sourcemap: false,
    chunkSizeWarningLimit: 900
  }
});
