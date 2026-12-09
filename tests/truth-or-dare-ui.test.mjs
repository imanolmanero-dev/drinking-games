import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import ts from "typescript";

const require = createRequire(import.meta.url);
require("tsx/cjs");

// Exercise the real component's event bindings and rendered states without a DOM.
// Browser QA separately verifies native controls, focus effects and layout.
function gameUI() {
  const state = [];
  let cursor = 0;
  const react = {
    ...require("react"),
    useEffect: () => {},
    useRef: () => ({ current: null }),
    useState(initial) {
      const index = cursor++;
      if (!(index in state)) state[index] = initial;
      return [state[index], (update) => { state[index] = typeof update === "function" ? update(state[index]) : update; }];
    },
  };
  const file = "components/games/truth-or-dare/TruthOrDareGame.tsx";
  const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX }, fileName: file,
  });
  const loaded = { exports: {} };
  const load = (name) => name === "react" ? react : require(name.startsWith("@/") ? `../${name.slice(2)}` : name);
  new Function("require", "module", "exports", outputText)(load, loaded, loaded.exports);
  function nodes(node) {
    if (!node || typeof node !== "object") return [];
    if (typeof node.type === "function") return nodes(node.type(node.props));
    return [node, ...[node.props?.children].flat(Infinity).flatMap(nodes)];
  }
  function render() { cursor = 0; return loaded.exports.default(); }
  function find(id) {
    const node = nodes(render()).find((item) => item.props?.id === id);
    assert.ok(node, id);
    return node;
  }
  function text(node) {
    if (node == null || typeof node === "boolean") return "";
    if (typeof node !== "object") return String(node);
    if (typeof node.type === "function") return text(node.type(node.props));
    return [node.props?.children].flat(Infinity).map(text).join("");
  }
  return {
    find,
    text: () => text(render()),
    click(id) { const node = find(id); assert.notEqual(node.props.disabled, true, id); node.props.onClick(); },
    playerCount: () => find("tod-player-count").props.children,
    category(value) { find(`tod-deck-${value}`).props.onChange(); },
  };
}

test("stepper defaults to four and stops at both player limits", () => {
  const ui = gameUI();
  assert.equal(ui.playerCount(), 4);
  for (let count = 4; count > 2; count--) ui.click("tod-minus");
  assert.equal(ui.playerCount(), 2);
  assert.equal(ui.find("tod-minus").props.disabled, true);
  ui.find("tod-minus").props.onClick();
  assert.equal(ui.playerCount(), 2);
  for (let count = 2; count < 12; count++) ui.click("tod-plus");
  assert.equal(ui.playerCount(), 12);
  assert.equal(ui.find("tod-plus").props.disabled, true);
  ui.find("tod-plus").props.onClick();
  assert.equal(ui.playerCount(), 12);
});

test("category setup is labelled, defaults to Classic and updates the active session", () => {
  const ui = gameUI();
  assert.equal(ui.find("tod-category").type, "fieldset");
  assert.equal(ui.find("tod-deck-classic").props.checked, true);
  assert.equal(ui.find("tod-category").props["aria-describedby"], "tod-category-help");
  for (let count = 4; count < 12; count++) ui.click("tod-plus");
  for (const [category, size] of [["classic", 30], ["party", 50], ["both", 80]]) {
    ui.category(category);
    assert.ok(ui.text().includes(`${size * 2} prompts`));
    ui.click("tod-start");
    assert.ok(ui.text().includes(`0 of ${size * 2} prompts used`));
    assert.match(ui.text(), new RegExp(`Truth${size} leftDare${size} left`));
    ui.click("tod-truth");
    ui.click("tod-skip");
    assert.match(ui.text(), /Player 2's turn/);
    ui.click("tod-dare");
    ui.click("tod-next");
    assert.match(ui.text(), /Player 3's turn/);
    ui.click("tod-finish");
    ui.click("tod-restart");
    assert.ok(ui.text().includes(`0 of ${size * 2} prompts used`));
    assert.match(ui.text(), /Player 1's turn/);
    ui.click("tod-back-setup");
    assert.equal(ui.find(`tod-deck-${category}`).props.checked, true);
    assert.equal(ui.playerCount(), 12);
    // The finished-state setup binding preserves the selection too.
    ui.click("tod-start");
    ui.click("tod-finish");
    ui.click("tod-change-players");
    assert.equal(ui.find(`tod-deck-${category}`).props.checked, true);
  }
});

for (const [category, count] of [["party", 50], ["both", 80]]) {
  test(`${category} controls use selected pool limits and show correct final/restart counts`, () => {
    const ui = gameUI();
    ui.category(category);
    ui.click("tod-start");
    for (let i = 0; i < count; i++) { ui.click("tod-truth"); ui.click("tod-next"); }
    assert.equal(ui.find("tod-truth").props.disabled, true);
    assert.equal(ui.find("tod-dare").props.disabled, false);
    for (let i = 0; i < count - 1; i++) { ui.click("tod-dare"); ui.click("tod-skip"); }
    ui.click("tod-dare");
    assert.ok(ui.text().includes("Finish gameSkip and finish"));
    ui.click("tod-next");
    assert.ok(ui.text().includes(`All ${count * 2} prompts were used.`));
    ui.click("tod-restart");
    assert.ok(ui.text().includes(`0 of ${count * 2} prompts used`));
  });
}

test("choices keep labels, symbols and a disabled exhausted type in its place", () => {
  const ui = gameUI();
  ui.click("tod-start");
  assert.match(ui.text(), /Truth30 leftDare30 left/);
  for (let i = 0; i < 30; i++) { ui.click("tod-truth"); ui.click("tod-next"); }
  assert.equal(ui.find("tod-truth").props.disabled, true);
  assert.equal(ui.find("tod-dare").props.disabled, false);
  assert.match(ui.text(), /Truth0 leftDare30 left/);
  ui.click("tod-dare");
  assert.match(ui.text(), /! Dare for Player/);
});

test("finish uses prompt only for one, preserves plural and restart/setup behavior", () => {
  for (const count of [0, 1, 2]) {
    const ui = gameUI();
    for (let count = 4; count < 7; count++) ui.click("tod-plus");
    ui.click("tod-start");
    for (let i = 0; i < count; i++) { ui.click("tod-truth"); ui.click("tod-next"); }
    ui.click("tod-finish");
    assert.ok(ui.text().includes(`after ${count} ${count === 1 ? "prompt." : "prompts."}`));
    ui.click("tod-restart");
    assert.match(ui.text(), /Player 1's turn/);
    assert.match(ui.text(), /0 of 60 prompts used/);
    ui.click("tod-back-setup");
    assert.equal(ui.playerCount(), 7);
  }
});
