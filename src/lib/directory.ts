import { fromMarkdown } from "mdast-util-from-markdown";
import { toString } from "mdast-util-to-string";
import { toHast } from "mdast-util-to-hast";
import { sanitize } from "hast-util-sanitize";
import { toHtml } from "hast-util-to-html";
import type { ListItem, Paragraph } from "mdast";

export type Repository = {
  host: "GitHub" | "GitLab" | "Docker Hub";
  key: string;
  source: string;
  slug: string;
};

export type Entry = {
  name: string;
  id: string;
  source: string;
  description: string;
  html: string;
  category: string;
  group: string;
  repository?: Repository;
};

export type Group = { name: string; id: string; entries: Entry[] };
export type Category = Group & { slug: string; groups: Group[] };
export type Project = Repository & { entries: Entry[] };

// These anchor IDs predate Astro. Keep them stable for bookmarks and incoming links.
export const slugify = (text: string) => text.toLowerCase().replaceAll("&", "and")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function repository(source: string): Repository | undefined {
  const { hostname, pathname } = new URL(source);
  const parts = pathname.replace(/^\/|\/$/g, "").split("/");
  if (!parts.every(part => /^[\w.-]+$/.test(part))) return;
  if (hostname === "hub.docker.com" && parts.length === 3 && parts[0] === "r") {
    const key = parts.slice(1).join("/");
    return { host: "Docker Hub", source: "https://hub.docker.com/r/" + key, key, slug: "docker/" + key };
  }
  if (hostname !== "github.com" && hostname !== "gitlab.com") return;
  if (parts.length < 2 || parts.includes("-") || (hostname === "github.com" && parts.length !== 2)) return;
  const key = parts.join("/").replace(/\.git$/, "");
  const gitlab = hostname === "gitlab.com";
  return {
    key, host: gitlab ? "GitLab" : "GitHub", source: `https://${hostname}/${key}`,
    slug: (gitlab ? "gitlab/" : "") + key,
  };
}

function parseEntry(item: ListItem, category: Category, group: Group | undefined): Entry {
  const paragraph = item.children[0];
  const invalid = () => new Error(`README.md:${item.position?.start.line} expected "- [Name](URL) - Description"`);
  if (paragraph?.type !== "paragraph" || item.children.length !== 1) throw invalid();
  const [link, separator, ...rest] = paragraph.children;
  if (link?.type !== "link" || separator?.type !== "text" || !/^\s+-\s+/.test(separator.value)) throw invalid();
  if (!/^https?:\/\//i.test(link.url)) throw invalid();
  const body: Paragraph = {
    type: "paragraph",
    children: [{ ...separator, value: separator.value.replace(/^\s+-\s+/, "") }, ...rest],
  };
  const name = toString(link);
  const description = toString(body).trim();
  if (!name || !description) throw invalid();
  const tree = toHast(body);
  if (!tree || tree.type !== "element") throw invalid();
  const html = toHtml(sanitize({ type: "root", children: tree.children }));
  const base = slugify(name) || "project";
  let id = base;
  for (let i = 2; category.entries.some(other => other.id === id); i++) id = base + "-" + i;
  return {
    id, name, source: link.url, description, html,
    category: category.slug, group: group?.name ?? "", repository: repository(link.url),
  };
}

export function parseDirectory(markdown: string) {
  const categories: Category[] = [];
  const repositories = new Map<string, Project>();
  let category: Category | undefined;
  let group: Group | undefined;
  for (const node of fromMarkdown(markdown).children) {
    if (node.type === "heading" && node.depth === 2) {
      group = undefined;
      const name = toString(node);
      if (name === "Contents" || name === "Contributing") {
        category = undefined;
        continue;
      }
      const id = slugify(name);
      const slug = id === "forks-and-alternate-builds" ? "forks-and-alternatives" : id;
      if (!slug || categories.some(c => c.slug === slug)) throw new Error("Invalid or duplicate category " + name);
      category = { name, id, slug, groups: [], entries: [] };
      categories.push(category);
    } else if (category && node.type === "heading" && node.depth === 3) {
      const name = toString(node);
      group = { name, id: slugify(category.name + " " + name), entries: [] };
      category.groups.push(group);
    } else if (category && node.type === "list") {
      for (const item of node.children) {
        const entry = parseEntry(item, category, group);
        category.entries.push(entry);
        group?.entries.push(entry);
        if (!entry.repository) continue;
        // A repository can have several language bindings in different subsections.
        const repo = entry.repository;
        const key = repo.host === "GitHub" ? repo.slug.toLowerCase() : repo.slug;
        const project = repositories.get(key) ?? { ...repo, entries: [] as Entry[] };
        entry.repository = repo.slug === project.slug ? repo : { ...repo, slug: project.slug };
        project.entries.push(entry);
        repositories.set(key, project);
      }
    }
  }
  if (!categories.length || categories.some(c => !c.entries.length)) throw new Error("Missing README category entries");
  return { categories, projects: [...repositories.values()] };
}
