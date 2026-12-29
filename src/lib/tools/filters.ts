import { matcher, type Pattern } from "./glob.ts";

export type Rule = { include: boolean; kind: "extension" | "folder" | "file" | "glob"; value: string };
export type Options = {
  rest?: "auto" | "include" | "exclude";
  ignoreCase?: boolean;
  depth?: string;
  minSize?: string;
  maxSize?: string;
  minAge?: string;
  maxAge?: string;
};

const literal = (text: string) => text.replace(/[\\?*[\]{}]/g, "\\$&");
const quote = (text: string) => "'" + text.replaceAll("'", "'\\''") + "'";

export function patternFor({ kind, value }: Rule) {
  const input = value.trim();
  if (!input || /[\r\n\0]/.test(input)) throw new Error("Enter a pattern on one line.");
  if (input.length > 512) throw new Error("Use a pattern of at most 512 characters.");
  if (kind === "glob") return input;
  if (kind === "extension") {
    const parts = input.split(",").map(ext => ext.trim().replace(/^\*?\./, ""));
    if (parts.some(ext => !ext || /[\\/*?{}[\]]/.test(ext))) throw new Error("Enter extensions separated by commas, such as jpg, png.");
    return "*." + (parts.length === 1 ? parts[0] : "{" + parts.join(",") + "}");
  }
  if (kind === "file") {
    if (input.endsWith("/")) throw new Error("Choose Folder to match a directory.");
    return literal(input);
  }
  const folder = input.replace(/\/(?:\*\*)?$/, "");
  if (!folder) throw new Error("Enter a folder name.");
  return literal(folder) + "/**";
}

export function importRules(text: string): Rule[] {
  const rules: Rule[] = [];
  for (const [i, line] of text.split(/\r?\n/).entries()) {
    const trimmed = line.trim();
    if (!trimmed || /^[#;]/.test(trimmed)) continue;
    if (trimmed === "!") {
      rules.length = 0;
      continue;
    }
    if (!/^[+-] \S/.test(trimmed)) throw new Error("Line " + (i + 1) + " needs a + or - followed by a space and a pattern.");
    rules.push({ include: trimmed.startsWith("+"), kind: "glob", value: trimmed.slice(2) });
  }
  if (!rules.length) throw new Error("Paste at least one active filter rule.");
  return rules;
}

const seconds: Record<string, number> = { ms: 0.001, s: 1, m: 60, h: 3600, d: 86400, w: 604800, M: 2592000, y: 31536000 };
function age(input: string) {
  const parts = input.match(/^(\d+(?:\.\d+)?)(ms|[smhdwMy])?$/);
  const number = parts && Number(parts[1]) * seconds[parts[2] || "s"];
  if (number === null || number > 9.22e9) throw new Error("Use an age like 30m, 12h or 7d.");
  return number;
}
function size(input: string) {
  const parts = input.match(/^(\d+(?:\.\d+)?)([bB]|[kKmMgGtTpPeE](?:i[bB]?)?)?$/);
  if (!parts) throw new Error("Use a size like 512B, 10M or 2GiB.");
  const number = Math.floor(Number(parts[1]) * 1024 ** "BKMGTPE".indexOf((parts[2]?.[0] || "K").toUpperCase()));
  if (number >= 2 ** 63) throw new Error("Use a smaller file size.");
  return number;
}

export type Outcome = { state: "Included" | "Excluded" | "Unknown"; reason: string };
export function buildFilters(rows: Rule[], opts: Options = {}) {
  const patterns: Pattern[] = rows.map((rule, i) => {
    try { return { include: rule.include, pattern: patternFor(rule) }; }
    catch (error) { throw new Error("Rule " + (i + 1) + " — " + (error as Error).message); }
  });
  const hasInclude = patterns.some(rule => rule.include);
  const hasExclude = patterns.some(rule => !rule.include);
  const excludeRest = opts.rest === "exclude" || (opts.rest !== "include" && hasInclude);
  const effective = [...patterns];
  if (excludeRest) effective.push({ include: false, pattern: "**" });
  const match = matcher(effective, !!opts.ignoreCase);
  const lines = effective.map(rule => (rule.include ? "+ " : "- ") + rule.pattern);
  const useInclude = hasInclude && !hasExclude && excludeRest;
  const useExclude = !hasInclude && !excludeRest;
  const flags = useInclude || useExclude
    ? patterns.map(rule => (rule.include ? "--include" : "--exclude") + (rule.pattern.startsWith("-") ? "=" : " ") + quote(rule.pattern))
    : lines.map(line => "--filter " + quote(line));

  const extra: string[] = [];
  if (opts.ignoreCase) extra.push("--ignore-case");
  const depth = Number(opts.depth);
  if (opts.depth) {
    if (!/^[1-9]\d*$/.test(opts.depth) || !Number.isSafeInteger(depth)) throw new Error("Max depth must be a positive whole number.");
    extra.push("--max-depth " + opts.depth);
  }
  for (const [name, value] of [["min-size", opts.minSize], ["max-size", opts.maxSize], ["min-age", opts.minAge], ["max-age", opts.maxAge]]) {
    if (value) extra.push("--" + name + " " + value);
  }
  const minSize = opts.minSize ? size(opts.minSize) : 0;
  const maxSize = opts.maxSize ? size(opts.maxSize) : Infinity;
  const minAge = opts.minAge ? age(opts.minAge) : 0;
  const maxAge = opts.maxAge ? age(opts.maxAge) : Infinity;
  if (minSize > maxSize) throw new Error("Minimum size cannot exceed maximum size.");
  if (minAge > maxAge) throw new Error("Minimum age cannot exceed maximum age.");

  function preview(line: string): Outcome {
    const [file, bytes, elapsed] = line.split("|").map(part => part.trim());
    const path = file.replace(/^\.?\//, "");
    if (!path || path.endsWith("/")) return { state: "Unknown", reason: "Enter a file path" };
    if (depth && path.split("/").length > depth) return { state: "Excluded", reason: "Max depth" };
    const rule = match(path);
    const reason = !rule || rule.index === rows.length ? "Unmatched" : "Rule " + (rule.index + 1);
    if (rule && !rule.include) return { state: "Excluded", reason };
    try {
      const missing = [];
      if (opts.minSize || opts.maxSize) {
        if (!bytes) missing.push("size");
        else {
          const value = size(bytes);
          if (value < minSize || value > maxSize) return { state: "Excluded", reason: "File size" };
        }
      }
      if (opts.minAge || opts.maxAge) {
        if (!elapsed) missing.push("age");
        else {
          const value = age(elapsed);
          if (value < minAge || value > maxAge) return { state: "Excluded", reason: "File age" };
        }
      }
      if (missing.length) return { state: "Unknown", reason: "Add " + missing.join(" and ") };
    } catch (error) {
      return { state: "Unknown", reason: (error as Error).message };
    }
    return { state: "Included", reason };
  }

  return {
    flags: [...flags, ...extra].join(" "),
    fileFlags: ["--filter-from filters.txt", ...extra].join(" "),
    file: lines.join("\n"),
    ordered: !useInclude && !useExclude,
    excludeRest,
    preview,
  };
}
