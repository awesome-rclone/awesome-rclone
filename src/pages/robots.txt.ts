import type { APIRoute } from "astro";
import { absolute } from "../lib/site";

export const GET: APIRoute = () =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${absolute("sitemap.xml")}\n`);
