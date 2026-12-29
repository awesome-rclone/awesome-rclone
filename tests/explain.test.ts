import test from "node:test";
import assert from "node:assert/strict";
import { displayFlag, explain } from "../src/lib/tools/explain.ts";

test("quoted values, continuations, repeated flags, short options and end marker", () => {
  const result = explain(`$ rclone --config=/data/conf copy "./a folder" drive:a \\
    --exclude '*.log' --exclude="temp files/**" -nPvv --transfers 8 -- --ignore-times`);
  assert.equal(result.command, "copy");
  assert.deepEqual(result.flags.map(f => f.name), ["config", "exclude", "exclude", "dry-run", "progress", "verbose", "transfers"]);
  assert.deepEqual(result.flags.slice(1, 3).map(displayFlag), ["--exclude '*.log'", "--exclude='temp files/**'"]);
  assert.equal(result.flags[5].flag, "-vv");
  assert.match(result.flags[5].help, /debug/);
  assert.match(result.flags[6].help, /8 files/);
  assert.equal(result.notices.length, 0);
});

test("global, backend and command-specific options use the right definitions", () => {
  const mount = explain(String.raw`"C:\Program Files\rclone.exe" mount drive: X: --vfs-cache-mode full --drive-chunk-size=64M -oallow_other`);
  assert.equal(mount.command, "mount");
  assert.deepEqual(mount.flags.map(f => f.value), ["full", "64M", "allow_other"]);
  assert.equal(explain("rclone lsjson a: --hash").flags[0].value, undefined);
  assert.equal(explain("rclone lsf remote: --hash md5").flags[0].value, "md5");
  assert.equal(explain("--filter '- cache/**'").flags[0].value, "- cache/**");
  assert.equal(explain("rclone ls a --max-depth -1").flags[0].value, "-1");
  assert.equal(explain("rclone help flags --group Filter --name").flags[0].value, "Filter");
});

test("subcommands and credentials stay separate from the flag explanations", () => {
  const result = explain(`sudo rclone serve http s3: --pass "example secret" --addr=:8080 --s3-secret-access-key=sensitive --header "Authorization: Bearer abc"`);
  assert.equal(result.command, "serve http");
  assert.equal(result.flags[1].value, ":8080");
  assert.doesNotMatch(JSON.stringify(result), /example secret|sensitive|Bearer abc/);
  assert.ok(result.flags.every(f => !f.problem));
});

test("missing and unknown flags do not swallow later switches", () => {
  const { flags, notices } = explain("rclone sync remote: ./dest --transfers --mystery --dry-run=false --filter 'oops");
  assert.match(flags[0].problem!, /Missing/);
  assert.match(flags[1].problem!, /Unknown/);
  assert.match(flags[2].help, /Disabled/);
  assert.match(notices.join(" "), /unmatched quote/);
  assert.match(notices.join(" "), /delete files/);
  assert.equal(explain("rclone sync a b -n").notices.length, 0);
  assert.match(explain("rclone purge remote: --include '*.log'").notices.join(" "), /ignores filters/);
  assert.match(explain("rclone ls r: --exclude '*.log' --include 'a*'").notices.join(" "), /--filter/);
});

test("shell operators stop parsing outside quotes and substitutions stay literal", () => {
  const result = explain(`rclone copy x y --log-file '$(echo hi) | a' -P && rclone sync x y -n`);
  assert.equal(result.flags[0].value, "$(echo hi) | a");
  assert.equal(result.flags.length, 2);
  assert.match(result.notices.join(" "), /first command/);
});
