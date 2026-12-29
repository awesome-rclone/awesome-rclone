import { buildFilters, importRules, type Options, type Rule } from "./filters";

const find = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const input = (id: string) => find<HTMLInputElement>("#" + id);
const list = find("#rules");
const template = find<HTMLTemplateElement>("#rule-template");
const rest = find<HTMLSelectElement>("#rest");
const paths = find<HTMLTextAreaElement>("#paths");
const preview = find("#preview");
const count = find("#preview-count");
const output = find("#output");
const hint = find("#output-hint");
const error = find("#rule-error");
const outputContent = find("#output-content");
const importBox = find("#import");
const importText = find<HTMLTextAreaElement>("#import-text");
const importError = find("#import-error");
const fileActions = find("#file-actions");
const fileFlags = find("#file-flags");
const formats = document.querySelectorAll<HTMLButtonElement>("[data-format]");
const placeholders = { extension: "jpg, png", folder: "cache or /cache", file: "notes.txt", glob: "*.{jpg,png}" };
const limits = ["min-size", "max-size", "min-age", "max-age", "max-depth"];
let format = "flags";

const presets: Record<string, { rules: Rule[]; paths: string[]; ignoreCase?: boolean }> = {
  clutter: {
    rules: [
      { include: false, kind: "folder", value: ".git" },
      { include: false, kind: "extension", value: "tmp, log" },
    ],
    paths: ["report.pdf", ".git/config", "build/debug.log", "photos/sunset.jpg"],
  },
  photos: {
    rules: [{ include: true, kind: "extension", value: "jpg, jpeg, png, heic" }],
    ignoreCase: true,
    paths: ["2026/beach.JPG", "album/photo.heic", "album/video.mp4", "notes.txt"],
  },
  code: {
    rules: [
      { include: false, kind: "folder", value: "node_modules" },
      { include: false, kind: "folder", value: "dist" },
      { include: true, kind: "extension", value: "ts, js, css" },
    ],
    paths: ["src/index.ts", "dist/app.js", "node_modules/app/main.js", "README.md"],
  },
};
function readRules(): Rule[] {
  return Array.from(list.children, row => ({
    include: row.querySelector("select")!.value === "include",
    kind: row.querySelector<HTMLSelectElement>(".kind")!.value as Rule["kind"],
    value: row.querySelector("input")!.value,
  }));
}
function options(): Options {
  return {
    rest: rest.value as Options["rest"], ignoreCase: input("ignore-case").checked,
    depth: input("max-depth").value.trim(), minAge: input("min-age").value.trim(), maxAge: input("max-age").value.trim(),
    minSize: input("min-size").value.trim(), maxSize: input("max-size").value.trim(),
  };
}

function update() {
  const rules = readRules();
  rest.options[0].text = rules.some(rule => rule.include) ? "Auto · Exclude" : "Auto · Include";
  const samples = paths.value.split(/\r?\n/).filter(path => path.trim());
  let result: ReturnType<typeof buildFilters>;
  try {
    result = buildFilters(rules, options());
  } catch (e) {
    error.textContent = (e as Error).message;
    error.hidden = false;
    outputContent.hidden = true;
    preview.hidden = true;
    count.textContent = "";
    return;
  }
  error.hidden = true;
  outputContent.hidden = false;
  const { flags, ordered, file, excludeRest } = result;
  const toFile = format === "file";
  const toTest = format === "test";
  const text = toFile ? file : toTest ? ("rclone lsf remote:path -R --files-only " + flags).trim() : flags;
  output.textContent = text || (toFile ? "Add a path rule to create a filter file." : "No filters. All files pass.");
  find<HTMLButtonElement>("#copy-output").disabled = !text;
  fileActions.hidden = !toFile || !file;
  fileFlags.textContent = result.fileFlags;
  const fallback = excludeRest ? "Unmatched files are excluded." : "Unmatched files are included.";
  hint.textContent = toTest ? "Replace remote:path with your source. This command lists files without changing them."
    : toFile ? "Use the file with --filter-from. Keep case, size, age and depth options on the command line."
    : (ordered ? "Ordered rules use --filter. " : "") + fallback + " Quoting is for POSIX shells.";

  let included = 0, unknown = 0;
  preview.hidden = !samples.length;
  const shown = samples.slice(0, 100);
  preview.replaceChildren(...shown.map(line => {
    const { state, reason } = result.preview(line);
    if (state === "Included") included++;
    if (state === "Unknown") unknown++;
    const row = document.createElement("li");
    const path = document.createElement("code");
    path.textContent = line.split("|")[0].trim();
    const status = document.createElement("strong");
    status.textContent = state;
    status.className = state.toLowerCase();
    const why = document.createElement("span");
    why.textContent = reason;
    row.append(path, status, why);
    return row;
  }));
  count.textContent = samples.length ? `${included} of ${samples.length > 100 ? "first " : ""}${shown.length} included`
    + (unknown ? ` · ${unknown} unknown` : "") : "No sample paths";
}

