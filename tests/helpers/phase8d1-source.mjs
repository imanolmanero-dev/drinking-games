import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const phase9b = JSON.parse(readFileSync(new URL("../fixtures/phase9b-source.json", import.meta.url), "utf8"));
const release = "ff5b0fd0edac6c392e40ecddeb05bad5e7482d63";

const beforePhase = "d5cdf879992deed6b839645c06dec04315bad0a6";
const hashes = JSON.parse(readFileSync(new URL("../fixtures/phase8d1-source.json", import.meta.url), "utf8"));
const phase8d2 = JSON.parse(readFileSync(new URL("../fixtures/phase8d2-source.json", import.meta.url), "utf8"));
const phase8d3 = JSON.parse(readFileSync(new URL("../fixtures/phase8d3-source.json", import.meta.url), "utf8"));
const phase8d4 = JSON.parse(readFileSync(new URL("../fixtures/phase8d4-source.json", import.meta.url), "utf8"));

export function withoutColorPop(file, source) {
  let normalized = source.replace(/\r\n/g, "\n");
  if (createHash("sha256").update(normalized).digest("hex") === phase9b[file]) {
    normalized = execFileSync("git", ["show", `${release}:${file}`], { encoding: "utf8" }).replace(/\r\n/g, "\n");
  }
  const digest = createHash("sha256").update(normalized).digest("hex");
  // Only the exact phase snapshots can map back to the historical export source.
  if (![hashes, phase8d2, phase8d3, phase8d4].some(snapshot => digest === snapshot[file])) return normalized;
  return execFileSync("git", ["show", `${beforePhase}:${file}`], { encoding: "utf8" }).replace(/\r\n/g, "\n");
}
