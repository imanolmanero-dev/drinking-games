import EnglishPage from "@/components/layout/english/EnglishPage";
import EnglishLink from "@/components/layout/english/EnglishLink";
import { publishedRoutes, type RouteId } from "@/lib/i18n/routes";
import { englishPageMetadata } from "@/lib/i18n/metadata";
import { CardArtwork, TruthOrDareArtwork } from "@/components/layout/english/EnglishArtwork";
import NhieArtwork from "@/components/games/never-have-i-ever/NhieArtwork";
import MostLikelyArtwork from "@/components/games/most-likely-to/MostLikelyArtwork";
import styles from "./GamesHub.module.css";

export const generateMetadata = englishPageMetadata(
  "games-hub",
  "Online Drinking Games — Play Free on One Phone",
  "Play Truth or Dare, King's Cup, Never Have I Ever or Most Likely To free in your browser. Pick a game, share one phone and skip any prompt.",
);

const quickChoices = [
  { id: "truth-or-dare", hint: "Questions or dares" },
  { id: "kings-cup", hint: "Draw a card" },
  { id: "never-have-i-ever", hint: "Respond together" },
  { id: "most-likely-to", hint: "Point to a friend" },
] as const satisfies readonly { id: RouteId; hint: string }[];

const gameDetails: Partial<Record<RouteId, { description: string; setup: string }>> = {
  "most-likely-to": { description: "Count to three and point together through 20 playful prompts.", setup: "Group voting" },
  "never-have-i-ever": { description: "React together to 20 statements, with no recorded answers.", setup: "Classic or Party" },
  "kings-cup": { description: "Draw a card and try its group prompt at your own pace.", setup: "Digital deck" },
  "truth-or-dare": { description: "Choose a question or a light challenge on each turn.", setup: "No materials" },
};

export default function EnglishGames() {
  const games = publishedRoutes("en-US", "game");
  return (
    <EnglishPage routeId="games-hub" title="Online drinking games" intro="Play free browser games together in the same room on one shared phone. No download needed. Alcohol is optional, and anyone can pass.">
      <section className={styles.picker} aria-labelledby="en-games-pick-heading">
        <h2 id="en-games-pick-heading">Pick a game</h2>
        <ul className={styles.choices} role="list">
          {quickChoices.map(({ id, hint }) => {
            const game = games.find((entry) => entry.id === id);
            if (!game) return null;
            return (
              <li key={id}>
                <EnglishLink routeId={id} id={`en-games-pick-${id}`} className={`en-button ${styles.choice}`}>
                  <span className={styles.label}>
                    <strong>{game.label}</strong>
                    <span>{hint}</span>
                  </span>
                  <span className={styles.arrow} aria-hidden="true">→</span>
                </EnglishLink>
              </li>
            );
          })}
        </ul>
      </section>
      <h2>Games in English</h2>
      {games.length > 0 ? (
        <ul className="en-catalog">{games.map((game) => <li key={game.id}>
          <div className="en-catalog-card">
            <div className="en-catalog-art">{game.id === "most-likely-to" ? <MostLikelyArtwork /> : game.id === "never-have-i-ever" ? <NhieArtwork /> : game.id === "truth-or-dare" ? <TruthOrDareArtwork /> : <CardArtwork />}</div>
            <div className="en-catalog-details">
              <h3>{game.label}</h3>
              <p>{gameDetails[game.id]?.description}</p>
              <ul aria-label={`${game.label} setup`} className="en-catalog-facts">
                <li>{game.id === "most-likely-to" ? "3–12 recommended players" : "2–12 players"}</li>
                <li>{gameDetails[game.id]?.setup}</li>
                <li>One shared screen</li>
              </ul>
              <EnglishLink routeId={game.id} id={`en-catalog-${game.id}`} className="en-button en-button-primary">Play {game.label}</EnglishLink>
            </div>
          </div>
        </li>)}</ul>
      ) : <p>There are no playable games in the English selection yet. You can still use the ideas below to plan your game night and agree on how you want to play.</p>}
      <p data-choice-discovery>Not sure what suits your group? <EnglishLink id="en-games-choice-guide" routeId="choose-drinking-game">Choose a game by participation style</EnglishLink>.</p>
      <aside className="en-guide-discovery" aria-label="Two-player guide">
        <p><strong>Playing with two people?</strong> <EnglishLink id="en-games-two-guide" routeId="drinking-games-for-two">Read our drinking games for two guide</EnglishLink> for simple rules you can follow together.</p>
      </aside>
      <p data-no-cards-discovery>Prefer a game played around the table? <EnglishLink id="en-games-no-cards" routeId="drinking-games-without-cards">Explore games without cards</EnglishLink> for small and medium groups.</p>

      <h2>Set up a game night that works for everyone</h2>
      <p>Start by checking how much time you have and what your friends feel like doing. Some groups want a quiet conversation starter. Others want a short activity between other plans. Pick something everyone understands, and explain the rules before taking the first turn.</p>
      <p>If you share a phone, put it where everyone can see the screen. Take turns reading aloud and give people time to answer. You do not need to rush a round to keep it fun.</p>
      <h2>Decide on your boundaries together</h2>
      <p>Make skipping part of the rules from the start. Nobody needs to share a personal story, do a challenge, or drink to belong in the group. You can use points instead of drinks, choose a non-alcoholic option, or play just for the conversation.</p>
      <p><EnglishLink id="en-games-responsible" routeId="about" fragment="#responsible-play">Responsible play</EnglishLink> explains the approach behind BeberGames. If you have feedback about the English selection, <EnglishLink id="en-games-contact" routeId="contact">get in touch</EnglishLink>.</p>
    </EnglishPage>
  );
}
