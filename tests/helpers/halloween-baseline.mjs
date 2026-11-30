import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { withoutNoCards } from "./no-cards-baseline.mjs";
import { beforeCriticalGameReferrals } from "./critical-games-source.mjs";

// The latest preflight includes automatic SEO data updates. Freeze that full
// source baseline and project exact reviewed additions, never exclude a page.
export const halloweenBaseline = "677b1b063dc8c4bcd7e45b9928ff7cff7c3e1f9e";
const fragments = JSON.parse(readFileSync(new URL("../fixtures/halloween-source-fragments.json", import.meta.url), "utf8"));
// Pin the reviewed report and extractor independently of the editorial baseline.
export const reportBaseline = "b722dd92f777cfbb8fcf9349090faf8e5724c1c3";
const reportFiles = new Set(["SEO_DATA.md", "seo-data.json"]);
const reportingFix = "194973d74211e8310a6f0e6a66599090c0fb32ef";
const reportingFiles = new Set(["scripts/fetch-seo-data.ts", "scripts/seo-reporting.mjs"]);
const setupFragments = JSON.parse(readFileSync(new URL("../fixtures/en-setup-source.json", import.meta.url), "utf8"));
const git = args => execFileSync("git", args, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
export function withoutHalloween(file, source) {
  let value = withoutNoCards(file, source);
  const setup = setupFragments[file];
  if (setup) {
    assert.equal(createHash("sha256").update(value).digest("hex"), setup, `${file}: only exact reviewed shared setup changes`);
    value = git(["show", `6daba04c3283437f36eb7e3eb5e948a5225e2011:${file}`]).replace(/\r\n/g, "\n");
  }
  const patch = fragments[file];
  if (patch) {
    assert.equal(value.split(patch.after).length - 1, 1, `${file}: unique reviewed Halloween fragment`);
    value = value.replace(patch.after, patch.before);
  }
  return value;
}
export function assertHalloweenCompatible(paths, exclusions = [], readCurrent = file => readFileSync(file, "utf8")) {
  const excluded = exclusions.map(path => path.replace(/^:\(exclude,literal\)/, ""));
  const files = git(["ls-tree", "-r", "--name-only", halloweenBaseline, "--", ...paths]).trim().split("\n").filter(Boolean);
  for (const file of files) {
    if (excluded.includes(file)) continue;
    const expectedRevision = reportFiles.has(file) ? reportBaseline
      : reportingFiles.has(file) ? reportingFix : halloweenBaseline;
    const current = beforeCriticalGameReferrals(file, readCurrent(file));
    assert.equal(withoutHalloween(file, current), git(["show", `${expectedRevision}:${file}`]).replace(/\r\n/g, "\n"), `${file}: pinned preflight report or exact reviewed Halloween addition only`);
  }
}
