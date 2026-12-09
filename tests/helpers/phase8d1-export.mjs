import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const fixture = JSON.parse(readFileSync(new URL("../fixtures/phase8d1-export.json", import.meta.url), "utf8"));
const phase8d2 = JSON.parse(readFileSync(new URL("../fixtures/phase8d2-export.json", import.meta.url), "utf8"));
const phase8d3 = JSON.parse(readFileSync(new URL("../fixtures/phase8d3-export.json", import.meta.url), "utf8"));
const phase8d4 = JSON.parse(readFileSync(new URL("../fixtures/phase8d4-export.json", import.meta.url), "utf8"));

export function restorePreColorPopExport(document, pathname) {
  if (!/^\/en(?:\/|$)/.test(pathname)) return;
  const project = (selector, { before, afterSha256 }) => {
    const node = document.querySelector(selector);
    const actual = createHash("sha256").update(node.outerHTML).digest("hex");
    assert.equal(actual, afterSha256, `${pathname}: exact phase markup for ${selector}`);
    node.replaceWith(before);
  };
  const { language, article } = phase8d2[pathname];
  const switchLink = document.querySelector(".en-pop-more #language-switch");
  assert.equal(switchLink.outerHTML, language.after, `${pathname}: exact language link in More`);
  switchLink.remove();
  if (phase8d4[pathname]) project("main > article", phase8d4[pathname]);
  if (phase8d3[pathname]) project("main > article", phase8d3[pathname]);
  if (article) project("main > article", article);
  else document.querySelector("main > article").insertAdjacentHTML("afterbegin", language.before);
  project("body > header", fixture.header);
  project("body > footer", fixture.footer);
  if (fixture.pages[pathname]) project("main > article", fixture.pages[pathname]);
}
