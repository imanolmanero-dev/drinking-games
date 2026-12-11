import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import { auditStaticExport, validateStaticExportAudit } from "../../scripts/audit-static-export.mjs";

const require = createRequire(import.meta.url);
require("tsx/cjs");
const { TOTAL_PROMPTS, PROMPT_POOLS } = require("../../lib/data/truth-or-dare-prompts.ts");
const { parse } = require("next/dist/compiled/node-html-parser");
const read = (path) => readFileSync(path, "utf8");
const pathname = "/en/games/truth-or-dare";
const url = `https://bebergames.com${pathname}`;
const doc = parse(read("out/en/games/truth-or-dare.html"));
const home = parse(read("out/en.html"));
const hub = parse(read("out/en/games.html"));
const guide = parse(read("out/en/blog/drinking-games-for-2.html"));

test("related games copy remains count-neutral", () => {
  assert.match(doc.textContent, /See the playable options in the English games hub/);
  assert.doesNotMatch(doc.textContent, /both playable options/);
});

test("both catalogs use self-hosted covers and Truth or Dare keeps its wide setup artwork", () => {
  for (const [page, prefix] of [[hub, "catalog"], [home, "home"]]) {
    for (const slug of ["truth-or-dare", "kings-cup", "never-have-i-ever", "most-likely-to"]) {
      const tile = page.getElementById(`en-${prefix}-${slug}`);
      assert.equal(tile.tagName, "A");
      assert.equal(tile.querySelectorAll("a, button").length, 0);
      const image = tile.querySelector("img");
      assert.equal(image.getAttribute("alt"), "");
      assert.equal(image.getAttribute("src"), `/en/art/${slug}.svg`);
      assert.ok(existsSync(`out/en/art/${slug}.svg`));
    }
  }
  assert.ok(doc.querySelector("article.en-tod-page"));
  const setupArt = doc.querySelector(".en-tod-cover img");
  assert.equal(setupArt.getAttribute("alt"), "");
  assert.equal(setupArt.getAttribute("src"), "/en/art/truth-or-dare.svg");
  assert.equal(doc.querySelector(".en-header-decoration"), null);
  assert.equal(home.querySelector(".en-header-decoration"), null);
  assert.equal(hub.querySelector(".en-header-decoration"), null);
  assert.equal(guide.querySelector(".en-header-decoration"), null);
});

test("setup exports a labelled player stepper and three radio decks with source counts", () => {
  const stepper = doc.querySelector(".en-player-stepper");
  assert.equal(stepper.getAttribute("aria-describedby"), "tod-player-range");
  assert.equal(stepper.querySelector("output").textContent, "4");
  assert.equal(doc.getElementById("tod-player-range").textContent, "2–12 around one phone");
  assert.deepEqual(stepper.querySelectorAll("button").map(button => button.getAttribute("aria-label")), ["Remove one player", "Add one player"]);
  const category = doc.getElementById("tod-category");
  assert.equal(category.querySelector("legend").textContent, "Pick a deck");
  assert.equal(category.tagName, "FIELDSET");
  assert.equal(category.getAttribute("aria-describedby"), "tod-category-help");
  assert.equal(category.querySelector("input[checked]").getAttribute("value"), "classic");
  const classic = PROMPT_POOLS.classic.truths.length + PROMPT_POOLS.classic.dares.length;
  const party = PROMPT_POOLS.party.truths.length + PROMPT_POOLS.party.dares.length;
  assert.deepEqual([classic, party, TOTAL_PROMPTS], [60, 100, 160]);
  assert.deepEqual(category.querySelectorAll("label").map(label => [label.querySelector("input").getAttribute("value"), label.querySelector("small").textContent]),
    [["classic", `${classic} prompts`], ["party", `${party} prompts`], ["both", `${TOTAL_PROMPTS} prompts`]]);
});

test("Truth or Dare exports a self-canonical English game with useful static content", () => {
  assert.equal(doc.querySelector("html").getAttribute("lang"), "en-US");
  assert.equal(doc.querySelector("title").textContent, "Truth or Dare Online — Play With Friends | BeberGames");
  const description = doc.querySelector('meta[name="description"]').getAttribute("content");
  assert.match(description, /Truth or Dare online.*2–12.*Classic, Party, or Both/);
  assert.match(description, new RegExp(`${TOTAL_PROMPTS} prompts.*shared screen.*No signup`));
  for (const selector of ['meta[property="og:description"]', 'meta[name="twitter:description"]']) {
    assert.equal(doc.querySelector(selector).getAttribute("content"), description);
  }
  assert.deepEqual(doc.querySelectorAll("h1").map((node) => node.textContent), ["Truth or Dare Online"]);
  assert.deepEqual(doc.querySelectorAll('link[rel="canonical"]').map((node) => node.getAttribute("href")), [url]);
  assert.equal(doc.querySelectorAll('link[hreflang]').length, 0);
  assert.equal(doc.getElementById("language-switch").getAttribute("href"), "/");
  assert.equal(doc.getElementById("language-switch").textContent, "Spanish home");
  for (const id of ["how-to-play", "setup", "prompts", "play-responsibly", "more-games"]) assert.equal(doc.getElementById(id)?.tagName, "H2", id);
  assert.ok(doc.getElementById("tod-start"));
  assert.ok(doc.getElementById("tod-game-heading").range[0] < doc.getElementById("how-to-play").range[0]);
  assert.match(doc.textContent, /Passing never carries a penalty/);
  assert.match(doc.textContent, /Alcohol is optional/);
  assert.match(doc.textContent, /When all Truths have appeared/);
  assert.match(doc.querySelector(".en-tod-rules > p").textContent, new RegExp(`${TOTAL_PROMPTS} original prompts`));
  for (const [category, { truths, dares }] of Object.entries(PROMPT_POOLS)) {
    const editorial = doc.textContent;
    assert.match(editorial, new RegExp(`${category === "classic" ? "Classic" : "Party"}.*${truths.length} Truths.*${dares.length}.*Dares`));
  }
  assert.match(doc.textContent, /Both combines all 160 prompts: 80 Truths and 80 Dares/);
  assert.match(doc.textContent, /same player count and category/);
  assert.match(doc.textContent, /No signup or download/);
});

