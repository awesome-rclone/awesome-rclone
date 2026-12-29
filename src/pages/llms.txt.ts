import type { APIRoute } from "astro";
import { absolute, base, contribute, categories, deployment, entryHref, home, name, source, tools, updated } from "../lib/site";

export const GET: APIRoute = () => {
  const lines = [
    "# " + name, "", "> " + home.description, "",
    "List updated " + updated + ". Repository pages link to the original projects.", "",
    "## Directory", "",
    `- [All categories](${absolute(base)})`,
    `- [${deployment.name}](${absolute(deployment.href)})`,
    `- [Source list](${source})`,
    `- [Contributing](${contribute})`, "",
    "## Tools", "",
    ...tools.map(tool => `- [${tool.name}](${absolute(tool.href)}): ${tool.description}`), "",
  ];
  for (const category of categories) {
    lines.push("## " + category.name, "", `- [${category.name}](${absolute(category.href)}): ${category.teaser}`);
    for (const entry of category.entries) {
      const label = entry.name + (entry.group ? " (" + entry.group + ")" : "");
      const origin = entry.repository ? ` [${entry.repository.host}](${entry.source})` : "";
      lines.push(`- [${label}](${absolute(entryHref(entry))}): ${entry.description}${origin}`);
    }
    lines.push("");
  }
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
