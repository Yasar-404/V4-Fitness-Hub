// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// Canonical domain (confirm with the client before launch).
export default defineConfig({
  site: "https://www.v4fitness.in",
  trailingSlash: "always",
  build: { format: "directory" },
  prefetch: { defaultStrategy: "hover" },
  integrations: [sitemap()],
});
