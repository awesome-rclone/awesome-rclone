import { RE2JS } from "re2js";

// rclone/lib/glob and fs/filter, ported for local previews. See public/rclone-license.txt.
// Use RE2 semantics even inside {{...}}. Never run user patterns as JavaScript regexps.
export function pathPattern(glob: string, ignoreCase: boolean) {
  let re = glob.startsWith("/") ? "^" : "(^|/)";
  let braces = 0;
  for (let i = glob.startsWith("/") ? 1 : 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "\\") {
      if (++i === glob.length) throw new Error("A trailing backslash needs another character.");
      re += "\\" + glob[i];
    } else if (c === "*") {
      if (glob[i+1] !== "*") re += "[^/]*";
      else {
        if (glob[i+2] === "*") throw new Error("Use * or ** instead of three consecutive stars.");
        i++;
        re += ".*";
      }
    } else if (c === "?") re += "[^/]";
    else if (c === "[") {
      const start = i;
      let depth = 1;
      while (depth && ++i < glob.length) {
        if (glob[i] === "[") depth++;
        if (glob[i] === "]") depth--;
      }
      if (depth) throw new Error("Missing ] at the end of a character class.");
      const body = glob.slice(start + 1, i);
      if (!body || body === "^" || body === "!") throw new Error("A character class cannot be empty.");
      re += "[" + body.replace(/^[!^]/, "^/") + "]";
    } else if (c === "]") throw new Error("Unmatched ].");
    else if (c === "{" && glob[i+1] === "{") {
      let end = glob.indexOf("}}", i + 2);
      if (end < 0) throw new Error("Close the regular expression with }}.");
      while (glob[end+2] === "}") end++;
      re += "(" + glob.slice(i + 2, end) + ")";
      i = end + 1;
    } else if (c === "{") {
      re += "(";
      braces++;
    } else if (c === "}") {
      if (!braces) throw new Error("Unmatched }.");
      re += ")";
      braces--;
    } else if (c === "," && braces) re += "|";
    else re += ".+()|^$".includes(c) ? "\\" + c : c;
  }
  if (braces) throw new Error("Close the pattern with }.");
  return RE2JS.compile((ignoreCase ? "(?i)" : "") + re + "$");
}

// Include rules also tell rclone which directories it must descend into.
function parents(pattern: string) {
  if (/{[^{}]*(\*\*|\/)[^{}]*}|\{\{|\}\}|{[^{}]*{/.test(pattern)) return ["/**"];
  const result = new Set<string>();
  let rest = pattern.replace(/\/{2,}/g, "/");
  while (true) {
    const slash = rest.lastIndexOf("/");
    const star = rest.lastIndexOf("**");
    const i = Math.max(slash, star);
    if (i < 0) break;
    rest = rest.slice(0, i);
    result.add(rest + (star > slash ? "**/" : "/"));
  }
  if (!result.size) result.add("/**");
  result.delete("/");
  return result;
}

export type Pattern = { include: boolean; pattern: string };
type Match = { include: boolean; index: number; re: RE2JS };

export function matcher(rules: Pattern[], ignoreCase: boolean) {
  const files: Match[] = [], directories: Match[] = [];
  rules.forEach(({ include, pattern }, index) => {
    try {
      const dir = pattern.endsWith("/");
      if (dir && !include) pattern += "**";
      const both = pattern.includes("**");
      const match = { include, index, re: pathPattern(pattern, ignoreCase) };
      if (!dir || both) {
        files.push(match);
        if (include || pattern === "*") {
          for (const parent of parents(pattern)) directories.push({ include, index, re: pathPattern(parent, ignoreCase) });
        }
      }
      if (dir || both) directories.push(match);
    } catch (error) {
      throw new Error("Rule " + (index + 1) + " — " + (error as Error).message);
    }
  });
  return (path: string) => {
    for (let i = path.indexOf("/"); i >= 0; i = path.indexOf("/", i + 1)) {
      const parent = path.slice(0, i+1);
      const dir = directories.find(rule => rule.re.test(parent));
      if (dir && !dir.include) return dir;
    }
    return files.find(rule => rule.re.test(path));
  };
}
