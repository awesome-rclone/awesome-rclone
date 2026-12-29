import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

// Compare each published page's main content, structured data and tool code.
// Global navigation, asset filenames in the head and star counter changes are incidental.
export function pageRevision(html, previous, today) {
  const main = html.match(/<div id="content">([\s\S]*?)<\/main>/)?.[1];
  const schema = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  if (!main || !schema) throw new Error("Missing main content or structured data for sitemap");
  const content = main.replace(/<dt>Stars<\/dt><dd>[\d,]+<\/dd>/g, "");
  const hash = createHash("sha256").update(schema).update(content).digest("hex");
  return { hash, date: previous?.hash === hash ? previous.date : today };
}

export function updateSitemap(outputDir, cacheFile) {
  const previous = existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, "utf8")) : {};
  const current = {};
  const path = join(outputDir, "sitemap.xml");
  const xml = readFileSync(path, "utf8");
  const base = new URL(xml.match(/<loc>(.*?)<\/loc>/)[1]);
  const today = new Date().toISOString().slice(0, 10);
  const dated = xml.replace(/<loc>(.*?)<\/loc>/g, (loc, url) => {
    const route = new URL(url).pathname.slice(base.pathname.length);
    const html = readFileSync(join(outputDir, route, "index.html"), "utf8");
    current[url] = pageRevision(html, previous[url], today);
    return loc + "<lastmod>" + current[url].date + "</lastmod>";
  });
  writeFileSync(path, dated);
  writeFileSync(cacheFile, JSON.stringify(current, null, 2) + "\n");
}
