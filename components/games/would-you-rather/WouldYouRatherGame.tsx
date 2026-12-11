"use client";

import { useEffect, useRef, useState } from "react";
import { Layers, Scale, Smile } from "lucide-react";
import { GameCover, GameSetup, PromptProgress } from "@/components/games/english/GameSetup";
import { dilemmas, type WouldYouRatherCategory } from "@/lib/data/would-you-rather";
import { startWouldYouRather, wouldYouRatherReducer, WOULD_YOU_RATHER_SESSION_LENGTH, type WouldYouRatherAction, type WouldYouRatherSession } from "@/lib/games/would-you-rather";

const categories = [
  { id: "mixed", label: "Mixed", count: dilemmas.funny.length + dilemmas.hard.length, Icon: Layers },
  { id: "funny", label: "Funny", count: dilemmas.funny.length, Icon: Smile },
  { id: "hard", label: "Hard Choices", count: dilemmas.hard.length, Icon: Scale },
] as const;

export default function WouldYouRatherGame() {
  const [category, setCategory] = useState<WouldYouRatherCategory>("mixed");
  const [session, setSession] = useState<WouldYouRatherSession | null>(null);
  const target = useRef<HTMLElement | null>(null);
  const started = useRef(false);
  const phase = session?.phase;
  const prompt = session?.deck[session.index];
  const last = session && session.index + 1 === session.deck.length;

  useEffect(() => {
    const element = target.current;
    if (!started.current || !element) return;
    element.focus({ preventScroll: true });
    const bounds = element.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
      element.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }, [phase, prompt?.id]);

  function start() {
    started.current = true;
    setSession(startWouldYouRather(category));
  }

  function dispatch(action: WouldYouRatherAction) {
    setSession(current => current ? wouldYouRatherReducer(current, action) : current);
  }

  return <section id="wyr-game" aria-labelledby="wyr-heading" className={`en-game en-wyr-game not-prose${session ? "" : " en-setup en-shared-setting-up"}`}>
    <h2 id="wyr-heading" tabIndex={phase === "playing" ? undefined : -1}
      ref={phase === "playing" ? undefined : element => { target.current = element; }}>
      {!session ? "Set up your game" : phase === "playing" ? "Would you rather…" : phase === "complete" ? "Session complete" : "Game ended"}
    </h2>
    {!session ? <GameSetup artwork={<GameCover game="would-you-rather" />}
      intro="Read two choices aloud and see where your friends land."
      facts={["2+ players", `${WOULD_YOU_RATHER_SESSION_LENGTH} per session`, "One shared phone"]}
      startId="wyr-start" onStart={start} note="Anyone can pass. Alcohol is optional."
      fallback="Enable JavaScript for a shuffled session, or try the example dilemmas below.">
      <fieldset className="en-tod-decks en-wyr-categories">
        <legend>Category</legend>
        <div className="en-tod-deck-grid">
          {categories.map(({ id, label, count, Icon }) => <label className="en-tod-deck" key={id}>
            <input id={`wyr-category-${id}`} name="wyr-category" type="radio" value={id}
              checked={category === id} onChange={() => setCategory(id)} />
            <Icon aria-hidden="true" />
            <strong>{label}</strong>
            <small>{count} dilemmas</small>
          </label>)}
        </div>
      </fieldset>
    </GameSetup> : phase === "playing" && prompt ? <div className="en-wyr-panel">
      <PromptProgress id="wyr-progress" current={session.index + 1} total={session.deck.length}>
        {categories.find(({ id }) => id === session.category)?.label} · Dilemma {session.index + 1} of {session.deck.length}
      </PromptProgress>
      <ul className="en-wyr-choices" role="list" tabIndex={-1} aria-labelledby="wyr-heading" aria-describedby="wyr-progress"
        ref={element => { target.current = element; }}>
        <li><strong>A</strong><span>{prompt.a}</span></li>
        <li><strong>B</strong><span>{prompt.b}</span></li>
      </ul>
      <p>Say or signal A or B together. Anyone can sit this one out.</p>
      <div className="en-wyr-actions">
        <button id="wyr-next" className="en-button en-button-primary" onClick={event => {
          if (event.detail <= 1) dispatch({ type: "next", expectedId: prompt.id });
        }}>{last ? "Finish session" : "Next dilemma"}</button>
        <button id="wyr-skip" className="en-button" onClick={event => {
          if (event.detail <= 1) dispatch({ type: "skip", expectedId: prompt.id });
        }}>{last ? "Skip and finish" : "Skip"}</button>
      </div>
      <div className="en-wyr-end"><button id="wyr-end" className="en-button en-button-danger" onClick={() => dispatch({ type: "end" })}>End game</button></div>
    </div> : <div className="en-wyr-panel">
      <p>{session.index + 1} of {session.deck.length} dilemmas shown.</p>
      <div className="en-wyr-actions">
        <button id="wyr-replay" className="en-button en-button-primary" onClick={start}>Play again</button>
        <button id="wyr-change" className="en-button" onClick={() => setSession(null)}>Change category</button>
      </div>
    </div>}
  </section>;
}
