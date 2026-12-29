import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseDirectory, repository } from "../src/lib/directory.ts";

const markdown = readFileSync("README.md", "utf8");
const { categories, projects } = parseDirectory(markdown);
const all = categories.flatMap(section => section.entries);

test("all README listings appear once in their section and in README order", () => {
  const links = Array.from(markdown.matchAll(/^- \[.+?\]\((https?:\/\/[^)]+)\) - /gm), match => match[1]);
  assert.deepEqual(all.map(entry => entry.source), links);
  for (const section of categories) {
    assert.equal(new Set(section.entries.map(e => e.id)).size, section.entries.length);
    assert.ok(section.entries.every(e => e.category === section.slug));
  }
  assert.ok(!categories.some(c => ["Contributing", "Contents"].includes(c.name)));
});

test("existing category, subsection and duplicate project anchors remain stable", () => {
  const clients = categories.find(c => c.slug === "clients-and-guis")!;
  assert.ok(clients.groups.some(g => g.id === "clients-and-guis-terminal"));
  assert.ok(categories.find(c => c.slug === "forks-and-alternatives"));
  const sdk = projects.find(p => p.key === "rclone-ui/rclone-sdk")!;
  assert.deepEqual(sdk.entries.map(e => [e.id, e.group]), [
    ["rclone-sdk", "JavaScript / TypeScript"], ["rclone-sdk-2", "Rust"],
  ]);
  assert.match(sdk.entries[0].source, /#-javascript--typescript$/);
  assert.match(sdk.entries[1].html, /<a href="https:\/\/github.com\/rclone\/rclone-openapi">OpenAPI spec<\/a>/);
});

test("repository links are separate from packages, websites and documentation", () => {
  assert.equal(repository("https://github.com/x/y.git/")?.slug, "x/y");
  assert.equal(repository("https://gitlab.com/group/name/")?.slug, "gitlab/group/name");
  assert.equal(repository("https://hub.docker.com/r/rclone/rclone")?.slug, "docker/rclone/rclone");
  assert.equal(repository("https://github.com/rclone/rclone")?.slug, "rclone/rclone");
  for (const link of [
    "https://github.com/rclone/rclone/tree/master/librclone",
    "https://gitlab.com/group/name/-/issues", "https://pypi.org/project/rclone-api/",
    "https://rclone.org", "https://www.npmjs.com/package/@fyears/rclone-crypt",
  ]) assert.equal(repository(link), undefined, link);
});

test("new sections support formatted text and discard unsafe HTML and link protocols", () => {
  const extra = "## New tools\n- [Example](https://example.com) - Use **one** `tool`. <script>alert(1)</script> [link](javascript:alert)";
  const category = parseDirectory(extra).categories[0];
  assert.equal(category.slug, "new-tools");
  assert.match(category.entries[0].html, /<strong>one<\/strong> <code>tool<\/code>/);
  assert.doesNotMatch(category.entries[0].html, /<script|javascript:/);
  assert.throws(() => parseDirectory("## Tools\n- missing link"), /README.md:2/);
});
