import type { Locale } from "@/lib/i18n/locales";
import { languageSwitch, type RouteId } from "@/lib/i18n/routes";

export default function LanguageSwitcher({ routeId, locale }: { routeId: RouteId; locale: Locale }) {
  const target = languageSwitch(routeId, locale);
  if (!target) return null;
  return <a id="language-switch" className="en-language-link" href={target.pathname} hrefLang={target.locale}
    lang={target.fallback ? locale : target.locale}>{target.fallback ? target.label : target.locale === "es" ? "Español" : "English"}</a>;
}
