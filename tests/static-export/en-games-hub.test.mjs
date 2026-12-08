import { restoreHistoricalSocialDescription } from "../helpers/alcohol-closeout.mjs";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import test from "node:test";
import { readEnglishRouteContract, readRouteContract } from "../../scripts/audit-static-export.mjs";
import { restoreEnGamesHub } from "../helpers/en-games-hub-export.mjs";
import { discoveryGuide, restoreMostLikelyDiscovery } from "../helpers/most-likely-discovery-export.mjs";

const { parse } = createRequire(import.meta.url)("next/dist/compiled/node-html-parser");
const hub = "/en/games";
const documentFor = (root, route) => parse(readFileSync(join(root, route === "/" ? "index.html" : `${route.slice(1)}.html`), "utf8"));

test("the exported hub has four quick choices before the illustrated catalog and resolving guide links", () => {
  const document = documentFor("out", hub);
  const headings = document.querySelectorAll("h1").map((heading) => heading.textContent);
  assert.deepEqual(headings, ["Online drinking games"]);
  const ids = document.querySelectorAll("[id]").map((element) => element.id);
  assert.equal(new Set(ids).size, ids.length);
  const quickLinks = document.querySelectorAll('a[id^="en-games-pick-"]');
  assert.equal(quickLinks.length, 4);
  for (const link of quickLinks) {
    const href = link.getAttribute("href");
    const game = href.split("/").at(-1);
    const cardLink = document.querySelector(`.en-catalog-card #en-catalog-${game}`);
    assert.equal(cardLink.getAttribute("href"), href);
    assert.ok(cardLink.closest(".en-catalog-card").querySelector(".en-catalog-art").childNodes.some((node) => node.tagName));
    assert.ok(existsSync(join("out", `${href.slice(1)}.html`)), href);
  }
  for (const id of ["choice-guide", "two-guide", "no-cards"]) {
    const href = document.getElementById(`en-games-${id}`).getAttribute("href");
    assert.ok(existsSync(join("out", `${href.slice(1)}.html`)), href);
  }
  restoreEnGamesHub(document);
});

test("the historical hub projection rejects changes outside its reviewed selector contract", () => {
  for (const [selector, attribute, value] of [
    ["#en-games-pick-kings-cup", "href", "/en/games/most-likely-to"],
    ["#en-games-pick-truth-or-dare", "tabindex", "-1"],
    ['meta[name="description"]', "content", "Other description"],
  ]) {
    const document = documentFor("out", hub);
    document.querySelector(selector).setAttribute(attribute, value);
    assert.throws(() => restoreEnGamesHub(document), { code: "ERR_ASSERTION" });
  }
});

function publicMarkup(document) {
  for (const node of document.querySelectorAll("script, link")) {
    const asset = node.getAttribute("src") ?? node.getAttribute("href") ?? "";
    if (asset.startsWith("/_next/static/") || (node.tagName === "SCRIPT" && /^\(self\.__next_f|^self\.__next_f/.test(node.innerHTML))) {
      node.remove();
    }
  }
  // The unchanged EN stylesheet gets a different generated namespace in each worktree.
  const body = document.querySelector("body");
  const classes = body.getAttribute("class") ?? "";
  if (/\bEnglishDesign-module__[\w-]+__root\b/.test(classes)) {
    body.setAttribute("class", classes.replace(/\bEnglishDesign-module__[\w-]+__root\b/, "EnglishDesign-module__root"));
  }
  for (const element of document.querySelectorAll('.en-copy [class*="GamesHub-module__"]')) {
    const value = element.getAttribute("class");
    element.setAttribute("class", value.replace(/\bGamesHub-module__[\w-]+__(picker|choices|choice|label|arrow)\b/g, "GamesHub-module__$1"));
  }
  return document.toString();
}

for (const [phase, baseline, restoreHub] of [
  ["7", process.env.PHASE7_BASELINE_EXPORT, true],
  ["7B", process.env.PHASE7B_BASELINE_EXPORT, false],
]) {
  test(`all 87 public exports preserve markup against the Phase ${phase} baseline`, { skip: !baseline }, () => {
    const spanish = readRouteContract();
    const english = readEnglishRouteContract();
    assert.equal(spanish.length, 71);
    assert.equal(english.length, 16);
    for (const { pathname } of [...spanish, ...english]) {
      const current = documentFor("out", pathname);
      restoreHistoricalSocialDescription(current);
      if (pathname === hub && restoreHub) restoreEnGamesHub(current);
      if (pathname === discoveryGuide) restoreMostLikelyDiscovery(current);
      assert.equal(publicMarkup(current), publicMarkup(documentFor(baseline, pathname)), pathname);
    }
  });
}
