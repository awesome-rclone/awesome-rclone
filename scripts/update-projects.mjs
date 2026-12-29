import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { parseDirectory } from "../src/lib/directory.ts";

const { projects } = parseDirectory(readFileSync("README.md", "utf8"));
const file = "src/data/projects.json";
const previous = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
const catalog = {};
const day = value => value ? value.slice(0, 10) : null;

// Use gh's normal authentication locally and the read-only workflow token on Pages.
// One aliased query fetches all fields, including the latest stable release.
function github(batch) {
  const fields = batch.map(({ key }, i) => {
    const [owner, name] = key.split("/").map(value => JSON.stringify(value));
    return `p${i}: repository(owner: ${owner}, name: ${name}) {
      isPrivate stargazerCount pushedAt primaryLanguage { name } licenseInfo { spdxId name }
      latestRelease { tagName url publishedAt }
    }`;
  });
  const result = spawnSync("gh", ["api", "graphql", "-f", "query=query {" + fields.join("\n") + "}"], {
    encoding: "utf8", timeout: 30000,
  });
  // GraphQL can still return valid records when one of the projects has moved.
  const data = result.stdout && JSON.parse(result.stdout).data;
  for (const [i, project] of batch.entries()) {
    const repo = data?.["p" + i];
    if (!repo || repo.isPrivate) continue;
    const { latestRelease: release, licenseInfo: license } = repo;
    catalog[project.slug] = {
      stars: repo.stargazerCount,
      updated: day(repo.pushedAt),
      license: license?.spdxId && license.spdxId !== "NOASSERTION" ? license.spdxId : license?.name ?? null,
      language: repo.primaryLanguage?.name ?? null,
      release: release && { name: release.tagName, url: release.url, date: day(release.publishedAt) },
    };
  }
}

async function json(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function gitlab(project) {
  const api = "https://gitlab.com/api/v4/projects/" + encodeURIComponent(project.key);
  const [repo, languages, releases, commits] = await Promise.all([
    json(api + "?license=true"), json(api + "/languages"),
    json(api + "/releases?per_page=1"), json(api + "/repository/commits?per_page=1"),
  ]);
  const [release] = releases;
  return {
    stars: repo.star_count, updated: day(commits[0]?.committed_date ?? repo.last_activity_at),
    license: repo.license?.name ?? null,
    language: Object.keys(languages).sort((a, b) => languages[b] - languages[a])[0] ?? null,
    release: release ? { name: release.tag_name, url: release._links.self, date: day(release.released_at) } : null,
  };
}

async function docker(project) {
  const [owner, name] = project.key.split("/");
  const api = `https://hub.docker.com/v2/namespaces/${owner}/repositories/${name}`;
  const [repo, tags] = await Promise.all([json(api), json(api + "/tags?page_size=1")]);
  const [tag] = tags.results;
  return {
    stars: repo.star_count, updated: day(repo.last_updated),
    release: tag ? { name: tag.name, url: project.source + "/tags?name=" + encodeURIComponent(tag.name), date: day(tag.last_updated) } : null,
  };
}

const repositories = projects.filter(project => project.host === "GitHub");
for (let i = 0; i < repositories.length; i += 50) {
  try { github(repositories.slice(i, i + 50)); }
  catch { console.warn("GitHub metadata request failed."); }
}
for (const project of projects.filter(p => p.host !== "GitHub")) {
  try { catalog[project.slug] = await (project.host === "GitLab" ? gitlab(project) : docker(project)); }
  catch (error) { console.warn(project.key, error.message); }
}

let refreshed = 0;
const snapshot = {};
for (const { slug } of projects) {
  const record = catalog[slug];
  if (record && Number.isInteger(record.stars) && record.updated) {
    snapshot[slug] = record;
    refreshed++;
  } else if (previous[slug]) {
    console.warn("Using saved metadata for " + slug);
    snapshot[slug] = previous[slug];
  } else console.warn("No metadata available for " + slug);
}
if (!Object.keys(snapshot).length) throw new Error("Missing project data. Sign in with the GitHub CLI and retry.");
writeFileSync(file, JSON.stringify(snapshot, null, 2) + "\n");
console.log(`Refreshed ${refreshed} of ${projects.length} projects.`);
