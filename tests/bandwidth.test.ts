import test from "node:test";
import assert from "node:assert/strict";
import { bandwidth } from "../src/lib/tools/bandwidth.ts";

const input = { size: 100, unit: "GB", percent: 80, upload: { speed: 100, unit: "Mbps" } } as const;

test("network bit rates convert to exact byte limits without conflating MB and MiB", () => {
  const { up, flag } = bandwidth(input);
  assert.equal(up.bytes, 10000000);
  assert.equal(up.seconds, 10000);
  assert.equal(up.time, "2 h 46 min 40 s");
  assert.equal(up.speed, "9.54 MiB/s");
  assert.equal(flag, "--bwlimit 10000000B");
});

test("separate rates use upload first, with binary prefixes only for exact multiples", () => {
  const result = bandwidth({
    size: 1, unit: "GiB", percent: 100,
    upload: { speed: 512, unit: "KiB/s" }, download: { speed: 4, unit: "MiB/s" },
  });
  assert.equal(result.flag, "--bwlimit 512K:4M");
  assert.equal(result.up.seconds, 2048);
  assert.equal(result.down?.seconds, 256);
  assert.equal(bandwidth({ ...input, upload: { speed: 1, unit: "Gbps" } }).flag, "--bwlimit 100000000B");
});

test("invalid inputs do not produce a misleading time or an unlimited rate", () => {
  for (const speed of [0, -1, NaN, Infinity, 1e-10]) {
    assert.throws(() => bandwidth({ ...input, upload: { speed, unit: "Mbps" } }));
  }
  assert.throws(() => bandwidth({ ...input, size: 0 }));
  assert.throws(() => bandwidth({ ...input, percent: 101 }));
});
