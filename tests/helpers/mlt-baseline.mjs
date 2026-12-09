import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { withoutColorPop } from "./phase8d1-source.mjs";
const patches = JSON.parse(readFileSync(new URL("../fixtures/mlt-source.json", import.meta.url), "utf8"));
// Project the two exact Phase 7 files before applying older reviewed changes.
const phase7Hashes = new Map([
  ["app/(english)/en/games/page.tsx", "fea0363837566583754138cab99eaa501b5943a50a87ac27d16d4c98b80c81c7"],
  ["tests/fixtures/en-routes.json", "946351fd36df956f0c9bde300ae9bcbecb5e1243a7e2cd4dd2aa77aab1b33a9f"],
]);
export function withoutMostLikely(file, source) {
  let value = withoutColorPop(file, source);
  if (file === "app/(english)/en/blog/how-to-choose-a-drinking-game/page.tsx" &&
    createHash("sha256").update(value).digest("hex") === "b4513b947c207e365ac58b43ee7b8a90576b1c386970cf2fd0f2c2973ffe4a7e") {
    value = execFileSync("git", ["show", `e99e737c4346d988a13d9269e0cd4baede512e53:${file}`], { encoding: "utf8" });
  }
  if (phase7Hashes.has(file) && createHash("sha256").update(value).digest("hex") === phase7Hashes.get(file)) {
    value = execFileSync("git", ["show", `04a401aee7b2618dbe74b5577dbb0c67b0e6e470:${file}`], { encoding: "utf8" });
  }
  const patch = patches[file];
  if (!patch || value === patch.before) return value;
  assert.equal(value, patch.after, file + ": exact Most Likely To addition only");
  return patch.before;
}
