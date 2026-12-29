import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";
import readme from "../../README.md?raw";
import { parseDirectory, type Entry, type Project } from "./directory";
import { guides } from "./categories";

export const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");
export const site = new URL(base, import.meta.env.SITE);
export const absolute = (path: string) => new URL(path, site).href;
export const source = "https://github.com/awesome-rclone/awesome-rclone";
export const contribute = source + "/blob/main/contributing.md";
export const upstream = "https://rclone.org/";
export const name = "Awesome Rclone";
const directory = parseDirectory(readme);

function listDate() {
  try {
    const date = execFileSync("git", ["log", "-1", "--format=%cs", "--", "README.md"], {
      encoding: "utf8", stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (date) return date;
  } catch { /* Building a source archive without the Git history. */ }
  return statSync("README.md").mtime.toISOString().slice(0, 10);
}
export const updated = listDate();

export const categories = directory.categories.map(category => {
  const guide = guides[category.slug] ?? {
    title: `Rclone ${category.name}`,
    teaser: `Browse ${category.name.toLowerCase()} for rclone.`,
    intro: "", docs: [],
  };
  return { ...category, ...guide, href: base + category.slug + "/" };
});
export type Section = typeof categories[number];
export const sectionFor = (slug: string) => categories.find(c => c.slug === slug)!;
export const entries = categories.flatMap(c => c.entries);
export const projects = directory.projects;
export const projectHref = (repo: Pick<Project, "slug">) => base + "projects/" + repo.slug + "/";
export const entryHref = (entry: Entry) => entry.repository ? projectHref(entry.repository) : entry.source;
export const locationOf = (entry: Entry) => sectionFor(entry.category).href + "#" + entry.id;

// This page used to serve both sections. Keep its URL and all of its fragment links.
export const deployment = {
  name: "Deployment and integrations",
  title: "Deploy rclone with Docker, Kubernetes and CI",
  href: base + "deployment-and-integrations/",
  description: "Compare container images and integrations for running rclone on a server, in a Kubernetes cluster or as part of a build.",
  sections: [sectionFor("docker-images"), sectionFor("cloud-and-system-integrations")],
};
export const home = {
  title: "Awesome Rclone | GUIs, backup tools, SDKs and integrations",
  description: "Find rclone GUIs, sync and backup tools, API libraries, Docker images and integrations for managing cloud storage.",
};
export const flagExplainer = {
  name: "Flag explainer",
  href: base + "tools/flag-explainer/",
  keywords: "flags CLI explain a command --dry-run --transfers --checksum -vv",
  description: "Paste an rclone command to see what each flag does, including short options, storage backend settings and command-specific flags.",
};
export const filterBuilder = {
  name: "Filter builder",
  href: base + "tools/filter-builder/",
  keywords: "filters --include --exclude --filter --filter-from patterns glob",
  description: "Build rclone include and exclude patterns, test them on sample paths and copy the flags or download a filter file.",
};
export const bandwidthCalculator = {
  name: "Bandwidth calculator",
  href: base + "tools/bandwidth-calculator/",
  keywords: "speed upload download Mbps MiB/s duration ETA traffic limit",
  description: "Estimate rclone transfer time and convert upload and download speeds into an exact --bwlimit flag.",
};
export const systemdGenerator = {
  name: "systemd service generator",
  href: base + "tools/systemd-service-generator/",
  keywords: "Linux timer schedule automount boot startup unit file daemon",
  description: "Generate systemd units for a persistent rclone mount or a scheduled copy or sync job on Linux.",
};
export const tools = [flagExplainer, filterBuilder, bandwidthCalculator, systemdGenerator];
export const pages = [base, ...tools.map(t => t.href), ...categories.map(c => c.href), deployment.href, ...projects.map(projectHref)];
export const socialKey = (href: string) => href.slice(base.length, -1) || "home";

export const searchIndex = [
  ...entries.map(entry => ({
    title: entry.name, description: entry.description, section: sectionFor(entry.category).name,
    subsection: entry.group, href: entry.source, url: locationOf(entry), target: entryHref(entry),
    repository: entry.repository?.key,
  })),
  ...tools.map(tool => ({
    title: tool.name, description: tool.description, section: "Tools", keywords: tool.keywords,
    subsection: "", href: tool.href, url: tool.href, target: tool.href,
  })),
  ...[...categories, deployment].map(page => ({
    title: page.name, description: "teaser" in page ? page.teaser : page.description, section: "Guides",
    keywords: "intro" in page ? [page.intro, ...page.docs.map(([title]) => title)].join(" ") : page.title,
    subsection: "", href: page.href, url: page.href, target: page.href,
  })),
];

// Link across categories where projects work together or provide direct alternatives.
const connections: [string, string][] = [
  ["rclone/rclone", "rclone/rclone-web"],
  ["rclone/rclone", "rclone/rclone-ui"],
  ["rclone/rclone", "NyaMisty/fclone"],
  ["rclone/rclone-web", "rclone/rclone-ui"],
  ["rclone/rclone-openapi", "rclone-ui/rclone-sdk"],
  ["rclone/rclone-ui", "rclone-ui/rclone-sdk"],
  ["docker/rclone/rclone", "gitlab/encircle360-oss/rclone-nfs-server"],
];

export function relatedEntries(project: Project) {
  const matches = new Map<string, Entry>();
  const add = (peer?: Entry) => {
    if (!peer) return;
    const url = entryHref(peer);
    if (url !== projectHref(project) && !matches.has(url)) matches.set(url, peer);
  };
  for (const pair of connections) {
    if (pair.includes(project.slug)) {
      const other = pair.find(slug => slug !== project.slug);
      add(projects.find(p => p.slug === other)?.entries[0]);
    }
  }
  for (const entry of project.entries) {
    const peers = sectionFor(entry.category).entries;
    // Start next to this entry so the first few listings don't receive every link.
    const index = peers.indexOf(entry);
    const nearby = [...peers.slice(index + 1), ...peers.slice(0, index)];
    add(nearby.find(p => p.repository && p.repository.slug !== project.slug));
    nearby.filter(p => p.group === entry.group).forEach(add);
    nearby.forEach(add);
  }
  return Array.from(matches.values()).slice(0, 3);
}
