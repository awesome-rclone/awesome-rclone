import reference from "./rclone.json" with { type: "json" };

type Flags = Record<string, string[]>; // [short name, value type, help] from rclone gendocs
const commands: Record<string, { description: string; flags: Flags }> = {
  ...reference.commands,
  // The built-in help commands are omitted by gendocs.
  help: { description: "Show help for rclone commands.", flags: {} },
  "help flags": {
    description: "List global flags, optionally filtering the results.",
    flags: {
      group: ["", "string", "Show only flags from this group."],
      name: ["", "", "Search flag names only, skipping the descriptions."],
    },
  },
};

type Option = { name: string; type: string; help: string };
function options(flags: Flags) {
  const result = new Map<string, Option>();
  for (const [name, [alias, type, help]] of Object.entries(flags)) {
    const option = { name, type, help };
    result.set("--" + name, option);
    if (alias) result.set("-" + alias, option);
  }
  return result;
}
const globalFlags = options(reference.flags);
const localFlags = new Map(Object.entries(commands).map(([name, cmd]) => [name, options(cmd.flags)]));
const standalone = new Map<string, Option>();
for (const flags of localFlags.values()) {
  for (const [key, option] of flags) {
    const previous = standalone.get(key);
    if (!previous) standalone.set(key, option);
    else if (option.name !== previous.name || option.type !== previous.type) {
      standalone.set(key, { name: "", type: "", help: "This option has several meanings. Include the rclone command name for the right explanation." });
    }
  }
}

