export type Job = {
  operation: "mount" | "copy" | "sync";
  system: boolean;
  user: string;
  name: string;
  binary: string;
  config: string;
  source: string;
  destination: string;
  cache: "off" | "minimal" | "writes" | "full";
  readOnly: boolean;
  dryRun: boolean;
  schedule: "manual" | "hourly" | "daily" | "weekly";
  time: string;
  filter: string;
  limit: string;
};

function clean(value: string) {
  if (/[\x00-\x1f\x7f]/.test(value)) throw new Error("Use one line per field without control characters.");
  return value.trim();
}

// ExecStart is parsed by systemd, not by a shell. Escape both specifiers and
// environment variable expansion. Only the home placeholder we insert can expand.
function quote(value: string) {
  return '"' + value.replace(/["\\]/g, "\\$&").replace(/[%$]/g, c => c + c) + '"';
}

export function makeUnits(job: Job) {
  const name = clean(job.name).replace(/\.service$/, "");
  const binary = clean(job.binary);
  const user = clean(job.user);
  const mount = job.operation === "mount";
  if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,100}$/.test(name)) throw new Error("Use letters, numbers, underscores and hyphens for the service name.");
  if (!/^\/(?:[\w.-]+\/)*rclone$/.test(binary)) throw new Error("Enter the full path to the rclone binary, such as /usr/bin/rclone.");
  if (job.system && !/^[a-z_][a-z0-9_-]{0,30}$/.test(user)) throw new Error("Enter a Linux account name for the system service.");
  const home = job.system ? "/home/" + user : "%h";
  function local(value: string, label: string) {
    if (!value.startsWith("/") && !value.startsWith("~/")) throw new Error(label + " must start with / or ~/.");
    if (value.split("/").some(part => part === "." || part === "..")) throw new Error("Use a full path without . or .. segments.");
    return quote(value).replace(/^"~\//, '"' + home + "/");
  }
  function endpoint(path: string, label: string) {
    return /^[\w.+-][\w .+-]*:/.test(path) && !path.startsWith("-") ? quote(path) : local(path, label);
  }
  const source = clean(job.source), destination = clean(job.destination);
  if (!source || !destination) throw new Error("Enter both paths.");
  if (mount && !/^[\w.+][\w .+-]*:/.test(source)) throw new Error("Enter a configured remote such as drive:Photos.");
  const from = endpoint(source, "Source");
  const to = mount ? local(destination, "Mount point") : endpoint(destination, "Destination");
  if (mount && /^~?\/*$/.test(destination)) throw new Error("Choose a dedicated empty mount directory.");
  const normalized = (arg: string) => arg.slice(1, -1).replace(/^([\w .+-]+:)/, "$1/").replace(/\/+/g, "/").replace(/\/$/, "") + "/";
  if (!mount && (normalized(from).startsWith(normalized(to)) || normalized(to).startsWith(normalized(from)))) {
    throw new Error("Choose separate source and destination paths that do not overlap.");
  }

  const args = [job.operation, from, to, "--config", local(clean(job.config), "Config file")];
  const filter = clean(job.filter), limit = clean(job.limit).replace(/^--bwlimit(?:=|\s+)/, "");
  if (filter) args.push("--filter-from", local(filter, "Filter file"));
  if (limit) {
    const parts = limit.split(":");
    if (parts.length > 2 || parts.some(item => item !== "off" && !/^\d+(?:\.\d+)?[BkKmMgGtTpP]?$/.test(item))) {
      throw new Error("Use a bandwidth limit such as 10M, 12500000B or 5M:off.");
    }
    args.push("--bwlimit", limit);
  }
  if (mount) {
    args.push("--vfs-cache-mode", job.cache);
    if (job.readOnly) args.push("--read-only");
  } else if (job.dryRun) args.push("--dry-run");

  const serviceName = name + ".service", timerName = name + ".timer";
  const service = [
    "[Unit]", "Description=Rclone " + job.operation + " (" + name + ")",
    ...(job.system ? ["Wants=network-online.target", "After=network-online.target"] : []),
    "", "[Service]", "Type=" + (mount ? "notify" : "oneshot"),
    ...(job.system ? ["User=" + user] : []),
    ...(mount ? ["ExecStartPre=/usr/bin/mkdir -p " + to] : []),
    "ExecStart=" + binary + " " + args.join(" "),
    ...(mount ? [
      "Restart=on-failure", "RestartSec=10s", "", "[Install]",
      "WantedBy=" + (job.system ? "multi-user.target" : "default.target"),
    ] : []),
  ].join("\n");

  let timer = "";
  if (!mount && job.schedule !== "manual") {
    if (job.schedule !== "hourly" && !/^([01]\d|2[0-3]):[0-5]\d$/.test(job.time)) throw new Error("Choose a valid time of day.");
    const calendar = job.schedule === "hourly" ? "hourly"
      : (job.schedule === "weekly" ? "Mon " : "") + "*-*-* " + job.time + ":00";
    timer = [
      "[Unit]", "Description=Schedule " + name,
      "", "[Timer]", "OnCalendar=" + calendar, "Persistent=true", "Unit=" + serviceName,
      "", "[Install]", "WantedBy=timers.target",
    ].join("\n");
  }
  const dir = job.system ? "/etc/systemd/system/" : "~/.config/systemd/user/";
  const install = job.system ? "sudo install" : "install";
  const ctl = job.system ? "sudo systemctl" : "systemctl --user";
  const target = timer ? timerName : serviceName;
  const commands = [
    ...[serviceName, ...(timer ? [timerName] : [])].map(file => `${install} -Dm644 ${file} ${dir}${file}`),
    ctl + " daemon-reload",
    ctl + (mount || timer ? " enable --now " : " start ") + target,
    ctl + " status " + target,
  ].join("\n");
  return { service, serviceName, timer, timerName, commands };
}
