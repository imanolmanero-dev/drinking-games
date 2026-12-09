import assert from "node:assert/strict";

const before = {
  title: "Online Drinking Games — The Games Hub",
  description: "Check the English game selection at BeberGames and plan a relaxed game night with friends. Alcohol is optional, and everyone can play at their own pace.",
  intro: "A place to find a game for your group, with room for non-alcoholic play and everyone&#x27;s comfort level.",
};
const after = {
  title: "Online Drinking Games — Play Free on One Phone",
  description: "Play Truth or Dare, King's Cup, Never Have I Ever or Most Likely To free in your browser. Pick a game, share one phone and skip any prompt.",
  intro: "Play free browser games together in the same room on one shared phone. No download needed. Alcohol is optional, and anyone can pass.",
};
const choices = [
  ["truth-or-dare", "Truth or Dare", "Questions or dares"],
  ["kings-cup", "King&#x27;s Cup", "Draw a card"],
  ["never-have-i-ever", "Never Have I Ever", "Respond together"],
  ["most-likely-to", "Most Likely To", "Point to a friend"],
];

export function beforeHubTitle(route) {
  if (route.pathname !== "/en/games") return route;
  assert.equal(route.title, `${after.title} | BeberGames`);
  return { ...route, title: `${before.title} | BeberGames` };
}

// Validate the new section and exact copy before projecting only the Phase 7 delta.
export function restoreEnGamesHub(document, { projectedColorPop = false } = {}) {
  const sections = document.querySelectorAll('[aria-labelledby="en-games-pick-heading"]');
  assert.equal(sections.length, projectedColorPop ? 0 : 1);
  if (!projectedColorPop) {
    const [section] = sections;
    const siblings = section.parentNode.childNodes.filter((node) => node.tagName);
    assert.equal(siblings[siblings.indexOf(section) + 1]?.outerHTML, "<h2>Games in English</h2>");
    const entries = choices.map(([id, label, hint]) =>
      `<li><a id="en-games-pick-${id}" href="/en/games/${id}" class="en-button choice"><span class="label"><strong>${label}</strong><span>${hint}</span></span><span class="arrow" aria-hidden="true">→</span></a></li>`).join("");
    const expected = '<section class="picker" aria-labelledby="en-games-pick-heading"><h2 id="en-games-pick-heading">Pick a game</h2>' +
      `<ul class="choices" role="list">${entries}</ul></section>`;
    assert.equal(section.outerHTML.replace(/\bGamesHub-module__[\w-]+__(picker|choices|choice|label|arrow)\b/g, "$1"), expected);
    section.remove();
  }
  const title = document.querySelector("title");
  assert.equal(title.textContent, `${after.title} | BeberGames`);
  title.set_content(`${before.title} | BeberGames`);
  for (const [selector, field] of [
    ['meta[name="description"]', "description"],
    ['meta[property="og:description"]', "description"],
    ['meta[name="twitter:description"]', "description"],
    ['meta[property="og:title"]', "title"],
    ['meta[name="twitter:title"]', "title"],
  ]) {
    const element = document.querySelector(selector);
    assert.equal(element.getAttribute("content"), after[field]);
    element.setAttribute("content", before[field]);
  }
  const intro = document.querySelector(".en-page-header .en-intro");
  assert.equal(intro.innerHTML, projectedColorPop ? before.intro : after.intro);
  intro.set_content(before.intro);
}
