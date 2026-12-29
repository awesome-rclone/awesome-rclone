import test from "node:test";
import assert from "node:assert/strict";
import { buildFilters, importRules, type Rule } from "../src/lib/tools/filters.ts";
import { explain } from "../src/lib/tools/explain.ts";

const state = (rules: ReturnType<typeof buildFilters>, ...paths: string[]) =>
  paths.map(path => rules.preview(path).state);

test("simple extensions and folders generate the appropriate short form", () => {
  const photos = buildFilters([{ include: true, kind: "extension", value: "jpg, .png, *.gif" }], { ignoreCase: true });
  assert.equal(photos.flags, "--include '*.{jpg,png,gif}' --ignore-case");
  assert.equal(photos.file, "+ *.{jpg,png,gif}\n- **");
  assert.deepEqual(state(photos, "img/a.JPG", "photo.gif", "other.txt"), ["Included", "Included", "Excluded"]);
  const folders = buildFilters([{ include: false, kind: "folder", value: "/cache/" }]);
  assert.equal(folders.flags, "--exclude '/cache/**'");
  assert.deepEqual(state(folders, "cache/a", "cache/nested/b", "other/cache/a"), ["Excluded", "Excluded", "Included"]);
});

test("ordered rules allow exceptions, and exclude unreachable children", () => {
  const rules = importRules("+ /private/keep.jpg\n- private/**\n+ *.jpg");
  const mixed = buildFilters(rules);
  assert.equal(mixed.flags, "--filter '+ /private/keep.jpg' --filter '- private/**' --filter '+ *.jpg' --filter '- **'");
  assert.deepEqual(state(mixed, "private/keep.jpg", "private/other.jpg", "img/a.jpg", "notes.txt"),
    ["Included", "Excluded", "Included", "Excluded"]);
  assert.equal(mixed.preview("private/keep.jpg").reason, "Rule 1");
  const reversed = buildFilters([rules[1], rules[0], rules[2]]);
  assert.equal(reversed.preview("private/keep.jpg").state, "Excluded");
});

test("filter files support resets and comments and do not imply a final exclusion", () => {
  const rows = importRules("# files\n- old/**\n!\n; new\n+ *.js\n- tmp/**\n");
  assert.equal(rows.length, 2);
  const loaded = buildFilters(rows, { rest: "include", ignoreCase: true });
  assert.equal(loaded.fileFlags, "--filter-from filters.txt --ignore-case");
  assert.equal(loaded.file, "+ *.js\n- tmp/**");
  assert.deepEqual(state(loaded, "src/app.css", "tmp/app.js", "tmp/style.css"), ["Included", "Included", "Excluded"]);
  assert.throws(() => importRules("+ *.png\nbad"), /Line 2/);
});

test("glob syntax handles RE2, alternatives, anchored paths and character classes", () => {
  const globs = buildFilters(importRules("+ /src/*.{js,ts}\n+ item[!2]?.csv\n+ {{[a-z]+[0-9]{2}}}.txt"));
  assert.deepEqual(state(globs, "src/app.ts", "src/sub/app.ts", "other/src/index.js", "other/item1a.csv",
    "item2b.csv", "foo10.txt", "foo1.txt"), ["Included", "Excluded", "Excluded", "Included", "Excluded", "Included", "Excluded"]);
  for (const bad of ["***", "foo[", "foo{bar", "{{bad", "{{(}}"]) {
    assert.throws(() => buildFilters(importRules("- " + bad)), /Rule 1/);
  }
});

test("copyable flags quote special characters and literal names round-trip through the explainer", () => {
  const rule: Rule = { include: false, kind: "file", value: "Alex's [copy].txt" };
  const filter = buildFilters([rule]);
  assert.deepEqual(state(filter, rule.value, "Alex's c.txt"), ["Excluded", "Included"]);
  assert.equal(explain("rclone ls remote: " + filter.flags).flags[0].value, "Alex's \\[copy\\].txt");
  const dashed = buildFilters([{ ...rule, value: "--report.txt" }]);
  assert.equal(explain(dashed.flags).flags[0].value, "--report.txt");
});

test("size, age and depth constraints affect previews and stay outside filter files", () => {
  const limits = buildFilters([], { minAge: "1h", maxAge: "1M", minSize: "2K", maxSize: "1GiB", depth: "2" });
  assert.equal(limits.file, "");
  assert.equal(limits.flags, "--max-depth 2 --min-size 2K --max-size 1GiB --min-age 1h --max-age 1M");
  assert.deepEqual(state(limits, "img/a | 2048B | 2d", "b | 1K | 2d", "c | 1M | 31d", "dir/sub/d | 5K | 1h", "e"),
    ["Included", "Excluded", "Excluded", "Excluded", "Unknown"]);
  assert.throws(() => buildFilters([], { minAge: "7d", maxAge: "1d" }), /Minimum age/);
  assert.throws(() => buildFilters([], { minSize: "2G", maxSize: "90M" }), /Minimum size/);
  assert.throws(() => buildFilters([], { depth: "0" }), /depth/);
  assert.throws(() => buildFilters([], { minSize: "1M && other" }), /Use a size/);
});
