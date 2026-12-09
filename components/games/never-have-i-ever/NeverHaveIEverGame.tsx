"use client";

import { useEffect, useRef, useState } from "react";
import { GameCover, GameSetup, PromptProgress } from "@/components/games/english/GameSetup";
import type { NhieCategory } from "@/lib/data/never-have-i-ever-prompts";
import { startNhie, nhieReducer, type NhieState, type NhieAction } from "@/lib/games/never-have-i-ever";

const categories = [
  { value: "classic", name: "Classic", description: "Everyday experiences and harmless mishaps." },
  { value: "party", name: "Party", description: "Social occasions, music and playful group moments." },
] as const;
const statementLead = "Never have I ever ";

export default function NeverHaveIEverGame() {
  const [category, setCategory] = useState<NhieCategory>("classic");
  const [game, setGame] = useState<NhieState | null>(null);
  const target = useRef<HTMLHeadingElement>(null);
  const interacted = useRef(false);
  const phase = game?.phase;
  const prompt = game?.deck[game.index];
  useEffect(() => {
    if (interacted.current) target.current?.focus();
  }, [phase, prompt?.id]);
  function start() { interacted.current = true; setGame(startNhie(category)); }
  function dispatch(action: NhieAction) { setGame(current => current ? nhieReducer(current, action) : current); }
  const last = game && game.index === game.deck.length - 1;
  return <section id="nhie-game" aria-labelledby="nhie-heading" className={`en-game en-nhie-game not-prose${!game ? " en-setup en-shared-setting-up" : ""}`}>
    <h2 id="nhie-heading" ref={!game || phase === "finished" ? target : undefined} tabIndex={-1}>
      {!game ? "Set up your game" : phase === "finished" ? game.completed ? "Session complete" : "Game ended" : "Never Have I Ever"}
    </h2>
    {!game ? <GameSetup artwork={<GameCover game="never-have-i-ever" />}
      intro="Choose a category and share one screen. Anyone may read aloud; everyone can respond together, at their own pace."
      facts={["2–12 players", "20 statements per session", "One shared screen"]}
      startId="nhie-start" onStart={start}
      note="Pass without explaining why. Stories and alcohol are optional. End whenever you want."
      fallback="Enable JavaScript for on-screen statements, or use the manual rules below.">
      <fieldset id="nhie-category" className="en-nhie-categories" aria-describedby="nhie-category-help">
        <legend>Category</legend>
        <div className="en-nhie-options">
          {categories.map(({ value, name, description }) => (
            <label key={value} className="en-nhie-option">
              <span><strong>{name}</strong><input type="radio" name="nhie-category" value={value} checked={category === value} onChange={() => setCategory(value)} /></span>
              <small>{description}</small>
            </label>
          ))}
        </div>
        <p id="nhie-category-help">60 original statements in each category.</p>
      </fieldset>
    </GameSetup> : phase === "finished" ? <div className="en-nhie-panel">
      <p>{game.index + 1} {game.index === 0 ? "statement" : "statements"} shown. No answers were recorded.</p>
      <div className="en-nhie-actions"><button id="nhie-replay" className="en-button en-button-primary" onClick={start}>Play again</button>
        <button id="nhie-setup" className="en-button" onClick={() => setGame(null)}>Change setup</button>
        <a id="nhie-choose-game" href="/en/games" className="en-button">Choose another game</a></div>
      <p>Play again keeps your category and reshuffles. Statements may repeat across sessions.</p>
    </div> : prompt ? <div className="en-nhie-panel">
      <div className="en-nhie-statement-card">
        <div className="en-prompt-card-top">
          <PromptProgress id="nhie-progress" current={game.index + 1} total={game.deck.length}>
            {game.category === "classic" ? "Classic" : "Party"} · Statement {game.index + 1} of {game.deck.length}
          </PromptProgress>
          <svg className="en-prompt-emblem" aria-hidden="true" viewBox="0 0 64 48" width="64" height="48">
            <path d="M17 29 9 44m33-13 8 13" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            <circle cx="18" cy="21" r="13" fill="#6cdccb" stroke="currentColor" strokeWidth="2" />
            <circle cx="42" cy="19" r="15" fill="#d5ffb4" stroke="currentColor" strokeWidth="2" />
            <path d="m13 16 10 10m0-10L13 26m22-7 5 5 9-11" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h3 id="nhie-statement" ref={target} tabIndex={-1} aria-describedby="nhie-progress">
          {prompt.text.startsWith(statementLead)
            ? <><span className="en-nhie-lead">{statementLead}</span>{prompt.text.slice(statementLead.length)}</>
            : prompt.text}
        </h3>
      </div>
      <p>If it applies, you may raise a hand or say “I have.” Silence is valid. Stories are optional.</p>
      <div className="en-nhie-actions">
        <button id="nhie-next" className="en-button en-button-primary" onClick={event => { if (event.detail <= 1) dispatch({ type: "next", expectedId: prompt.id }); }}>{last ? "Finish session" : "Next statement"}</button>
        <button id="nhie-skip" className="en-button" onClick={event => { if (event.detail <= 1) dispatch({ type: "skip", expectedId: prompt.id }); }}>{last ? "Skip and finish" : "Skip statement"}</button>
      </div>
      <p className="en-nhie-note">Skip changes the statement for everyone. Passing personally needs no button or explanation.</p>
      <div className="en-nhie-session"><button id="nhie-end" className="en-button en-button-danger" onClick={() => dispatch({ type: "end" })}>End game</button></div>
      <p className="en-nhie-note">Drinks are optional. If you choose to acknowledge an experience with a drink, take one small optional sip. Water, soft drinks or no drinks all work. Never make up skipped sips.</p>
    </div> : null}
  </section>;
}
