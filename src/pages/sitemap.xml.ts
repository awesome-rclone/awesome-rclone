import type { APIRoute } from "astro";
import { absolute, pages } from "../lib/site";

export const GET: APIRoute = () => {
  const urls = pages.map(path =>
    `  <url><loc>${absolute(path).replaceAll("&", "&amp;")}</loc></url>`
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml" } });
};
