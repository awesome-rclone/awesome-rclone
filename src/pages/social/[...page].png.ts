import type { APIRoute } from "astro";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import sharp from "sharp";
import satori from "satori";
import {
  base, categories, deployment, entries, name, projectHref, projects, sectionFor, site, socialKey, tools,
} from "../../lib/site";

type Card = { label: string; title: string; summary: string };
export function getStaticPaths() {
  const page = (href: string, label: string, title: string, summary: string) => ({
    params: { page: socialKey(href) }, props: { label, title, summary },
  });
  return [
    page(base, "Community directory", "Tools for rclone", `Explore ${entries.length} rclone resources and ${tools.length} interactive tools.`),
    page(deployment.href, "Deployment guide", deployment.name, deployment.description),
    ...tools.map(t => page(t.href, "Browser tool", "Rclone " + t.name, t.description)),
    ...categories.map(c => page(c.href, "Directory", c.name, c.teaser)),
    ...projects.map(p => page(projectHref(p), sectionFor(p.entries[0].category).name, p.entries[0].name, p.entries[0].description.split(/(?<=[.!?])\s/)[0])),
  ];
}

// Render text as paths for identical cards on macOS and Linux, without system fonts.
const require = createRequire(import.meta.url);
const fonts = ([400, 700] as const).map(weight => ({
  name: "Open Sans", weight,
  data: readFileSync(require.resolve(`@fontsource/open-sans/files/open-sans-latin-${weight}-normal.woff`)),
}));
const logo = readFileSync("public/img/logo_on_dark__horizontal_color.svg");
const mark = sharp(logo, { density: 720 }).resize(2260, 530)
  .extract({ left: 0, top: 0, width: 550, height: 530 }).png().toBuffer()
  .then(buffer => "data:image/png;base64," + buffer.toString("base64"));

const box = (style: Record<string, unknown>, children: unknown) =>
  ({ type: "div", props: { style: { display: "flex", ...style }, children } });

export const GET: APIRoute = async ({ props }) => {
  const { label, title, summary } = props as Card;
  const excerpt = summary.length > 106 ? summary.slice(0, 105).replace(/\s+\S*$/, "") + "…" : summary;
  const src = await mark;
  const layout = box({
    width: 1200, height: 630, padding: "52px 72px 44px", flexDirection: "column",
    background: "linear-gradient(115deg, #1d272f, #343f4b)", color: "white", fontFamily: "Open Sans",
  }, [
    { type: "img", props: { src, width: 550, height: 530, style: { position: "absolute", right: -125, top: 48, opacity: 0.1 } } },
    box({ alignItems: "center", fontSize: 33, fontWeight: 700, gap: 16 }, [
      { type: "img", props: { src, width: 55, height: 53 } }, name,
    ]),
    box({ position: "absolute", left: 72, top: 135, width: 1056, height: 360, flexDirection: "column", justifyContent: "center" }, [
      box({ fontSize: 24, fontWeight: 700, color: "#81d3f7", letterSpacing: 3 }, label.toUpperCase()),
      box({ fontSize: title.length > 29 ? 55 : title.length > 21 ? 68 : 82, fontWeight: 700, lineHeight: 1.16, marginTop: 16 }, title),
      box({ fontSize: 32, color: "#e1ebf2", maxWidth: 1000, lineHeight: 1.4, marginTop: 22 }, excerpt),
    ]),
    box({ position: "absolute", left: 72, top: 517, width: 1056, alignItems: "center", borderTop: "2px solid #53606d", paddingTop: 24, fontSize: 26, gap: 20 }, [
      box({ width: 48, height: 6, background: "#fb7a20" }, ""), site.hostname,
    ]),
  ]);
  const svg = await satori(layout, { width: 1200, height: 630, fonts });
  const image = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Response(new Uint8Array(image), { headers: { "Content-Type": "image/png" } });
};
