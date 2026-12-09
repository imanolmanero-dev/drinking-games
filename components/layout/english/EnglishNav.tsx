import EnglishLink from "./EnglishLink";
import LanguageSwitcher from "./LanguageSwitcher";
import type { RouteId } from "@/lib/i18n/routes";

export default function EnglishNav({ routeId }: { routeId: RouteId }) {
  return (
    <header className="en-pop-mast">
      <div className="en-pop-wrap en-pop-mast-inner">
        <EnglishLink routeId="home" id="en-brand" className="en-pop-brand">
          <svg viewBox="0 0 34 36" aria-hidden="true">
            <rect x="3" y="5" width="21" height="27" rx="4" transform="rotate(-12 14 18)" fill="currentColor" />
            <rect x="9" y="4" width="21" height="27" rx="4" transform="rotate(10 20 18)" fill="currentColor" stroke="var(--en-pop-bg)" strokeWidth="2.5" />
            <path d="m19 11 4 5-6 7-3-5Z" fill="var(--en-pop-bg)" />
          </svg>
          BeberGames
        </EnglishLink>
        <nav aria-label="Main navigation" className="en-nav-links en-pop-nav">
          <EnglishLink id="en-nav-games-hub" routeId="games-hub" />
          <EnglishLink id="en-nav-guides-hub" routeId="guides-hub" />
          <details className="en-pop-more">
            <summary id="en-nav-more">More</summary>
            <div>
              <EnglishLink id="en-nav-home" routeId="home" />
              <EnglishLink id="en-nav-about" routeId="about" />
              <EnglishLink id="en-nav-contact" routeId="contact" />
              <LanguageSwitcher routeId={routeId} locale="en-US" />
            </div>
          </details>
        </nav>
      </div>
    </header>
  );
}
