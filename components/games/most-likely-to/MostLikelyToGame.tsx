"use client";

import { useEffect, useRef, useState } from "react";
import { GameCover, GameSetup, PromptProgress } from "@/components/games/english/GameSetup";
import { startMostLikely, mostLikelyReducer, type MostLikelyState, type MostLikelyAction } from "@/lib/games/most-likely-to";

export default function MostLikelyToGame() {
  const [game, setGame] = useState<MostLikelyState | null>(null);
  const session = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const phase = game?.phase;
  const index = game?.index;
  const sessionId = game?.session;
  useEffect(() => {
    if (!sessionId) return;
    const node = heading.current;
    node?.focus({ preventScroll: true });
    const rect = node?.getBoundingClientRect();
    if (rect && (rect.top < 16 || rect.bottom > window.innerHeight - 16)) node?.scrollIntoView({ block: "center", behavior: "instant" });
  }, [phase, index, sessionId]);
  function start() { session.current += 1; setGame(startMostLikely(session.current)); }
  function dispatch(type: MostLikelyAction["type"]) {
    if (!game) return;
    const action = { type, expectedSession: game.session, expectedIndex: game.index };
    setGame(current => current ? mostLikelyReducer(current, action) : current);
  }
  return <section id="mlt-game" aria-labelledby="mlt-heading" onKeyDown={event => { if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault(); }} className={`en-game en-mlt-game not-prose${!game ? " en-setup en-shared-setting-up" : ""}`}>
    {!game ? <>
      <h2 id="mlt-heading">Set up your game</h2>
      <GameSetup artwork={<GameCover game="most-likely-to" />} intro="Share one screen with friends. Read each prompt, count to three together, then everyone points or names someone at the same time."
        facts={["3–12 recommended players", "20 prompts per session", "One shared screen"]} startId="mlt-start" onStart={start}
        note="Nobody has to join a vote or explain a choice. Alcohol is optional."
        fallback="Enable JavaScript to play on screen, or use the manual rules below.">{null}</GameSetup>
    </> : game.phase === "completed" ? <>
      <h2 id="mlt-heading" ref={heading} tabIndex={-1}>{game.completed ? "Session complete" : "Game ended"}</h2>
      <div className="en-mlt-panel"><p>Thanks for playing together. Ready for another round?</p>
        <div className="en-mlt-actions"><button id="mlt-replay" className="en-button en-button-primary" onClick={start}>Play again</button>
          <a id="mlt-discover" className="en-button" href="/en/games">Choose another game</a></div>
        <p className="en-mlt-note">Play again starts a fresh shuffle. Prompts may repeat across sessions.</p>
      </div>
    </> : <div className="en-mlt-panel">
      <div className="en-mlt-prompt-card">
        <div className="en-prompt-card-top">
          <PromptProgress id="mlt-progress" current={game.index + 1} total={game.deck.length}>
            Prompt {game.index + 1} / {game.deck.length}
          </PromptProgress>
          <svg className="en-prompt-emblem" aria-hidden="true" viewBox="0 0 64 48" width="64" height="48">
            <path d="m33 2 5 11 12-6-2 12 13 4-11 7 6 11-13-2-5 8-8-9-10 7-2-12H5l9-10L3 15l13-3V2l11 8Z" fill="#ffb1b8" stroke="#532744" strokeWidth="2" />
            <path d="m23 24 6 6 12-13" fill="none" stroke="#70294a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 id="mlt-heading" ref={heading} tabIndex={-1} aria-describedby="mlt-progress">{game.deck[game.index].text}</h2>
      </div>
      <div className="en-mlt-vote">
        <div className="en-mlt-count-in" aria-hidden="true">
          <span>1</span><span>2</span><span>3</span>
          <svg viewBox="0 0 24 24" width="22" height="22">
            <path d="m5 17 10-10H9m6 0v6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <p><strong>Count to three, then point or name someone together.</strong> Anyone can sit out a vote.</p>
      </div>
      <div className="en-mlt-actions">
        <button id="mlt-next" className="en-button en-button-primary" onClick={event => { if (event.detail <= 1) dispatch("next"); }}>Next</button>
        <button id="mlt-skip" className="en-button" onClick={event => { if (event.detail <= 1) dispatch("skip"); }}>Skip prompt</button>
      </div>
      <p className="en-mlt-note">Skip changes the prompt for everyone. Passing personally needs no button.</p>
      <div className="en-mlt-session"><button id="mlt-end" className="en-button en-button-danger" onClick={() => dispatch("end")}>End game</button></div>
    </div>}
  </section>;
}