test("one WebApplication matches the route, copy and free EN offer", () => {
  const schemas = doc.querySelectorAll('script[type="application/ld+json"]').map((node) => JSON.parse(node.textContent));
  assert.deepEqual(schemas.map((schema) => schema["@type"]), ["WebApplication"]);
  const game = schemas[0];
  assert.equal(game.url, url);
  assert.equal(game.name, "Truth or Dare Online");
  assert.equal(game.inLanguage, "en-US");
  assert.equal(game.description, doc.querySelector('meta[name="description"]').getAttribute("content"));
  assert.deepEqual(game.offers, { "@type": "Offer", price: "0", priceCurrency: "USD" });
  assert.equal(game.aggregateRating, undefined);
});

test("the two games and the two-person guide have contextual, resolving links", () => {
  assert.equal(home.getElementById("en-home-truth-or-dare").getAttribute("href"), pathname);
  assert.equal(hub.getElementById("en-catalog-truth-or-dare").getAttribute("href"), pathname);
  assert.equal(hub.querySelectorAll(".en-catalog-card").length, 5);
  for (const card of hub.querySelectorAll(".en-catalog-card")) {
    assert.match(card.textContent, card.querySelector('#en-catalog-would-you-rather') ? /2\+ players/ : card.querySelector('a[href="/en/games/most-likely-to"]') ? /3–12 recommended players/ : /2–12 players/);
    assert.equal(card.querySelectorAll("a").length, 1);
  }
  assert.match(hub.getElementById("en-catalog-kings-cup").parentNode.textContent, /Digital deck/);
  assert.match(hub.getElementById("en-catalog-truth-or-dare").parentNode.textContent, /Questions & challenges/);
  assert.equal(guide.getElementById("two-truth-or-dare-game").getAttribute("href"), pathname);
  for (const [id, target] of [["tod-games", "/en/games"], ["tod-kings-cup", "/en/games/kings-cup"], ["tod-two-guide", "/en/blog/drinking-games-for-2"], ["tod-responsible", "/en/about#responsible-play"]]) {
    assert.equal(doc.getElementById(id).getAttribute("href"), target);
  }
  assert.equal(doc.getElementById("tod-player-count").tagName, "OUTPUT");
  assert.equal(doc.getElementById("tod-players-label").textContent, "Players");
  assert.equal(doc.getElementById("tod-start").getAttribute("type"), "button");
});

test("the published page appears once in the 85-URL union and no variants are exported", () => {
  const audit = auditStaticExport();
  assert.deepEqual(validateStaticExportAudit(audit), []);
  assert.equal(audit.pages.length, 88);
  assert.equal(audit.sitemap.urls.length, 88);
  assert.equal(audit.sitemap.urls.filter((entry) => entry === url).length, 1);
  assert.deepEqual(audit.pages.find((page) => page.pathname === pathname).languages, []);
  assert.deepEqual(audit.pages.find((page) => page.pathname === "/juegos/verdad-o-reto").languages, []);
  for (const absent of ["/en/games/truth-or-dare/rules", "/en/games/truth-or-dare/variants", "/en/blog/truth-or-dare"]) {
    assert.equal(existsSync(`out${absent}.html`), false);
  }
});

test("EN game has one client island without advertising, storage, sound or Spanish provider dependencies", () => {
  const pageSource = read("app/(english)/en/games/truth-or-dare/page.tsx");
  const clientSource = read("components/games/truth-or-dare/TruthOrDareGame.tsx") + read("lib/games/truth-or-dare.ts") + read("lib/data/truth-or-dare-prompts.ts");
  assert.doesNotMatch(pageSource, /["']use client["']|AppContext|VerdadRetoExperimentAd/);
  assert.equal((pageSource.match(/<TruthOrDareGame\s*\/>/g) ?? []).length, 1);
  assert.doesNotMatch(clientSource, /AppContext|useApp|AdSense|adsbygoogle|googlesyndication|CookieBanner|@vercel\/analytics|InstallPWA|localStorage|sessionStorage|document\.cookie|fetch\(|AudioContext|playSound|vibrateDevice|navigator\.vibrate/);
  assert.equal(doc.querySelectorAll('link[rel="manifest"], ins.adsbygoogle, [data-ad-slot], meta[name="google-adsense-account"]').length, 0);
  const scripts = doc.querySelectorAll("script[src]").map((node) => node.getAttribute("src"));
  const shipped = scripts.filter((src) => src.startsWith("/")).map((src) => read(`out${src}`)).join("\n");
  assert.match(shipped, /tod-start/);
  assert.doesNotMatch(shipped, /adsbygoogle|googlesyndication|beforeinstallprompt|bg_pwa_dismissed|cookie_consent|navigator\.vibrate|AudioContext/);
  for (const other of [home, hub, guide, parse(read("out/en/games/kings-cup.html"))]) {
    const otherSources = other.querySelectorAll("script[src]").map((node) => node.getAttribute("src"));
    assert.equal(otherSources.some((src) => src && src.startsWith("/") && read(`out${src}`).includes("tod-start")), false);
  }
});
