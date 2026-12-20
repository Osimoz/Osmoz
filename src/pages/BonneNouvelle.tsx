import { Helmet } from 'react-helmet-async';
import SEO from '../components/SEO';
import { useLocale } from '../i18n/context';
import type { LieuPhoto } from './lieux/photos';
import { VenuePage, type VenueData } from './lieux/VenuePage';

// Photos de la galerie. Le 2e terme renvoie au libellé et à l'alt de
// t.bonneNouvelle.gallery : deux photos qui étaient montées côte à côte dans
// une même image partagent le même texte.
const GALERIE: readonly (readonly [LieuPhoto, number])[] = [
  ['bn-salon', 0], ['bn-cuisine-ilot', 1], ['bn-reunion', 2],
  ['bn-manger-porte', 3], ['bn-manger-dressee', 3],
  ['bn-salon-2', 4],
  ['bn-salon-porte', 5], ['bn-salon-plante', 5],
  ['bn-cuisine-comptoir', 6],
  ['bn-cuisine-porte', 7], ['bn-cuisine-haute', 7],
  ['bn-cuisine-banquette', 8], ['bn-cuisine-tabourets', 8],
  ['bn-reunion-miroir', 9], ['bn-reunion-table', 9],
  ['bn-reunion-porte', 10], ['bn-reunion-ecrans', 10],
  ['bn-manger', 11],
  ['bn-manger-table', 12], ['bn-manger-lumiere', 12],
  ['bn-cheminee', 13], ['bn-sanitaires', 13],
  ['bn-pleniere', 14], ['bn-cocktail', 15],
];

// Même ordre que t.bonneNouvelle.configurations.
const CONFIGURATIONS: readonly { capacity: number; photo: LieuPhoto }[] = [
  { capacity: 30, photo: 'bn-pleniere' },
  { capacity: 30, photo: 'bn-cocktail' },
  { capacity: 20, photo: 'bn-salon-2' },
  { capacity: 16, photo: 'bn-reunion' },
  { capacity: 20, photo: 'bn-manger' },
];

export default function BonneNouvelle() {
  const { t, p } = useLocale();
  const l = t.bonneNouvelle;
  const v = t.venue;
  const abs = (frPath: string) => `https://osmoz-space.com${p(frPath)}`;

  // ── structured data JSON-LD ──
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'Bonne Nouvelle OSMOZ',
    description: l.jsonLd.description,
    url: abs('/spaces/bonne-nouvelle-osmoz'),
    image: 'https://osmoz-space.com/images/bonne-nouvelle-osmoz.jpeg',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '20 boulevard Poissonnière',
      addressLocality: 'Paris',
      postalCode: '75009',
      addressRegion: 'Île-de-France',
      addressCountry: 'FR',
    },
    maximumAttendeeCapacity: 30,
    amenityFeature: l.jsonLd.amenities.map((name) => ({ '@type': 'LocationFeatureSpecification', name, value: true })),
    offers: [
      { '@type': 'Offer', ...l.jsonLd.offers[0], price: '1000', priceCurrency: 'EUR' },
      { '@type': 'Offer', ...l.jsonLd.offers[1], price: '1500', priceCurrency: 'EUR' },
    ],
    telephone: '+33675186932',
    email: 'contact@osmoz-space.com',
    openingHours: 'Mo-Fr 08:00-22:00',
    priceRange: '€€€',
    currenciesAccepted: 'EUR',
    paymentAccepted: v.jsonLd.paymentAccepted,
    isAccessibleForFree: false,
    publicAccess: false,
    smokingAllowed: false,
  };

  const breadcrumbFaqLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: v.jsonLd.home, item: abs('/') },
          { '@type': 'ListItem', position: 2, name: v.jsonLd.spaces, item: abs('/spaces') },
          { '@type': 'ListItem', position: 3, name: l.jsonLd.breadcrumb, item: abs('/spaces/bonne-nouvelle-osmoz') },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: l.jsonLd.faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
    ],
  };

  const autre = (key: 'duplex' | 'loft' | 'penthouse') => {
    const o = l.otherSpaces[key];
    return { title: o.title, infos: `${o.location} · ${o.surface} · ${o.capacity}`, link: `/spaces/${key}-osmoz` };
  };
  const d: VenueData = {
    id: 'bonneNouvelle',
    booking: '/reservation?space=bonneNouvelle',
    name: l.name,
    badge: l.newBadge,
    location: l.location,
    pills: l.pills,
    hero: { name: 'bn-salon', alt: l.heroAlt },
    intro: { ...l.intro, photo: 'bn-salon-porte', alt: l.gallery[5].alt },
    photos: GALERIE.map(([name, i]) => ({ name, ...l.gallery[i] })),
    configurations: l.configurations.map((c, i) => ({
      ...c,
      ...CONFIGURATIONS[i],
      alt: `${l.configurationAlt} – ${v.configurations.altPrefix} ${c.label}`,
    })),
    facts: l.stats,
    amenities: l.amenities,
    onDemand: l.amenitiesOnDemand,
    amenitiesPhoto: { name: 'bn-cuisine-haute', ...l.gallery[7] },
    plans: {
      ...l.plan,
      items: [{ name: 'plan-bonne-nouvelle', label: '', alt: l.plan.alt }],
      url3d: 'https://claude.ai/artifact/BbogfnojDCtpwvpK3qoFf4#bonne-nouvelle',
    },
    brochure: '/plaquettes/bonne-nouvelle-osmoz.pdf',
    price: l.price,
    tarifs: l.tarifs,
    platforms: [
      { name: 'Kactus', url: 'https://www.kactus.com/fr/lieux/bonne-nouvelle-osmoz' },
      { name: 'Rejolt', url: 'https://rejolt.com/externalview/1712729' },
    ],
    access: {
      ...l.access,
      transit: l.access.transit.map((x) => ({ badge: 'M', ...x })),
      map: 'https://maps.google.com/maps?q=20+boulevard+Poissonni%C3%A8re+75009+Paris&output=embed',
    },
    next: { ...autre('duplex'), photo: 'suite-duplex' },
    others: [autre('loft'), autre('penthouse')],
  };

  return (
    <>
      <SEO route="bonneNouvelle" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbFaqLd)}</script>
      </Helmet>
      <VenuePage d={d} />
    </>
  );
}
