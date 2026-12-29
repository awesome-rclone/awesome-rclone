import test from "node:test";
import assert from "node:assert/strict";
import { pageRevision } from "../scripts/page-dates.mjs";

test("sitemap dates advance only for pages whose primary content or schema changed", () => {
  const html = '<script type="application/ld+json">{}</script><nav>Nav</nav><main><div id="content"><dt>Stars</dt><dd>18</dd><p>v1.0</p></div></main>';
  const before = "2026-01-01", after = "2026-02-01";
  const record = pageRevision(html, undefined, before);
  assert.equal(pageRevision(html, record, after).date, before);
  assert.equal(pageRevision(html.replace("18", "19").replace("Nav", "Links"), record, after).date, before);
  assert.equal(pageRevision(html.replace("v1.0", "v2.0"), record, after).date, after);
  assert.equal(pageRevision(html.replace("{}", '{"name":"example"}'), record, after).date, after);
});
