import { Outlet, useLocation } from 'react-router-dom';
import { LocaleProvider } from '../i18n/LocaleProvider';
import { useLangSuggestion } from '../i18n/useLangSuggestion';
import { isPresentationPath, matchRouteKey, type Lang } from '../i18n/paths';
import { LangBanner } from './LangBanner';
import { Navigation } from './Navigation';
import { Footer } from './Footer';
import NewsletterPopup from './NewsletterPopup';
import { HomeHeader } from '../pages/home/HomeHeader';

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
  // L'accueil a sa propre barre, son pop-up (dans la page) et les couleurs de
  // sa page pour le pied de page. Les autres pages ne changent pas.
  if (matchRouteKey(pathname, lang) === 'home') {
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
