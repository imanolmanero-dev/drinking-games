import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
require("tsx/cjs");
const { createElement } = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { parse } = require("next/dist/compiled/node-html-parser");
const EnglishPage = require("../components/layout/english/EnglishPage.tsx").default;
const TruthOrDareGame = require("../components/games/truth-or-dare/TruthOrDareGame.tsx").default;
const { publishedRoutes } = require("../lib/i18n/routes.ts");

test("game-detail width is opt-in and preserves every existing page default and its content", () => {
  for (const route of publishedRoutes("en-US")) {
    const props = { routeId: route.id, title: "Page title", intro: "Page introduction", children: createElement("p", null, "Editorial content") };
    const original = parse(renderToStaticMarkup(createElement(EnglishPage, props)));
    const optedIn = parse(renderToStaticMarkup(createElement(EnglishPage, { ...props, variant: "game-detail" })));
    assert.equal(original.querySelector("article").classList.contains("en-page-wide"), ["home", "games-hub", "kings-cup"].includes(route.id), route.id);
    assert.ok(optedIn.querySelector("article").classList.contains("en-page-wide"), route.id);
    optedIn.querySelector("article").setAttribute("class", original.querySelector("article").getAttribute("class"));
    assert.equal(optedIn.toString(), original.toString(), `${route.id}: variant only changes width`);
  }
});

test("Truth or Dare setup uses the approved decorative cover and labelled native controls", () => {
  const doc = parse(renderToStaticMarkup(createElement(TruthOrDareGame)));
  const artwork = doc.querySelector(".en-tod-cover img");
  assert.equal(artwork.getAttribute("src"), "/en/art/truth-or-dare.svg");
  assert.equal(artwork.getAttribute("alt"), "");
  assert.equal(doc.querySelectorAll("h2").length, 1);
  const setup = doc.querySelector(".en-tod-setup");
  assert.equal(setup.querySelector("#tod-player-count").tagName, "OUTPUT");
  assert.equal(setup.querySelectorAll(".en-player-stepper button").length, 2);
  assert.equal(setup.querySelectorAll('input[type="radio"]').length, 3);
  assert.ok(setup.querySelector("#tod-start.en-tod-primary.en-tod-start"));
  assert.match(setup.textContent, /Anyone can pass or end the game. Alcohol is optional/);
});
