"use client";

import { useEffect, useRef, useState } from "react";
import { PlayerStepper } from "@/components/games/english/GameSetup";
import { promptsForCategory, type PromptCategory } from "@/lib/data/truth-or-dare-prompts";
import {
  currentPlayerNumber,
  startTruthOrDare,
  truthOrDareReducer,
  type TruthOrDareAction,
  type TruthOrDareState,
} from "@/lib/games/truth-or-dare";

const decks = [
  { id: "classic", name: "Classic", help: "Easygoing questions and light challenges." },
  { id: "party", name: "Party", help: "Funny stories and playful group challenges." },
  { id: "both", name: "Both", help: "Classic and Party shuffled together." },
] as const;
const deckOptions = decks.map(deck => {
  const { truths, dares } = promptsForCategory(deck.id);
  return { ...deck, count: truths.length + dares.length };
});

function DeckIcon({ category }: { category: PromptCategory }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
      {category === "classic" && <><path d="M5 6h21v15H13l-6 5v-5H5Z" /><circle cx="12" cy="13" r="1" /><circle cx="19" cy="13" r="1" /></>}
      {category === "party" && <path d="m17 3 2 8 8-2-5 7 6 5-9-1-3 8-2-8-9 2 6-7-6-5 9 1Z" />}
      {category === "both" && <><rect x="4" y="6" width="15" height="19" rx="3" transform="rotate(-12 12 16)" /><rect x="14" y="6" width="14" height="19" rx="3" transform="rotate(10 20 16)" /></>}
    </svg>
  );
}

