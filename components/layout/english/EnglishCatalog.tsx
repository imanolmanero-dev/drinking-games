import type { CSSProperties } from "react";
import { publishedRoutes, type RouteId } from "@/lib/i18n/routes";
import EnglishLink from "./EnglishLink";

const covers: Partial<Record<RouteId, { accent: string; description: string; players: string }>> = {
  "would-you-rather": { accent: "#b9c5ff", description: "Two-choice dilemmas", players: "2+ players" },
  "truth-or-dare": { accent: "#ceb1ff", description: "Questions & challenges", players: "2–12 players" },
  "kings-cup": { accent: "#ffac75", description: "Digital deck", players: "2–12 players" },
  "never-have-i-ever": { accent: "#6cdccb", description: "Group reactions", players: "2–12 players" },
  "most-likely-to": { accent: "#ff9db7", description: "Group voting", players: "3–12 recommended players" },
};

const gameOrder: RouteId[] = ["truth-or-dare", "kings-cup", "never-have-i-ever", "most-likely-to"];

export function CatalogArrow() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M4 12h15m-6-6 6 6-6 6" /></svg>;
}

export default function EnglishCatalog({ home = false }: { home?: boolean }) {
  const games = publishedRoutes("en-US", "game");
  const ordered = [...games].sort((a, b) => {
    const rank = (id: RouteId) => gameOrder.includes(id) ? gameOrder.indexOf(id) : gameOrder.length;
    return rank(a.id) - rank(b.id);
  });
  const Heading = home ? "h2" : "h3";

  return (
    <ul className={`en-pop-catalog${home ? " en-pop-picks" : ""}${ordered.length % 2 ? " en-pop-catalog-odd" : ""}`} aria-label="Playable games">
      {ordered.map(({ id, label }) => {
        const cover = covers[id];
        return (
          <li className="en-catalog-card" key={id} style={cover && { "--en-game-accent": cover.accent } as CSSProperties}>
            <EnglishLink routeId={id} id={`en-${home ? "home" : "catalog"}-${id}`} className="en-pop-tile">
              {cover && <span className="en-pop-art">
                {/* eslint-disable-next-line @next/next/no-img-element -- Small static SVG exported as-is. */}
                <img src={`/en/art/${id}.svg`} alt="" width={260} height={172} />
              </span>}
              <div className="en-pop-tile-copy">
                <Heading>{label}</Heading>
                {!home && cover && <span>{cover.description}</span>}
                {cover && <small>{cover.players}</small>}
              </div>
              <span className="en-pop-go"><CatalogArrow /></span>
            </EnglishLink>
          </li>
        );
      })}
    </ul>
  );
}
