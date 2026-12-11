import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
require("tsx/cjs");

const { dilemmas } = require("../lib/data/would-you-rather.ts");
const { startWouldYouRather, wouldYouRatherReducer: reduce } = require("../lib/games/would-you-rather.ts");
const all = [...dilemmas.funny, ...dilemmas.hard];

test("Would You Rather has 30 original pairs per deck and no duplicate options or reversed pairs", () => {
  const keys = new Set();
  for (const [category, deck] of Object.entries(dilemmas)) {
    assert.equal(deck.length, 30);
    for (const { id, a, b } of deck) {
      assert.match(id, new RegExp(`^${category}-\\d+$`));
      for (const value of [a, b]) {
        const key = value.toLowerCase().replace(/[^a-z0-9]/g, "");
        assert.ok(key && !keys.has(key), id);
        keys.add(key);
      }
    }
  }
  assert.equal(new Set(all.map(({ id }) => id)).size, 60);
});

for (const category of ["mixed", "funny", "hard"]) {
  test(`${category} draws twenty distinct dilemmas, supports next and skip, completes and replays`, () => {
    const initial = startWouldYouRather(category, () => .85);
    let session = initial;
    assert.equal(session.deck.length, 20);
    assert.equal(new Set(session.deck).size, 20);
    const pool = category === "mixed" ? all : dilemmas[category];
    assert.ok(session.deck.every(card => pool.includes(card)));
    if (category === "mixed") assert.equal(new Set(session.deck.map(card => card.id.split("-")[0])).size, 2);
    for (let index = 0; index < 20; index++) {
      assert.equal(session.index, index);
      const action = { type: index % 2 ? "skip" : "next", expectedId: session.deck[index].id };
      session = reduce(session, action);
      assert.equal(reduce(session, action), session);
    }
    assert.equal(initial.index, 0);
    assert.equal(session.phase, "complete");
    const replay = startWouldYouRather(category, () => .05);
    assert.equal(replay.phase, "playing");
    assert.equal(replay.index, 0);
    assert.notDeepEqual(replay.deck, session.deck);
    const ended = reduce(replay, { type: "end" });
    assert.equal(ended.phase, "ended");
    assert.equal(reduce(ended, { type: "next", expectedId: replay.deck[0].id }), ended);
  });
}