export default function TruthOrDareGame() {
  const [playerCount, setPlayerCount] = useState(4);
  const [category, setCategory] = useState<PromptCategory>("classic");
  const [game, setGame] = useState<TruthOrDareState | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const prompt = useRef<HTMLParagraphElement>(null);
  const hasStarted = useRef(false);

  const phase = game?.phase;
  const turn = game?.turn;
  useEffect(() => {
    if (!hasStarted.current) return;
    const target = phase === "revealed" ? prompt.current : heading.current;
    if (!target) return;
    target.focus({ preventScroll: true });
    const { top, bottom } = target.getBoundingClientRect();
    if (top < 12 || bottom > window.innerHeight - 12) {
      target.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }, [phase, turn]);

  function start() {
    hasStarted.current = true;
    setGame(startTruthOrDare(playerCount, category));
  }

  function dispatch(action: TruthOrDareAction) {
    setGame((current) => current ? truthOrDareReducer(current, action) : current);
  }

  const player = game ? currentPlayerNumber(game) : null;
  const truthLeft = game ? game.truths.length - game.truthIndex : 0;
  const dareLeft = game ? game.dares.length - game.dareIndex : 0;
  const total = game ? game.truths.length + game.dares.length : 0;
  const activeDeck = deckOptions.find(deck => deck.id === category)!;
  const used = game ? game.truthIndex + game.dareIndex : 0;
  const lastPrompt = game ? truthLeft === 0 && dareLeft === 0 : false;

  return (
    <section id="truth-or-dare-game" aria-labelledby="tod-game-heading" className={`en-tod-game${!game ? " en-tod-setting-up" : ""}`}>
      {!game && <div className="en-tod-cover">
        {/* eslint-disable-next-line @next/next/no-img-element -- Small static SVG exported as-is. */}
        <img src="/en/art/truth-or-dare.svg" width={260} height={172} alt="" />
      </div>}
      <div className="en-tod-panel">
        <h2 id="tod-game-heading" ref={heading} tabIndex={-1}>
          {!game ? "Set up your game" : phase === "finished" ? "Game finished" : `Player ${player}'s turn`}
        </h2>

        {!game ? (
          <div className="en-tod-setup">
            <p>Share one phone and sit in player order.</p>
            <PlayerStepper prefix="tod" value={playerCount} help="2–12 around one phone"
              onStep={delta => setPlayerCount(count => Math.min(12, Math.max(2, count + delta)))} />
            <fieldset id="tod-category" aria-describedby="tod-category-help" className="en-tod-decks">
              <legend>Pick a deck</legend>
              <div className="en-tod-deck-grid">
                {deckOptions.map(deck => (
                  <label key={deck.id} className="en-tod-deck">
                    <input id={`tod-deck-${deck.id}`} type="radio" name="tod-deck" value={deck.id} checked={category === deck.id}
                      onChange={() => setCategory(deck.id)} />
                    <DeckIcon category={deck.id} />
                    <strong>{deck.name}</strong><small>{deck.count} prompts</small>
                  </label>
                ))}
              </div>
            </fieldset>
            <p id="tod-category-help" className="en-tod-note" aria-live="polite">{activeDeck.help}</p>
            <button id="tod-start" type="button" onClick={start} className="en-tod-control en-tod-primary en-tod-start">Start game
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 12h15m-6-6 6 6-6 6" /></svg>
            </button>
            <p className="en-tod-note">Anyone can pass or end the game. Alcohol is optional.</p>
            <noscript><p>Enable JavaScript to use the on-screen prompts. The rules below still explain how to play together.</p></noscript>
          </div>
        ) : phase === "finished" ? (
          <div className="en-tod-finished">
            <p role="status">{activeDeck.name} · {used === total ? `All ${total} prompts were used.` : `You ended the game after ${used} ${used === 1 ? "prompt" : "prompts"}.`} Thanks for playing!</p>
            <button id="tod-restart" type="button" onClick={start} className="en-tod-control en-tod-primary en-tod-start">Play again</button>
            <div className="en-tod-secondary">
              <button id="tod-change-players" type="button" onClick={() => setGame(null)} className="en-tod-control">Change setup</button>
              <a id="tod-choose-game" href="/en/games" className="en-tod-control">Choose another game</a>
            </div>
          </div>
        ) : (
          <>
            <div className="en-tod-progress">
              <p id="tod-progress-text">{activeDeck.name} · {used} of {total} prompts used</p>
              <progress aria-labelledby="tod-progress-text" value={used} max={total} />
            </div>
            {phase === "choosing" ? (
              <div className="en-tod-stage">
                <p>Choose your card.</p>
                <div className="en-tod-choices">
                  {(["truth", "dare"] as const).map(type => {
                    const remaining = type === "truth" ? truthLeft : dareLeft;
                    return <button id={`tod-${type}`} key={type} type="button" onClick={() => dispatch({ type: "choose", promptType: type })}
                      disabled={remaining === 0} className={`en-tod-choice en-tod-${type}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- Small static SVG exported as-is. */}
                      <img src={`/en/art/v61-${type}.svg`} alt="" width={200} height={128} />
                      <strong>{type === "truth" ? "Truth" : "Dare"}</strong><span>{remaining} left</span>
                    </button>;
                  })}
                </div>
                {(truthLeft === 0 || dareLeft === 0) && <p className="en-tod-note">All {truthLeft === 0 ? "Truth" : "Dare"} prompts have been shown.</p>}
              </div>
            ) : (
              <div className="en-tod-stage">
                <div className={`en-tod-face en-tod-${game.current?.type}`}>
                  <p id="tod-prompt-type" className="en-tod-type"><span aria-hidden="true">{game.current?.type === "truth" ? "?" : "!"}</span> {game.current?.type === "truth" ? "Truth" : "Dare"} for Player {player}</p>
                  <p id="tod-prompt" className="en-tod-prompt" ref={prompt} tabIndex={-1} aria-describedby="tod-prompt-type">{game.current?.text}</p>
                </div>
                <p className="en-tod-note">You can pass without explaining why.</p>
                <div className="en-tod-actions">
                  <button id="tod-next" type="button" onClick={() => dispatch({ type: "next" })} className="en-tod-control en-tod-primary">{lastPrompt ? "Finish game" : "Next player"}</button>
                  <button id="tod-skip" type="button" onClick={() => dispatch({ type: "skip" })} className="en-tod-control">{lastPrompt ? "Skip and finish" : "Skip · next player"}</button>
                </div>
              </div>
            )}
            <div className="en-tod-secondary">
              <button id="tod-finish" type="button" onClick={() => dispatch({ type: "finish" })} className="en-tod-control">End game</button>
              <button id="tod-back-setup" type="button" onClick={() => setGame(null)} className="en-tod-control">Change setup</button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