function render(rules: Rule[], focus?: number, selector = "input") {
  list.replaceChildren(...rules.map(({ include, kind, value }, i) => {
    const row = template.content.firstElementChild!.cloneNode(true) as HTMLLIElement;
    const number = i + 1;
    row.querySelector(".row-index")!.textContent = String(number);
    const action = row.querySelector<HTMLSelectElement>(".action")!;
    const type = row.querySelector<HTMLSelectElement>(".kind")!;
    const field = row.querySelector("input")!;
    action.value = include ? "include" : "exclude";
    action.setAttribute("aria-label", "Rule " + number + " action");
    type.value = kind;
    type.setAttribute("aria-label", "Rule " + number + " type");
    field.value = value;
    field.setAttribute("aria-label", "Rule " + number + " value");
    field.placeholder = placeholders[kind];
    type.addEventListener("change", () => { field.placeholder = placeholders[type.value as Rule["kind"]]; });
    row.querySelectorAll("button").forEach(button => {
      const direction = button.dataset.action!;
      const next = i + (direction === "up" ? -1 : 1);
      const remove = direction === "remove";
      const label = remove ? "Remove rule " + number : `Move rule ${number} ${direction}`;
      button.title = label;
      button.setAttribute("aria-label", label);
      button.disabled = !remove && (next < 0 || next >= rules.length);
      button.addEventListener("click", () => {
        const updated = readRules();
        const [item] = updated.splice(i, 1);
        if (!remove) updated.splice(next, 0, item);
        const index = remove ? Math.min(i, updated.length - 1) : next;
        render(updated, index, `[data-action="${direction}"]`);
      });
    });
    return row;
  }));
  if (focus !== undefined) {
    const row = list.children[focus];
    const control = row?.querySelector<HTMLElement>(selector + ":not(:disabled)") ?? row?.querySelector("input") ?? find("#add-rule");
    control.focus();
  }
  update();
}

function showImport(show: boolean) {
  importBox.hidden = !show;
  find("#paste-rules").setAttribute("aria-expanded", String(show));
  importError.textContent = "";
  if (show) importText.focus();
}
find("#paste-rules").addEventListener("click", () => showImport(!!importBox.hidden));
find("#apply-import").addEventListener("click", () => {
  try {
    const rules = importRules(importText.value);
    // Filter files include unmatched paths unless they have an explicit final exclusion.
    buildFilters(rules, { rest: "include" });
    rest.value = "include";
    showImport(false);
    render(rules, 0);
  } catch (e) {
    importError.textContent = (e as Error).message;
  }
});
find("#add-rule").addEventListener("click", () => {
  const rules = readRules();
  rules.push({ include: false, kind: "glob", value: "" });
  render(rules, rules.length - 1);
});

function setFormat(value: string) {
  format = value;
  formats.forEach(button => button.setAttribute("aria-pressed", String(value === button.dataset.format)));
}
formats.forEach(button => button.addEventListener("click", () => {
  setFormat(button.dataset.format!);
  update();
}));

function load(name?: string) {
  const preset = name && presets[name];
  setFormat("flags");
  showImport(false);
  importText.value = "";
  rest.value = "auto";
  input("ignore-case").checked = !!(preset && preset.ignoreCase);
  for (const id of limits) input(id).value = "";
  paths.value = preset ? preset.paths.join("\n") : "";
  render(preset ? preset.rules : []);
}
document.querySelectorAll<HTMLButtonElement>("[data-preset]").forEach(button =>
  button.addEventListener("click", () => load(button.dataset.preset)));
find("#reset-rules").addEventListener("click", () => load());
find(".builder-panel").addEventListener("input", event => {
  if (event.target !== importText) update();
});
paths.addEventListener("input", update);

function setupCopy(id: string, target: HTMLElement) {
  const button = find(id);
  const label = button.querySelector("span")!;
  const original = label.textContent;
  let timer: ReturnType<typeof setTimeout>;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(target.textContent!);
      label.textContent = "Copied";
    } catch {
      window.getSelection()?.selectAllChildren(target);
      label.textContent = "Select & copy";
    }
    clearTimeout(timer);
    timer = setTimeout(() => label.textContent = original, 1800);
  });
}
setupCopy("#copy-output", output);
setupCopy("#copy-file-flags", fileFlags);
find("#download").addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "filters.txt";
  link.href = URL.createObjectURL(new Blob([output.textContent! + "\n"], { type: "text/plain;charset=utf-8" }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});
load("clutter");
