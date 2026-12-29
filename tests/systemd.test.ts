import test from "node:test";
import assert from "node:assert/strict";
import { makeUnits, type Job } from "../src/lib/tools/systemd.ts";

const job: Job = {
  operation: "mount", system: false, user: "alex", name: "rclone-drive",
  binary: "/usr/bin/rclone", config: "~/.config/rclone/rclone.conf", source: "drive:", destination: "~/Cloud",
  cache: "writes", readOnly: true, dryRun: true, schedule: "daily", time: "02:30", filter: "", limit: "",
};

test("foreground user mount handles spaces and systemd expansion", () => {
  const { service, commands, timer } = makeUnits({ ...job, source: 'work:100% "$cost"', destination: "~/Cloud Drive" });
  assert.match(service, /Type=notify/);
  assert.ok(service.includes('ExecStartPre=/usr/bin/mkdir -p "%h/Cloud Drive"'));
  assert.ok(service.includes(String.raw`mount "work:100%% \"$$cost\"" "%h/Cloud Drive"`));
  assert.match(service, /--vfs-cache-mode writes --read-only/);
  assert.doesNotMatch(service, /--daemon|--dry-run|User=/);
  assert.equal(timer, "");
  assert.match(commands, /systemctl --user enable --now rclone-drive.service/);
});

test("scheduled system sync includes a timer, filter path and calculator limit", () => {
  const { service, timer, commands } = makeUnits({
    ...job, operation: "sync", system: true, limit: "--bwlimit 12500000B:off", filter: "~/my filters.txt",
  });
  assert.match(service, /Type=oneshot\nUser=alex/);
  assert.ok(service.includes('--config "/home/alex/.config/rclone/rclone.conf" --filter-from "/home/alex/my filters.txt" --bwlimit 12500000B:off --dry-run'));
  assert.doesNotMatch(service, /--vfs-cache-mode|--read-only/);
  assert.match(timer, /OnCalendar=\*-\*-\* 02:30:00\nPersistent=true\nUnit=rclone-drive.service/);
  assert.match(commands, /sudo systemctl enable --now rclone-drive.timer/);
});

test("manual and recurring copy jobs produce matching installation commands", () => {
  const copy = { ...job, operation: "copy", dryRun: false } as const;
  const manual = makeUnits({ ...copy, schedule: "manual" });
  assert.equal(manual.timer, "");
  assert.match(manual.commands, /systemctl --user start rclone-drive.service/);
  assert.doesNotMatch(manual.service, /--dry-run/);
  assert.match(makeUnits({ ...copy, schedule: "weekly" }).timer, /OnCalendar=Mon \*-\*-\* 02:30:00/);
  assert.match(makeUnits({ ...copy, schedule: "hourly" }).timer, /OnCalendar=hourly/);
});

test("invalid unit names, directive injection and overlapping paths are rejected", () => {
  const invalid: Partial<Job>[] = [
    { name: "../bad" }, { name: "job; other" }, { source: "drive:\nUser=root" },
    { binary: "/usr/bin/rclone --flag" }, { config: "secret" }, { limit: "10M --other" },
    { operation: "sync", time: "25:00" }, { system: true, user: "bad name" },
    { operation: "sync", destination: "drive:sub" }, { operation: "sync", source: "/tmp", destination: "/tmp/nested" },
    { destination: "/" }, { destination: "~/." },
  ];
  for (const fields of invalid) assert.throws(() => makeUnits({ ...job, ...fields }), JSON.stringify(fields));
});
