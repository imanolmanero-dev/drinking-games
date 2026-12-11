import type { ReactNode } from "react";

export function GameCover({ game }: { game: "kings-cup" | "never-have-i-ever" | "most-likely-to" | "would-you-rather" }) {
  // The catalog and setup use the same local SVG, at their own display sizes.
  /* eslint-disable-next-line @next/next/no-img-element */
  return <img className="en-setup-cover" src={`/en/art/${game}.svg`} alt="" width={260} height={172} />;
}

export function GameSetup({ artwork, intro, facts, children, startId, onStart, note, fallback }: {
  artwork: ReactNode; intro: ReactNode; facts: readonly ReactNode[]; children: ReactNode;
  startId: string; onStart: () => void; note: ReactNode; fallback: ReactNode;
}) {
  return <>
    <div className="en-setup-art">{artwork}</div>
    <div className="en-setup-panel">
      <p>{intro}</p>
      <ul className="en-setup-facts" aria-label="Game setup">{facts.map((fact, index) => <li key={index}>{fact}</li>)}</ul>
      {children}
      <button id={startId} type="button" onClick={onStart} className="en-button en-button-wide en-button-primary en-setup-start">Start game</button>
      <p className="en-setup-note">{note}</p>
      <noscript><p>{fallback}</p></noscript>
    </div>
  </>;
}

export function PlayerStepper({ prefix, value, onStep, help }: {
  prefix: string; value: number; onStep: (delta: -1 | 1) => void; help: string;
}) {
  const label = `${prefix}-players-label`;
  const range = `${prefix}-player-range`;
  return <div className="en-player-row">
    <div><strong id={label}>Players</strong><small id={range}>{help}</small></div>
    <div className="en-player-stepper" role="group" aria-labelledby={label} aria-describedby={range}>
      <button id={`${prefix}-minus`} type="button" aria-label="Remove one player" disabled={value === 2}
        onClick={() => onStep(-1)}>−</button>
      <output id={`${prefix}-player-count`} aria-label="Player count">{value}</output>
      <button id={`${prefix}-plus`} type="button" aria-label="Add one player" disabled={value === 12}
        onClick={() => onStep(1)}>+</button>
    </div>
  </div>;
}

export function PromptProgress({ id, current, total, children }: {
  id: string; current: number; total: number; children: ReactNode;
}) {
  return <div className="en-prompt-progress">
    <p id={id}>{children}</p>
    <progress aria-hidden="true" value={current} max={total} />
  </div>;
}
