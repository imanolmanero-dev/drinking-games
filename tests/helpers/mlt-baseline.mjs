import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
const patches = JSON.parse(readFileSync(new URL("../fixtures/mlt-source.json", import.meta.url), "utf8"));
// Project the two exact Phase 7 files before applying older reviewed changes.
const phase7Hashes = new Map([
  ["app/(english)/en/games/page.tsx", "fea0363837566583754138cab99eaa501b5943a50a87ac27d16d4c98b80c81c7"],
  ["tests/fixtures/en-routes.json", "946351fd36df956f0c9bde300ae9bcbecb5e1243a7e2cd4dd2aa77aab1b33a9f"],
]);
export function withoutMostLikely(file, source) {
  let value = source.replace(/\r\n/g, "\n");
  if (phase7Hashes.has(file) && createHash("sha256").update(value).digest("hex") === phase7Hashes.get(file)) {
    value = execFileSync("git", ["show", `04a401aee7b2618dbe74b5577dbb0c67b0e6e470:${file}`], { encoding: "utf8" });
  }
  const patch = patches[file];
  if (!patch || value === patch.before) return value;
  assert.equal(value, patch.after, file + ": exact Most Likely To addition only");
  return patch.before;
}
