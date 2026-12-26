import { Outlet, useLocation } from 'react-router';
import { LocaleProvider } from '../i18n/LocaleProvider';
import { useLangSuggestion } from '../i18n/useLangSuggestion';
import { isPresentationPath, matchRouteKey, type Lang, type RouteKey } from '../i18n/paths';
import { LangBanner } from './LangBanner';
import { Navigation } from './Navigation';
import { Footer } from './Footer';
import NewsletterPopup from './NewsletterPopup';
import { HomeHeader } from '../pages/home/HomeHeader';

const REDESIGNED: readonly RouteKey[] = ['home', 'spaces', 'bonneNouvelle', 'laPlace', 'duplex', 'loft', 'penthouse', 'experience', 'reservation', 'contact', 'realisations', 'about', 'articles', 'rse', 'faq'];

// Un layout par langue : pose la langue courante pour tout l'arbre (nav,
// pages, footer). Le bandeau de suggestion de langue n'existe que dans le
// navigateur : il n'est jamais dans le HTML servi.
export default function LangLayout({ lang }: { lang: Lang }) {
  const suggestLang = useLangSuggestion(lang);
  // Une présentation envoyée à un prospect doit se lire comme un document à
  // part : header et footer réduits (aucun lien vers le reste du site), pas de
  // popup newsletter.
  const { pathname } = useLocation();
  const presentation = isPresentationPath(pathname);
  // Pages du nouveau design : leur propre barre, leur pop-up (dans la page) et
  // leurs couleurs pour le pied de page. Les autres pages ne changent pas.
  const key = matchRouteKey(pathname, lang);
  if (key && REDESIGNED.includes(key)) {
    return (
      <LocaleProvider lang={lang}>
        {suggestLang && <LangBanner />}
        <HomeHeader belowBanner={suggestLang} />
        <main className="flex-1">
          <Outlet />
        </main>
        <div className="ho-pied">
          <Footer />
        </div>
      </LocaleProvider>
    );
  }
  return (
    <LocaleProvider lang={lang}>
      {suggestLang && <LangBanner />}
      <Navigation belowBanner={suggestLang} minimal={presentation} />
      {!presentation && <NewsletterPopup />}
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer minimal={presentation} />
    </LocaleProvider>
  );
}
