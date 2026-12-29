// Verify the published HTML without needing a server, network or credentials.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { parse, walkSync } from "ultrahtml";

const read = file => readFileSync("dist/" + file, "utf8");
const files = new Set(readdirSync("dist", { recursive: true }).map(path => path.replaceAll("\\", "/")));
const sitemap = [...read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
const base = new URL(sitemap[0]);
const llms = read("llms.txt");
const routes = new Set(sitemap);
assert.equal(routes.size, sitemap.length, "Duplicate sitemap URL");
assert.equal([...read("sitemap.xml").matchAll(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g)].length, routes.size, "Missing page dates");
assert.equal(read("CNAME").trim(), readFileSync("CNAME", "utf8").trim());
assert.ok(read("robots.txt").includes(new URL("sitemap.xml", base).href));
assert.ok(/noindex/.test(read("404.html")));
const html = [...files].filter(file => file.endsWith("index.html"));
assert.equal(html.length, routes.size, "Some HTML pages are absent from the sitemap");
const anchors = new Map(), links = new Map(), titles = new Set(), previews = new Set();

for (const file of html) {
  const url = new URL(file.slice(0, -"index.html".length), base).href;
  assert.ok(routes.has(url), "Missing sitemap entry " + url);
  assert.ok(llms.includes("(" + url + ")"), "Missing llms.txt entry " + url);
  const ids = new Set(), destinations = [];
  anchors.set(url, ids);
  links.set(url, destinations);
  let title, description, canonical, graph, image, twitter, headings = 0;
  walkSync(parse(read(file)), node => {
    const { name, attributes: attr } = node;
    if (!attr) return;
    if (attr.id) {
      assert.ok(!ids.has(attr.id), file + " has duplicate #" + attr.id);
      ids.add(attr.id);
    }
    if (name === "h1") headings++;
    if (name === "title") title = node.children[0]?.value;
    if (name === "meta" && attr.name === "description") description = attr.content;
    if (attr.property === "og:image") image = attr.content;
    if (attr.name === "twitter:image") twitter = attr.content;
    if (name === "link" && attr.rel === "canonical") canonical = attr.href;
    if (name === "script" && attr.type === "application/ld+json") graph = JSON.parse(node.children[0].value);
    for (const path of [attr.href, attr.src, attr.srcset, attr["data-index"], attr.property === "og:image" && attr.content]) {
      if (!path) continue;
      const link = new URL(path, url);
      if (link.origin !== base.origin) continue;
      assert.ok(link.pathname.startsWith(base.pathname), file + " links outside the deployment path: " + path);
      const target = link.pathname.slice(base.pathname.length) + (link.pathname.endsWith("/") ? "index.html" : "");
      assert.ok(files.has(target), file + " has broken link " + path);
      if (name === "a" && target.endsWith("index.html")) destinations.push(link);
    }
  });
  assert.equal(headings, 1, file);
  assert.ok(title && description && graph?.["@graph"]?.length, "Missing metadata in " + file);
  assert.ok(!titles.has(title), "Duplicate title " + title);
  titles.add(title);
  assert.equal(canonical, url);
  assert.ok(image && image.startsWith(base.href) && !previews.has(image), "Missing or shared social image on " + file);
  assert.equal(image, twitter);
  const png = readFileSync("dist/" + new URL(image).pathname.slice(base.pathname.length));
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  previews.add(image);
}

function checkLink(link) {
  const url = link.origin + link.pathname;
  assert.ok(anchors.has(url), "Missing " + url);
  if (link.hash) assert.ok(anchors.get(url).has(decodeURIComponent(link.hash.slice(1))), "Missing " + link.href);
  return url;
}

const reachable = new Set([base.href]);
for (const page of reachable) {
  for (const link of links.get(page)) reachable.add(checkLink(link));
}
assert.deepEqual(reachable, routes, "Every page must be reachable through static navigation");
const records = JSON.parse(read("search-index.json"));
for (const record of records) {
  checkLink(new URL(record.url, base));
  if (new URL(record.target, base).origin === base.origin) checkLink(new URL(record.target, base));
}
for (const url of routes) {
  if (!url.includes("/projects/")) {
    assert.ok(url === base.href || records.some(record => new URL(record.target, base).href === url), "Missing tool or guide in search " + url);
  }
}
console.log(`Verified ${routes.size} pages and ${records.length} search entries.`);
