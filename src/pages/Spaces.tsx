import { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import SEO from '../components/SEO';
import { useLocale } from '../i18n/context';
import { HomeNewsletterPopup } from './home/HomeNewsletter';
import { Arrow } from './home/Photo';
import './home/home.css';
import { BookButton } from './lieux/BookButton';
import { Carrousel } from './lieux/Carrousel';
import { Liste } from './lieux/Liste';
import { NO_FILTER, type Filters } from './lieux/lieux';
import './lieux/lieux.css';
import { usePage } from './lieux/usePage';

// Le bouton fixe ne recouvre jamais un nom, un prix ou un lien de la page.
const GUARD = '.ho.esp [data-lieu] :is(h2,.inf,.pill,.badge), .ho.esp :is(.fil label,.raz,.ctl,.tete h1,.tete p,.fin h2,.fin p,.fin a,.aucun p,.aucun a), .ho-pied :is(a,p)';

export default function Spaces() {
  const { lang, t, p } = useLocale();
  const s = t.spaces;
  const page = useRef<HTMLDivElement>(null);
  const [filters, setFilters] = useState<Filters>(NO_FILTER);
  // Deux mises en page au choix, le temps de l'aperçu : /spaces et /spaces?variante=b.
  const b = useSearchParams()[0].get('variante') === 'b';
  usePage(page, lang + b);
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

  const Catalogue = b ? Liste : Carrousel;
  return (
    <>
      <SEO route="spaces" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(spacesBreadcrumbLd)}</script>
      </Helmet>
      <div className="ho esp" ref={page}>
        <header className="tete">
          <p className="k">{s.kicker}</p>
          <h1 className="t">{s.title}</h1>
          <p className="sub">{s.subtitle}</p>
        </header>
        <Catalogue filters={filters} onChange={setFilters} />
        <section className="fin dsec">
          <p className="k">{s.cta.kicker}</p>
          <h2 className="t rv">{s.cta.title}</h2>
          <Link className="pill w" to={p('/contact')}>{s.cta.button}<Arrow /></Link>
        </section>
        <BookButton to="/reservation" guard={GUARD} always />
        <HomeNewsletterPopup />
      </div>
    </>
  );
}
