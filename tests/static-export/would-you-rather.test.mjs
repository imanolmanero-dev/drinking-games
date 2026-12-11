import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
const { parse } = createRequire(import.meta.url)("next/dist/compiled/node-html-parser");
const path = "/en/games/would-you-rather";
const html = route => parse(readFileSync(`out${route}.html`, "utf8"));

test("Would You Rather exports the playable setup, editorial content and coherent metadata", () => {
  const document = html(path);
  const title = "Would You Rather Online";
  assert.deepEqual(document.querySelectorAll("h1").map(h => h.text), [title]);
  assert.equal(document.querySelector('link[rel="canonical"]').getAttribute("href"), `https://bebergames.com${path}`);
  const spanishPath = "/juegos/yo-prefiero";
  const spanish = html(spanishPath);
  assert.equal(spanish.querySelector('link[rel="canonical"]').getAttribute("href"), `https://bebergames.com${spanishPath}`);
  const expectedAlternates = { es: `https://bebergames.com${spanishPath}`, "en-US": `https://bebergames.com${path}` };
  for (const [page, locale, target] of [[document, "es", spanishPath], [spanish, "en-US", path]]) {
    const links = page.querySelectorAll('link[rel="alternate"][hreflang]');
    assert.equal(links.length, 2);
    assert.deepEqual(Object.fromEntries(links.map(link => [link.getAttribute("hreflang"), link.getAttribute("href")])), expectedAlternates);
    const switcher = page.getElementById("language-switch");
    assert.equal(switcher.getAttribute("href"), target);
    assert.equal(switcher.getAttribute("hreflang"), locale);
    assert.equal(switcher.getAttribute("lang"), locale);
  }
  assert.equal(html(`${spanishPath}/reglas`).querySelectorAll('[hreflang], #language-switch').length, 0);
  assert.equal(document.querySelector(".en-copy > section").id, "wyr-game");
  assert.deepEqual(document.querySelectorAll("#wyr-game input").map(input => input.getAttribute("value")), ["mixed", "funny", "hard"]);
  assert.ok(document.querySelector("#wyr-category-mixed").hasAttribute("checked"));
  assert.deepEqual(document.querySelectorAll(".en-wyr-categories label small").map(label => label.text), ["60 dilemmas", "30 dilemmas", "30 dilemmas"]);
  assert.match(document.querySelector(".en-setup-facts").text, /20 per session/);
  assert.equal(document.querySelector("#wyr-start").text, "Start game");
  for (const id of ["how-to-play", "with-two", "with-friends", "questions", "faq"]) assert.ok(document.getElementById(id));
  const schemas = document.querySelectorAll('script[type="application/ld+json"]').map(s => JSON.parse(s.text));
  const faq = schemas.find(s => s["@type"] === "FAQPage");
  assert.match(faq.mainEntity.find(q => q.name === "How many questions are in a game?").acceptedAnswer.text, /20 different dilemmas/);
  for (const { name, acceptedAnswer } of faq.mainEntity) {
    const question = document.querySelectorAll("h3").find(h => h.text === name);
    assert.equal(question.parentNode.querySelector('p').text, acceptedAnswer.text);
  }
  const sitemap = readFileSync("out/sitemap.xml", "utf8");
  assert.equal(sitemap.match(new RegExp(`<loc>https://bebergames.com${path}</loc>`, "g")).length, 1);
});

test("Would You Rather links from both catalogs and both guides and links back to the guides", () => {
  for (const [route, id] of [["/en", "en-home-would-you-rather"], ["/en/games", "en-catalog-would-you-rather"],
    ["/en/blog/drinking-games-for-2", "two-wyr-online"], ["/en/blog/drinking-games-without-cards", "nc-wyr-online"]]) {
    const document = html(route);
    assert.equal(document.getElementById(id).getAttribute("href"), path);
    if (route === "/en" || route === "/en/games") {
      const tiles = document.querySelectorAll(".en-catalog-card a");
      assert.equal(tiles.length, 5);
      assert.equal(tiles[0].getAttribute("href"), "/en/games/truth-or-dare");
      assert.equal(document.getElementById(id).querySelector("img").getAttribute("src"), "/en/art/would-you-rather.svg");
    }
  }
  assert.equal(html(path).getElementById("wyr-two-guide").getAttribute("href"), "/en/blog/drinking-games-for-2");
  assert.equal(html(path).getElementById("wyr-no-cards").getAttribute("href"), "/en/blog/drinking-games-without-cards");
});
