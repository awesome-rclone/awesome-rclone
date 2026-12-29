// Run only to update the checked-in reference. Normal builds don't need rclone.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "rclone-reference-"));
const run = (...args) => execFileSync("rclone", args, {
  encoding: "utf8", cwd: dir, env: { HOME: dir, USERPROFILE: dir, PATH: process.env.PATH },
});

function readFlags(markdown) {
  const block = markdown.match(/^## Options\n\n```\n([\s\S]*?)^```/m)?.[1];
  if (!block) throw new Error("Missing options block");
  const flags = {};
  for (const line of block.trimEnd().split("\n")) {
    const match = line.match(/^  (?:-(.), |    )--([\w-]+)(?: (\S.*?))? {2,}(.+)$/);
    if (!match) throw new Error("Unexpected option format " + line);
    const [, alias = "", name, type = "", help] = match;
    // Keep platform-specific paths and machine defaults out of the reference.
    const text = help.includes(dir) ? help.split(" (default")[0] : help;
    // pflag uses backtick-quoted phrases from the help as argument placeholders.
    const boolean = name === "vfs-used-is-size" || name === "imagekit-only-signed";
    flags[name] = [alias, boolean ? "" : type, text];
  }
  return flags;
}

try {
  const version = run("version").split("\n")[0].split(" ")[1];
  run("gendocs", dir);
  const read = file => readFileSync(join(dir, "commands", file), "utf8").replaceAll("\r\n", "\n");
  const flags = readFlags(read("rclone.md"));
  flags.version = ["V", "", "Show the installed version of rclone."];
  const commands = {};
  for (const file of readdirSync(join(dir, "commands")).sort()) {
    if (file === "rclone.md" || !file.endsWith(".md")) continue;
    const markdown = read(file);
    const name = markdown.match(/^title: "rclone (.+)"$/m)[1];
    const description = markdown.match(/^description: "(.*)"$/m)[1];
    const local = readFlags(markdown);
    delete local.help;
    commands[name] = { description, flags: local };
  }
  if (Object.keys(flags).length < 500 || !commands.mount?.flags["vfs-cache-mode"]) {
    throw new Error("Use a full rclone build with mount support.");
  }
  const catalog = JSON.stringify({ version, flags, commands }, null, 2)
    .replace(/\[\n +("(?:\\.|[^"\\])*"),\n +("(?:\\.|[^"\\])*"),\n +("(?:\\.|[^"\\])*")\n +\]/g, "[$1, $2, $3]");
  if (catalog.includes(dir)) throw new Error("Local path in reference data");
  writeFileSync("src/lib/tools/rclone.json", catalog + "\n");
  console.log(version, Object.keys(flags).length, "global flags,", Object.keys(commands).length, "commands");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
