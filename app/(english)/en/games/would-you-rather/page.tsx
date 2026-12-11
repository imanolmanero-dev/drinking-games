import EnglishPage from "@/components/layout/english/EnglishPage";
import EnglishLink from "@/components/layout/english/EnglishLink";
import WouldYouRatherGame from "@/components/games/would-you-rather/WouldYouRatherGame";
import { BreadcrumbJsonLd, FAQJsonLd, GameJsonLd } from "@/components/seo/JsonLd";
import { dilemmas } from "@/lib/data/would-you-rather";
import { WOULD_YOU_RATHER_SESSION_LENGTH } from "@/lib/games/would-you-rather";
import { englishPageMetadata } from "@/lib/i18n/metadata";

const title = "Would You Rather Online";
const description = "Play Would You Rather online with friends. Choose from 60 funny and hard dilemmas, compare your answers and play free on one shared phone.";
const url = "https://bebergames.com/en/games/would-you-rather";
const faqs = [
  { q: "Can two people play Would You Rather?", a: "Yes. Share the phone, read both choices and say A or B at the same time. Take turns reading each new dilemma." },
  { q: "Do we have to answer every question?", a: "Anyone can abstain without explaining why. Use Skip when the whole group wants to move on. Alcohol is optional." },
  { q: "How many questions are in a game?", a: `Each session draws ${WOULD_YOU_RATHER_SESSION_LENGTH} different dilemmas from the chosen category. Play again reshuffles the same category, so a dilemma may return in a later session.` },
];

export const generateMetadata = englishPageMetadata("would-you-rather", `${title} — Free Game for Friends`, description);

export default function WouldYouRatherPage() {
  return <EnglishPage routeId="would-you-rather" title={title} variant="game-detail" playable={<WouldYouRatherGame />}
    intro="Would You Rather is a party game for friends sharing one phone. Each round gives everyone the same two choices. The fun starts when someone picks the answer you never expected.">
    <GameJsonLd name={title} description={description} url={url} locale="en-US" />
    <BreadcrumbJsonLd items={[{ name: "Home", url: "https://bebergames.com/en" }, { name: "Games", url: "https://bebergames.com/en/games" }, { name: "Would You Rather", url }]} />
    <FAQJsonLd faqs={faqs} />
    <h2 id="how-to-play">How to play Would You Rather</h2>
    <p>Start a session of {WOULD_YOU_RATHER_SESSION_LENGTH} dilemmas and read both options aloud. Say A or B together, or agree on a hand signal. Anyone can abstain. Share your reasoning if you feel like it, then tap Next dilemma. Skip moves the whole table on, and End game is always available.</p>
    <h3 id="with-two">With two people</h3>
    <p>Take turns reading. Count to three before you answer so neither person gives their choice away first. If you both pick the same option, see whether you picked it for the same reason.</p>
    <h3 id="with-friends">With a group of friends</h3>
    <p>Have one person hold the phone and read both choices. On three, show one finger for A or two for B. If the room splits, invite someone from each side to explain their pick. Water, soft drinks or no drinks all work.</p>
    <h2 id="questions">Would You Rather questions for friends</h2>
    <p>Funny has 30 awkward or absurd choices. Hard Choices has 30 trade-offs you can make a case for either way. Mixed draws from all 60.</p>
    <h3>Funny Would You Rather questions</h3>
    <ul>{[dilemmas.funny[0], dilemmas.funny[8], dilemmas.funny[23]].map(({ id, a, b }) => <li key={id}>A. {a} / B. {b}</li>)}</ul>
    <h3>Hard Would You Rather questions</h3>
    <ul>{[dilemmas.hard[0], dilemmas.hard[2], dilemmas.hard[18]].map(({ id, a, b }) => <li key={id}>A. {a} / B. {b}</li>)}</ul>
    <h2 id="faq">Frequently asked questions</h2>
    {faqs.map(({ q, a }) => <section key={q}><h3>{q}</h3><p>{a}</p></section>)}
    <p>For more games around the table, see <EnglishLink id="wyr-two-guide" routeId="drinking-games-for-two">games for two people</EnglishLink> or <EnglishLink id="wyr-no-cards" routeId="drinking-games-without-cards">games you can play without cards</EnglishLink>.</p>
  </EnglishPage>;
}
