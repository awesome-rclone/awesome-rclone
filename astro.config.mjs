import { defineConfig } from "astro/config";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { updateSitemap } from "./scripts/page-dates.mjs";

const domain = readFileSync(new URL("./CNAME", import.meta.url), "utf8").trim();
const target = new URL(process.env.SITE_URL || `https://${domain}/`);

export default defineConfig({
  site: target.origin,
  base: target.pathname,
  output: "static",
  integrations: [{
    name: "page-dates",
    hooks: {
      "astro:build:done": ({ dir }) => updateSitemap(fileURLToPath(dir), ".page-dates.json"),
    },
  }],
});
