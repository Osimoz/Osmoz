import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import SEO from '../components/SEO';
import { useLocale } from '../i18n/context';
import { HomeNewsletterPopup } from './home/HomeNewsletter';
import { Arrow, Photo } from './home/Photo';
import './home/home.css';
import { BookButton } from './lieux/BookButton';
import { Carrousel } from './lieux/Carrousel';
import { NO_FILTER, type Filters } from './lieux/lieux';
import './lieux/lieux.css';
import { usePage } from './lieux/usePage';

// Le bouton fixe ne recouvre jamais un nom, un prix ou un lien de la page.
const GUARD = '.ho.esp [data-lieu] :is(h2,.inf,.pill,.badge), .ho.esp :is(.fil label,.raz,.ctl,.tete h1,.tete p,.jr .ln,.jr .bot p,.jr .bot a,.fn h2,.fn .k,.fn .pill,.aucun p,.aucun a), .ho-pied :is(a,p)';

export default function Spaces() {
  const { lang, t, p } = useLocale();
  const s = t.spaces;
  const page = useRef<HTMLDivElement>(null);
  const [filters, setFilters] = useState<Filters>(NO_FILTER);
  const hero = useRef<HTMLElement>(null);
  usePage(page, lang);
  // Le texte de fin de catalogue glisse sur deux lignes, comme sur l'accueil.
  const cut = s.cta.title.lastIndexOf(' ', Math.ceil(s.cta.title.length * 0.62));
  const h = t.home;
  const abs = (frPath: string) => `https://osmoz-space.com${p(frPath)}`;
  const spacesBreadcrumbLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: s.jsonLd.home, item: abs('/') },
          { '@type': 'ListItem', position: 2, name: s.jsonLd.spaces, item: abs('/spaces') },
        ],
      },
      {
        '@type': 'ItemList',
        name: s.jsonLd.listName,
        description: s.jsonLd.listDescription,
        numberOfItems: 5,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: s.jsonLd.items.loft,
            url: abs('/spaces/loft-osmoz'),
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: s.jsonLd.items.duplex,
            url: abs('/spaces/duplex-osmoz'),
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: s.jsonLd.items.penthouse,
            url: abs('/spaces/penthouse-osmoz'),
          },
          {
            '@type': 'ListItem',
            position: 4,
            name: s.jsonLd.items.bonneNouvelle,
            url: abs('/spaces/bonne-nouvelle-osmoz'),
          },
          {
            '@type': 'ListItem',
            position: 5,
            name: s.jsonLd.items.laPlace,
            url: abs('/spaces/la-place-osmoz'),
          },
        ],
      },
    ],
  };

  return (
    <>
      <SEO route="spaces" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(spacesBreadcrumbLd)}</script>
      </Helmet>
      <div className="ho esp" ref={page}>
        {/* ── Ouverture : le titre, les photos des lieux éparpillées autour ── */}
        <header className="tete" ref={hero}>
          <p className="k">{s.kicker}</p>
          <h1 className="t">{s.title}</h1>
          <p className="sub">{s.subtitle}</p>
        </header>

        <Carrousel filters={filters} onChange={setFilters} hero={hero} />

        {/* ── Deux lignes qui glissent l'une sur l'autre au défilement ── */}
        <section className="jr">
          <h2>
            <span className="ln t" data-mx="-9">{s.cta.title.slice(0, cut)} </span>
            <span className="ln t c" data-mx="8">{s.cta.title.slice(cut + 1)}</span>
          </h2>
          <div className="bot">
            <p>{s.cta.kicker}</p>
            <Link className="pill" to={p('/contact')}>{s.cta.button}<Arrow /></Link>
          </div>
        </section>

        {/* ── Prêt à sortir du bureau ? (la fin de l'accueil) ── */}
        <section className="fn dsec">
          <p className="k">{h.finalCta.kicker}</p>
          <h2 className="t rv">{h.finalCta.title}</h2>
          <Link className="pill w" to={p('/reservation')}>{h.finalCta.cta}<Arrow /></Link>
          <div className="fr">
            <Photo name="jardin-penthouse" sizes="(max-width:760px) max(100vw, 117vh), max(100vw, 155vh)" loading="lazy" alt={h.photos.garden} />
          </div>
        </section>
        <div className="tband" />

        <BookButton to="/reservation" guard={GUARD} always />
        <HomeNewsletterPopup />
      </div>
    </>
  );
}