// Tokenize one command as text. Never evaluate substitutions or expand variables and globs.
function tokenize(text: string) {
  const words: string[] = [];
  let word = "", quote = "", started = false, warning = "";
  const finish = () => {
    if (started) words.push(word);
    started = false;
    word = "";
  };
  const input = text.trim().replace(/\r\n?/g, "\n");
  for (let i = 0; i < input.length; i++) {
    const c = input[i], next = input[i + 1];
    if (quote !== "'" && (c === "\\" || c === "`" || c === "^") && next === "\n") {
      i++;
    } else if (c === "\\" && quote !== "'" && next && (quote ? /["\\$`]/ : /[\s'"\\$`#;|&<>]/).test(next)) {
      word += next;
      started = true;
      i++;
    } else if (quote) {
      if (c === quote) quote = "";
      else word += c;
    } else if (c === "'" || c === '"') {
      started = true;
      quote = c;
    } else if (c === "#" && !started) {
      break;
    } else if (";|&<>".includes(c) || (c === "\n" && /^\s*(?:sudo\s+)?rclone\b/i.test(input.slice(i+1)))) {
      warning = "Only the first command is shown. Paste one command at a time, without pipes or redirects.";
      break;
    } else if (/\s/.test(c)) {
      finish();
    } else {
      word += c;
      started = true;
    }
  }
  finish();
  if (quote) warning = "Close the unmatched quote to separate the remaining flags.";
  return { words, warning };
}

const descriptions: Record<string, string> = {
  "dry-run": "Preview changes without writing or deleting files.",
  progress: "Show a live progress display with transfer rates and remaining time.",
  transfers: "Set how many files can transfer at once. The default is 4.",
  checkers: "Set how many files rclone can check in parallel. The default is 8.",
  "backup-dir": "Move old destination files here before overwriting or deleting them, keeping the original folder structure.",
  "buffer-size": "Reserve up to this much memory per open file to read ahead during transfers.",
  "log-file": "Write log messages to this file instead of the terminal.",
  "max-age": "Skip files whose last modification is older than this age. For example, 7d keeps the past week.",
  "min-age": "Skip files modified more recently than this age. This can avoid copying files still being written.",
  "max-size": "Skip files larger than this size. M and G mean MiB and GiB.",
  "min-size": "Skip files smaller than this size. M and G mean MiB and GiB.",
  "exclude-if-present": "Skip a directory and its contents when the directory contains this marker file.",
  "include-from": "Read include patterns from a file, one per line. Files outside those patterns are skipped.",
  "exclude-from": "Read exclude patterns from a file, one per line. Files that match a pattern are skipped.",
  checksum: "Compare size and checksum instead of size and modification time. If no common hash is available, only size is checked.",
  "fast-list": "Request a recursive listing when supported. This uses more memory to reduce requests.",
  include: "Keep matching files. Files that match none of your include patterns are skipped.",
  exclude: "Skip files and folders that match this pattern.",
  filter: "Apply an ordered rule. + includes a match, - excludes it and ! clears previous rules. The first match wins.",
  "filter-from": "Read ordered filter rules from a file, one per line. Use - to read standard input.",
  "ignore-case": "Ignore uppercase and lowercase differences in filter patterns.",
  "delete-excluded": "Delete excluded files from the destination during a sync. This can remove files you meant to keep.",
  "ignore-existing": "Skip every file already present at the destination, even if the source changed.",
  "ignore-errors": "Allow deletions during sync even when rclone has encountered errors.",
  "vfs-cache-mode": "Choose which files use a local disk cache. In full mode both reads and writes are cached.",
  bwlimit: "Limit overall transfer speed. For example, 10M means 10 MiB per second. A pair such as 5M:10M sets upload and download separately.",
  help: "Display help for this command.",
};

const cautions: Record<string, string> = {
  sync: "Sync can delete files that exist only at the destination. Check the planned changes with --dry-run first.",
  move: "Move removes source files after successful transfers. Check the plan with --dry-run first.",
  moveto: "Move removes the source after a successful transfer.",
  bisync: "Bisync can propagate deletions in both directions. Review the changes with --dry-run first.",
  delete: "Delete removes matching files. Review the selection with --dry-run first.",
  deletefile: "Deletefile removes a single file and ignores filters.",
  purge: "Purge removes the entire path, including its contents. It ignores filters.",
};

const sensitive = /(?:^|-)(?:pass(?:word|phrase)?s?|secret|token|key|credentials?|bearer|auth|cookie|headers?|sas|proxy|connection-string|client-id|user$|service-account|url)(?:-|$)/i;
const isFlag = (word: string) => /^-(?:-|[a-zA-Z])/.test(word);
const disabled = (value?: string) => /^(?:false|f|0)$/i.test(value ?? "");
const has = (obj: object, key: string) => Object.hasOwn(obj, key);

export type Explained = { flag: string; name: string; value?: string; inline?: boolean; help: string; problem?: string };

export function displayFlag({ flag, inline, value }: Explained) {
  if (value === undefined) return flag;
  const quoted = /[\s*?\[\]{}$|&;'"]/.test(value) && value !== '""'
    ? "'" + value.replaceAll("'", "'\\''") + "'" : value;
  return flag + (inline ? "=" : " ") + quoted;
}

export function explain(text: string) {
  const { words, warning } = tokenize(text);
  const notices = warning ? [warning] : [];
  const flags: Explained[] = [];
  let command = "", unknown = false, argumentsStarted = false, verbosity = 0;
  let i = 0;
  while (i < words.length && (/^(?:\$|>|sudo|env|command)$/i.test(words[i]) || /^\w+=/.test(words[i]))) i++;
  if (/(?:^|[\\/])rclone(?:\.exe)?$/i.test(words[i] ?? "")) i++;

  const lookup = (key: string) => localFlags.get(command)?.get(key) ?? globalFlags.get(key)
    ?? (!command ? standalone.get(key) : undefined);

  function add(flag: string, option: Option | undefined, inline?: string) {
    if (!option) {
      const match = flag.startsWith("--") && flag.length >= 5
        ? [...globalFlags.keys(), ...(localFlags.get(command)?.keys() ?? [])].find(key => key.startsWith(flag))
        : undefined;
      flags.push({ flag, name: "", help: "", problem: match ? "Unknown flag. Did you mean " + match + "?" :
        "Unknown flag for " + (command ? "rclone " + command : "rclone") + ". Check the spelling and installed version." });
      return;
    }
    const { name, type } = option;
    let value = inline;
    let problem: string | undefined;
    if (type && type !== "count" && value === undefined) {
      if (i < words.length && !isFlag(words[i])) value = words[i++];
      else problem = "Missing value. Supply the " + (type === "int" ? "number" : "value") + " after the flag.";
    }
    let help = has(descriptions, name) ? descriptions[name] : option.help;
    if (type === "count") {
      verbosity = value === undefined ? verbosity + 1 : Number(value);
      help = verbosity >= 2 ? "Show detailed debug logs, including individual file operations."
        : verbosity === 1 ? "Show informational logs. Repeat -v for debug output." : "Set the logging verbosity.";
    }
    if (value !== undefined) {
      if (/^[1-9]\d*$/.test(value) && (name === "transfers" || name === "checkers")) {
        const verb = name === "transfers" ? "Transfer" : "Check";
        help = verb + " up to " + value + (value === "1" ? " file" : " files") + " at a time. The default is " + (name === "transfers" ? 4 : 8) + ".";
      }
      if (name === "filter" && /^[+-] /.test(value)) {
        help = (value[0] === "+" ? "Include" : "Exclude") + " matching paths unless an earlier rule already matched.";
      }
      if (!type && !/^(?:true|false|t|f|1|0)$/i.test(value)) problem = "Use true or false for this switch.";
      if (["int", "count", "uint32"].includes(type) && !/^-?\d+$/.test(value)) problem = "This flag expects an integer.";
      if (!type && disabled(value)) help = "Disabled here. When enabled, " + help[0].toLowerCase() + help.slice(1);
      if (sensitive.test(name) || /:\/\/[^/]*@|(?:token|secret|password|signature|sig)=/i.test(value)) value = "••••••";
      else if (!value) value = '""';
    }
    flags.push({ flag, name, value, inline: inline !== undefined, help, problem });
  }

  while (i < words.length) {
    const word = words[i++];
    if (word === "--") break;
    if (word.startsWith("--")) {
      const end = word.indexOf("=");
      const flag = end < 0 ? word : word.slice(0, end);
      add(flag, lookup(flag), end < 0 ? undefined : word.slice(end + 1));
    } else if (isFlag(word)) {
      for (let j = 1; j < word.length; j++) {
        let flag = "-" + word[j];
        const option = lookup(flag);
        if (option?.type === "count") {
          while (word[j + 1] === word[j]) {
            flag += word[++j];
            verbosity++;
          }
        }
        const tail = word.slice(j + 1);
        if (tail.startsWith("=") || (tail && option?.type && option.type !== "count")) {
          add(flag, option, tail.replace(/^=/, ""));
          break;
        }
        add(flag, option);
        if (!option) break;
      }
    } else if (!argumentsStarted) {
      const candidate = command ? command + " " + word : word;
      if (localFlags.has(candidate)) command = candidate;
      else {
        argumentsStarted = true;
        unknown = !command;
      }
    }
  }

  if (unknown) notices.push("Command not recognized. Only flag meanings are shown.");
  const last = (name: string) => flags.findLast(f => f.name === name);
  const active = (name: string) => {
    const item = last(name);
    return item && !item.problem && !disabled(item.value);
  };
  if (has(cautions, command) && (!active("dry-run") || ["purge", "deletefile"].includes(command))) notices.push(cautions[command]);
  const families = ["include", "exclude", "filter"].filter(name => last(name) || last(name + "-from"));
  if (families.length > 1) notices.push("Use ordered --filter rules when combining includes and excludes. Different flag families are processed separately.");
  if (families.length && flags.some(f => f.name.startsWith("files-from"))) notices.push("--files-from cannot be combined with pattern filters.");
  if (last("verbose") && (last("quiet") || last("log-level"))) notices.push("Choose one logging option from --verbose, --quiet and --log-level.");
  return { command, description: commands[command]?.description, flags, notices };
}
