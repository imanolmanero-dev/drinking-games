import assert from "node:assert/strict";

export const discoveryGuide = "/en/blog/how-to-choose-a-drinking-game";
const game = "/en/games/most-likely-to";
const addition = ' For a group vote without sharing personal experiences, try <a id="choice-most-likely-to" href="/en/games/most-likely-to">Most Likely To</a>. On the count of three, everyone who wants to join points to the person they think best fits the prompt.';

export function restoreMostLikelyDiscovery(document) {
  const links = document.querySelectorAll(`a[href="${game}"]`);
  assert.equal(links.length, 1);
  const paragraph = links[0].parentNode;
  assert.equal(paragraph.tagName, "P");
  assert.equal(paragraph.parentNode.querySelector("#turns + p"), paragraph);
  assert.ok(paragraph.innerHTML.endsWith("Leave room for voluntary stories without asking each person to justify a response." + addition));
  paragraph.set_content(paragraph.innerHTML.slice(0, -addition.length));
}
