import { restoreHistoricalSocialDescription } from "../helpers/alcohol-closeout.mjs";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import test from "node:test";
import { readEnglishRouteContract, readRouteContract } from "../../scripts/audit-static-export.mjs";
import { restoreEnGamesHub } from "../helpers/en-games-hub-export.mjs";
import { discoveryGuide, restoreMostLikelyDiscovery } from "../helpers/most-likely-discovery-export.mjs";
import { restorePreColorPopExport } from "../helpers/phase8d1-export.mjs";

const { parse } = createRequire(import.meta.url)("next/dist/compiled/node-html-parser");
const hub = "/en/games";
const documentFor = (root, route) => parse(readFileSync(join(root, route === "/" ? "index.html" : `${route.slice(1)}.html`), "utf8"));

test("the exported hub gives each published game one illustrated link and preserves guide links", () => {
  const document = documentFor("out", hub);
  const headings = document.querySelectorAll("h1").map((heading) => heading.textContent);
  assert.deepEqual(headings, ["Online drinking games"]);
  const ids = document.querySelectorAll("[id]").map((element) => element.id);
  assert.equal(new Set(ids).size, ids.length);
  const gameLinks = document.querySelectorAll('.en-pop-catalog a[href^="/en/games/"]');
  assert.deepEqual(gameLinks.map(link => link.id), ["en-catalog-truth-or-dare", "en-catalog-kings-cup", "en-catalog-never-have-i-ever", "en-catalog-most-likely-to", "en-catalog-would-you-rather"]);
  for (const link of gameLinks) {
    const href = link.getAttribute("href");
    assert.ok(link.querySelector("img"));
    assert.equal(document.querySelectorAll(`a[href="${href}"]`).length, 1);
    assert.ok(existsSync(join("out", `${href.slice(1)}.html`)), href);
  }
  for (const id of ["choice-guide", "two-guide", "no-cards"]) {
    const href = document.getElementById(`en-games-${id}`).getAttribute("href");
    assert.ok(existsSync(join("out", `${href.slice(1)}.html`)), href);
  }
  projectPhase9b(document, hub);
  restorePreColorPopExport(document, hub);
  restoreEnGamesHub(document, { projectedColorPop: true });
});

test("the historical hub projection rejects changes outside its reviewed selector contract", () => {
  for (const [selector, attribute, value] of [
    ["#en-catalog-kings-cup", "href", "/en/games/most-likely-to"],
    ["#en-catalog-truth-or-dare", "tabindex", "-1"],
    ['meta[name="description"]', "content", "Other description"],
  ]) {
    const document = documentFor("out", hub);
    document.querySelector(selector).setAttribute(attribute, value);
    assert.throws(() => {
      restorePreColorPopExport(document, hub);
      restoreEnGamesHub(document, { projectedColorPop: true });
    }, { code: "ERR_ASSERTION" });
  }
});

function projectPhase9b(document, pathname) {
  if (pathname === "/en" || pathname === "/en/games") {
    const catalog = document.querySelector(".en-pop-catalog");
    const tile = catalog.querySelector('a[href="/en/games/would-you-rather"]');
    assert.equal(tile.parentNode, catalog.querySelector("li:last-child"));
    tile.parentNode.remove();
    catalog.classList.remove("en-pop-catalog-odd");
  }
  if (pathname === "/en/blog/drinking-games-for-2") document.getElementById("two-wyr-online").parentNode.remove();
  if (pathname === "/en/blog/drinking-games-without-cards") document.getElementById("nc-wyr-online").parentNode.remove();
}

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

for (const [phase, baseline, hasPhase7Hub] of [
  ["7", process.env.PHASE7_BASELINE_EXPORT, false],
  ["7B", process.env.PHASE7B_BASELINE_EXPORT, true],
]) {
  test(`all 87 public exports preserve markup against the Phase ${phase} baseline`, { skip: !baseline }, () => {
    const spanish = readRouteContract();
    const english = readEnglishRouteContract().filter(({ pathname }) => pathname !== "/en/games/would-you-rather");
    assert.equal(spanish.length, 71);
    assert.equal(english.length, 16);
    for (const { pathname } of [...spanish, ...english]) {
      const current = documentFor("out", pathname);
      const historical = documentFor(baseline, pathname);
      projectPhase9b(current, pathname);
      restoreHistoricalSocialDescription(current);
      restorePreColorPopExport(current, pathname);
      if (pathname === hub) {
        restoreEnGamesHub(current, { projectedColorPop: true });
        if (hasPhase7Hub) restoreEnGamesHub(historical);
      }
      if (pathname === discoveryGuide) restoreMostLikelyDiscovery(current);
      assert.equal(publicMarkup(current), publicMarkup(historical), pathname);
    }
  });
}
