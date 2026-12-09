import EnglishLink from "@/components/layout/english/EnglishLink";
import EnglishCatalog, { CatalogArrow } from "@/components/layout/english/EnglishCatalog";
import EnglishFrame from "@/components/layout/english/EnglishFrame";
import { WebSiteJsonLd } from "@/components/seo/JsonLd";
import { englishPageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = englishPageMetadata("home", "Party Games with Friends — Free and Online", "Meet BeberGames: a free, mobile-friendly home for browser-based party and drinking games, with no account required and alcohol always optional.");

export default function EnglishHome() {
  return (
    <EnglishFrame routeId="home">
      <article className="en-pop-page">
        <WebSiteJsonLd locale="en-US" />
        <section className="en-pop-home-feature" aria-labelledby="en-home-title">
          <header className="en-pop-welcome">
            <h1 id="en-home-title">Party games <span>with <em>friends</em></span></h1>
            <p>Get everyone around one phone. Play free in your browser, with or without alcohol. No account needed.</p>
            <EnglishLink id="en-home-games" routeId="games-hub" className="en-pop-primary">Explore all games <CatalogArrow /></EnglishLink>
          </header>
          <EnglishCatalog home />
        </section>
        <section className="en-pop-guides" aria-labelledby="en-home-guides">
          <h2 id="en-home-guides">Plan your game night</h2>
          <div className="en-pop-guide-grid">
            <EnglishLink id="en-home-two-guide" routeId="drinking-games-for-two"><strong>Just the two of you?</strong><span>Drinking games for two, with or without cards, dice, or alcohol.</span></EnglishLink>
            <p data-choice-discovery><EnglishLink id="en-home-choice-guide" routeId="choose-drinking-game"><strong>What suits your group?</strong><span>Choose a game by participation style.</span></EnglishLink></p>
            <p data-no-cards-discovery><EnglishLink id="en-home-no-cards" routeId="drinking-games-without-cards"><strong>No deck to hand?</strong><span>Explore games without cards for small and medium groups.</span></EnglishLink></p>
            <EnglishLink id="en-home-halloween" routeId="halloween"><strong>Planning a Halloween party?</strong><span>Halloween drinking games, costumes, quick challenges and alcohol-free options.</span></EnglishLink>
          </div>
          <EnglishLink id="en-home-guide-directory" routeId="guides-hub" className="en-pop-directory">Browse all guides <CatalogArrow /></EnglishLink>
        </section>
        <div className="en-pop-info en-pop-home-info">
          <section>
            <h2>Make room for a little fun</h2>
            <p>A relaxed night with friends does not need a complicated setup. BeberGames brings party game ideas and online play together, with a focus on the people around you. There is nothing to download to browse the site.</p>
            <p>The English games hub is where you can check which games are available in English. It also has a few practical ways to get your group ready, whether you are using one phone around a table or planning the evening ahead of time.</p>
            <p>In King&apos;s Cup, draw from a full deck for word games, shared gestures, and room to pass. In Truth or Dare, choose a question or challenge with 2–12 people on one shared screen.</p>
          </section>
          <section>
            <h2>Everyone gets a say</h2>
            <p>You can play without alcohol. Choose a non-alcoholic drink, use points, or leave drinks out entirely. Agree on what feels comfortable before starting, and let anyone skip a question or stop without explaining why.</p>
            <p>If you choose to drink alcohol, only do so if you are of legal drinking age where you are. Keep the focus on conversation and having a good time together.</p>
            <p><EnglishLink id="en-home-responsible" routeId="about" fragment="#responsible-play">Read about responsible play</EnglishLink>, or <EnglishLink id="en-home-contact" routeId="contact">send us feedback</EnglishLink> to help make BeberGames easier to use.</p>
          </section>
        </div>
      </article>
    </EnglishFrame>
  );
}
