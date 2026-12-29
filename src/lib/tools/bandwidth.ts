export const sizes = {
  MB: 1e6, GB: 1e9, TB: 1e12, MiB: 2 ** 20, GiB: 2 ** 30, TiB: 2 ** 40,
};
export const rates = {
  Mbps: 1e6 / 8, Gbps: 1e9 / 8, Kbps: 1e3 / 8,
  "MB/s": 1e6, "MiB/s": 2 ** 20, "KiB/s": 1024,
};
type Rate = { speed: number; unit: keyof typeof rates };
type Transfer = { size: number; unit: keyof typeof sizes; percent: number; upload: Rate; download?: Rate };

function duration(seconds: number) {
  const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
  return values.map((value, i) => value ? value + " " + ["d", "h", "min", "s"][i] : "").filter(Boolean).join(" ");
}

function limit(bytes: number) {
  // A bare number is interpreted as KiB/s. Use explicit bytes to avoid rounding Mbps up.
  for (const [unit, factor] of Object.entries({ G: 2 ** 30, M: 2 ** 20, K: 1024 })) {
    if (bytes % factor === 0) return (bytes / factor) + unit;
  }
  return bytes + "B";
}

export function bandwidth({ size, unit, percent, upload, download }: Transfer) {
  const total = size * sizes[unit];
  if (!Number.isFinite(total) || total < 1 || total > Number.MAX_SAFE_INTEGER) throw new Error("Enter a positive transfer size of up to 9,000 TB.");
  if (!Number.isFinite(percent) || percent < 1 || percent > 100) throw new Error("Choose between 1% and 100%.");
  function calculate({ speed, unit }: Rate) {
    const bytes = Math.floor(speed * rates[unit] * percent / 100);
    if (!Number.isSafeInteger(bytes) || bytes < 1) throw new Error("Enter a positive connection speed of at least one byte per second after limiting.");
    const seconds = Math.ceil(total / bytes);
    const rate = bytes >= 2 ** 20 ? bytes / 2 ** 20 : bytes >= 1024 ? bytes / 1024 : bytes;
    const label = bytes >= 2 ** 20 ? "MiB/s" : bytes >= 1024 ? "KiB/s" : "B/s";
    return { bytes, seconds, time: duration(seconds), speed: rate.toLocaleString("en-US", { maximumFractionDigits: 2 }) + " " + label };
  }
  const up = calculate(upload);
  const down = download && calculate(download);
  return { up, down, flag: "--bwlimit " + limit(up.bytes) + (down ? ":" + limit(down.bytes) : "") };
}
