"use client";

import { GameCover, GameSetup, PlayerStepper } from "@/components/games/english/GameSetup";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CARD_RULES, FOURTH_KING, SUIT_SYMBOLS, currentPlayerNumber, kingsCupReducer, startKingsCup, type GameAction, type GameState } from "@/lib/games/kings-cup";

const button = "en-button";

export default function KingsCupGame() {
  const [playerCount, setPlayerCount] = useState(4);
  const [game, setGame] = useState<GameState | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const hasStarted = useRef(false);
  const reducedMotion = useReducedMotion();
  const phase = game?.phase;
  const paused = game?.paused;
  const dispatch = (action: GameAction) => setGame((current) => current ? kingsCupReducer(current, action) : current);

  useEffect(() => {
    if (phase !== "revealing") return;
    const timer = setTimeout(() => dispatch({ type: "reveal" }), reducedMotion ? 0 : 250);
    return () => clearTimeout(timer);
  }, [phase, reducedMotion]);

  useEffect(() => {
    if (!hasStarted.current || phase === "revealing" || !heading.current) return;
    const target = heading.current;
    target.focus({ preventScroll: true });
    const { top, bottom } = target.getBoundingClientRect();
    // State changes can leave the heading above the controls' scroll position.
    // Keep visible context still; recover clipped context in one nonanimated move.
    if (top < 0 || bottom > window.innerHeight) {
      target.scrollIntoView({ block: "center", behavior: "instant" });
    }
  }, [phase, paused]);

  function start() {
    hasStarted.current = true;
    setGame(startKingsCup(playerCount));
  }

  const card = game && game.phase !== "ready" ? game.deck[game.drawn - 1] : undefined;
  const rule = card ? CARD_RULES[card.rank] : undefined;
  const fourthKing = card?.rank === "K" && game?.kings === 4;

  return (
    <section id="kings-cup-game" aria-labelledby="kc-game-heading" className={`en-game not-prose${!game ? " en-setup en-shared-setting-up" : ""}`}>
      <h2 id="kc-game-heading" ref={heading} tabIndex={-1}>
        {!game ? "Set up your game" : game.phase === "finished" ? "Game finished" : game.paused ? "Game paused" : `Player ${currentPlayerNumber(game)}'s turn`}
      </h2>
      {!game ? (
        <GameSetup artwork={<GameCover game="kings-cup" />}
          intro="Share one screen, take seats in order, and put a physical King's Cup in the middle. Agree on what goes into it. Players use numbers, so there are no names to enter or save."
          facts={["52 cards", "Physical King's Cup", "One shared screen"]}
          startId="kc-start" onStart={start}
          note="Use water, soda, or no drinks. Every action is optional. You can skip a card, pause, or end the game whenever you want."
          fallback="Turn on JavaScript to use the online deck, or play with physical cards using the rules below.">
          <PlayerStepper prefix="kc" value={playerCount} help="2–12 players"
            onStep={delta => setPlayerCount(count => Math.min(12, Math.max(2, count + delta)))} />
        </GameSetup>
      ) : game.phase === "finished" ? (
        <div className="en-finished space-y-5">
          <div className="en-state-mark" aria-hidden="true">✓</div>
          <p role="status">{game.drawn === 52 ? "All 52 cards drawn. Thanks for playing!" : `You ended the game after ${game.drawn} of 52 cards. Thanks for playing!`}</p>
          <div className="flex flex-wrap gap-3">
            <button id="kc-play-again" type="button" onClick={start} className={`${button} en-button-primary`}>Play again</button>
            <button id="kc-change-players" type="button" onClick={() => setGame(null)} className={button}>Change players</button>
            <a id="kc-choose-game" href="/en/games" className="en-button">Choose another game</a>
          </div>
        </div>
      ) : (
        <div className="en-kc-table mt-5">
          <div className="en-game-progress">
            <div className="en-kc-count">
              <span id="kc-progress-text">Cards drawn: {game.drawn} / 52</span>
              <small>{52 - game.drawn} remaining</small>
            </div>
            <div className="en-kc-count">
              <span>Kings: {game.kings} / 4</span>
              <div className="en-kc-kings" aria-hidden="true">
                {[1, 2, 3, 4].map(king => <i key={king} data-drawn={king <= game.kings} />)}
              </div>
            </div>
          </div>
          <progress aria-labelledby="kc-progress-text" value={game.drawn} max={52} className="en-progress" />
          <div className="en-card-stage" aria-live="polite" aria-atomic="true" aria-busy={game.phase === "revealing"}>
            {game.paused ? <div><span className="en-state-mark" aria-hidden="true">Ⅱ</span><p className="text-zinc-300">Take your time. Resume when everyone is ready.</p></div> : card && rule ? (
              <motion.div className="en-drawn-card" key={card.id} initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reducedMotion ? 0 : 0.2 }}>
                <div aria-hidden="true" className={`en-card-face ${card.suit === "hearts" || card.suit === "diamonds" ? "text-rose-300" : "text-zinc-100"}`}>
                  <span className="en-card-suit">{SUIT_SYMBOLS[card.suit]}</span>
                  <span className="en-card-rank">{card.rank}</span>
                  <span className="en-card-suit en-card-suit-bottom">{SUIT_SYMBOLS[card.suit]}</span>
                </div>
                <div className="en-card-rule">
                  <p id="kc-card-name" className="text-sm text-zinc-300">{rule.label} of {card.suit}</p>
                  <h3>{fourthKing ? "Fourth King — King's Cup" : rule.name}</h3>
                  <p id="kc-card-rule" className="text-sm leading-relaxed text-zinc-200">{fourthKing ? FOURTH_KING : rule.rule}</p>
                </div>
              </motion.div>
            ) : <div className="en-kc-deck"><div className="en-card-back" aria-hidden="true"><span>♠</span></div><p>Your next card is face down. Draw when you are ready.</p></div>}
          </div>
          {game.paused ? (
            <button id="kc-resume" type="button" onClick={() => dispatch({ type: "resume" })} className={`${button} en-button-wide en-button-primary`}>Resume game</button>
          ) : (
            <button id="kc-primary" type="button" disabled={game.phase === "revealing"} onClick={() => dispatch({ type: game.phase === "ready" ? "draw" : "next" })} className={`${button} en-button-wide en-button-primary`}>
              {game.phase === "ready" ? "Draw card" : game.phase === "revealing" ? "Revealing card…" : game.drawn === 52 ? "Finish game" : "Next player"}
            </button>
          )}
          <div className="en-kc-actions">
            {!game.paused && game.phase === "revealed" && <button id="kc-skip" type="button" onClick={() => dispatch({ type: "next" })} className={button}>Skip this card</button>}
            {!game.paused && <button id="kc-pause" type="button" onClick={() => dispatch({ type: "pause" })} className={button}>Pause</button>}
            <button id="kc-end" type="button" onClick={() => dispatch({ type: "finish" })} className={`${button} en-button-danger`}>End game</button>
          </div>
          <p className="text-xs leading-relaxed text-zinc-300">Small sips, at your own pace. Alcohol is optional; pass on any action without penalty. Remember mates and agreed Jack rules at the table.</p>
        </div>
      )}
    </section>
  );
}
