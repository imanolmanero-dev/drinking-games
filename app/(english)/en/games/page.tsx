import EnglishCatalog from "@/components/layout/english/EnglishCatalog";
import EnglishLink from "@/components/layout/english/EnglishLink";
import EnglishFrame from "@/components/layout/english/EnglishFrame";
import { englishPageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = englishPageMetadata(
  "games-hub",
  "Online Drinking Games — Play Free on One Phone",
  "Play Truth or Dare, King's Cup, Never Have I Ever or Most Likely To free in your browser. Pick a game, share one phone and skip any prompt.",
);

export default function EnglishGames() {
  return (
    <EnglishFrame routeId="games-hub">
      <article className="en-pop-page">
        <header className="en-pop-hub-intro">
          <h1>Online <em>drinking games</em></h1>
          <p>A place to find a game for your group, with room for non-alcoholic play and everyone&apos;s comfort level.</p>
        </header>
        <section aria-labelledby="en-games-in-english">
          <h2 id="en-games-in-english" className="sr-only">Games in English</h2>
          <EnglishCatalog />
        </section>
        <section className="en-pop-info en-pop-hub-info" aria-labelledby="en-games-guide-heading">
          <h2 id="en-games-guide-heading">Game night guides</h2>
          <p data-choice-discovery>Not sure what suits your group? <EnglishLink id="en-games-choice-guide" routeId="choose-drinking-game">Choose a game by participation style</EnglishLink>.</p>
          <p><strong>Playing with two people?</strong> <EnglishLink id="en-games-two-guide" routeId="drinking-games-for-two">Read our drinking games for two guide</EnglishLink> for simple rules you can follow together.</p>
          <p data-no-cards-discovery>Prefer a game played around the table? <EnglishLink id="en-games-no-cards" routeId="drinking-games-without-cards">Explore games without cards</EnglishLink> for small and medium groups.</p>

          <h2>Set up a game night that works for everyone</h2>
          <p>Start by checking how much time you have and what your friends feel like doing. Some groups want a quiet conversation starter. Others want a short activity between other plans. Pick something everyone understands, and explain the rules before taking the first turn.</p>
          <p>If you share a phone, put it where everyone can see the screen. Take turns reading aloud and give people time to answer. You do not need to rush a round to keep it fun.</p>
          <h2>Decide on your boundaries together</h2>
          <p>Make skipping part of the rules from the start. Nobody needs to share a personal story, do a challenge, or drink to belong in the group. You can use points instead of drinks, choose a non-alcoholic option, or play just for the conversation.</p>
          <p><EnglishLink id="en-games-responsible" routeId="about" fragment="#responsible-play">Responsible play</EnglishLink> explains the approach behind BeberGames. If you have feedback about the English selection, <EnglishLink id="en-games-contact" routeId="contact">get in touch</EnglishLink>.</p>
        </section>
      </article>
    </EnglishFrame>
  );
}
