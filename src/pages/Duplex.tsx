import { Helmet } from 'react-helmet-async';
import SEO from '../components/SEO';
import { useLocale } from '../i18n/context';
import type { LieuPhoto } from './lieux/photos';
import { VenuePage, type VenueData } from './lieux/VenuePage';

// Galerie : toutes les photos du lieu, les moments de vie d'abord, puis pièce par pièce.
type Room = 'salon' | 'salonEtage' | 'cuisine' | 'salleReunion' | 'reunion' | 'diner' | 'entree' | 'ambiance' | 'facade';
const P = (name: LieuPhoto, room: Room, n?: number) => ({ name, room, n });
const GALERIE = [
  P('dx-salon-9', 'salon', 9), P('dx-salon-8', 'salon', 8), P('dx-salon-7', 'salon', 7),
  P('dx-reunion-6', 'reunion', 6), P('dx-reunion-5', 'reunion', 5), P('dx-reunion-4', 'reunion', 4),
  P('dx-salle-4', 'salleReunion', 4), P('dx-salle-5', 'salleReunion', 5),
  P('dx-cuisine-6', 'cuisine', 6), P('dx-cuisine-8', 'cuisine', 8), P('dx-cuisine-7', 'cuisine', 7), P('dx-cuisine-4', 'cuisine', 4), P('dx-cuisine-5', 'cuisine', 5),
  P('dx-etage-2', 'salonEtage', 2),
  P('dx-salon-1', 'salon', 1), P('dx-salon-5', 'salon', 5), P('dx-salon-2', 'salon', 2), P('dx-salon-4', 'salon', 4), P('dx-salon-3', 'salon', 3), P('dx-salon-6', 'salon', 6),
  P('dx-etage-1', 'salonEtage', 1),
  P('dx-salle-1', 'salleReunion', 1), P('dx-salle-2', 'salleReunion', 2), P('dx-salle-3', 'salleReunion', 3),
  P('dx-reunion-1', 'reunion', 1), P('dx-reunion-2', 'reunion', 2), P('dx-reunion-3', 'reunion', 3),
  P('dx-cuisine-2', 'cuisine', 2), P('dx-cuisine-1', 'cuisine', 1), P('dx-cuisine-3', 'cuisine', 3),
  P('dx-diner-3', 'diner', 3), P('dx-diner-1', 'diner', 1), P('dx-diner-2', 'diner', 2), P('dx-diner-4', 'diner', 4), P('dx-diner-5', 'diner', 5),
  P('dx-entree-2', 'entree', 2), P('dx-entree-1', 'entree', 1),
  P('dx-ambiance', 'ambiance'), P('dx-facade', 'facade'),
] as const;

// Même ordre que t.duplex.configurations (capacités et photos de la page d'origine).
const CONFIGURATIONS: readonly { capacity: number; photo: LieuPhoto }[] = [
  { capacity: 20, photo: 'dx-reunion-1' },
  { capacity: 30, photo: 'dx-salon-6' },
  { capacity: 25, photo: 'dx-reunion-4' },
  { capacity: 40, photo: 'dx-salon-1' },
];

export default function Duplex() {
  const { t, p } = useLocale();
  const d = t.duplex;
  const v = t.venue;
  const abs = (frPath: string) => `https://osmoz-space.com${p(frPath)}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'Le Duplex Haussmannien OSMOZ',
    description: d.jsonLd.description,
    url: abs('/spaces/duplex-osmoz'),
    image: 'https://osmoz-space.com/images/Duplex%20Haussmannien/1%20Salon%20Normal%203.jpg',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '146 rue Montmartre',
      addressLocality: 'Paris',
      postalCode: '75002',
      addressRegion: 'Île-de-France',
      addressCountry: 'FR',
    },
    geo: { '@type': 'GeoCoordinates', latitude: 48.8672, longitude: 2.3456 },
    maximumAttendeeCapacity: 40,
    amenityFeature: d.jsonLd.amenities.map((name) => ({ '@type': 'LocationFeatureSpecification', name, value: true })),
    offers: [
      { '@type': 'Offer', ...d.jsonLd.offers[0], price: '1499', priceCurrency: 'EUR' },
      { '@type': 'Offer', ...d.jsonLd.offers[1], price: '2499', priceCurrency: 'EUR' },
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

  const duplexBreadcrumbFaqLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: v.jsonLd.home, item: abs('/') },
          { '@type': 'ListItem', position: 2, name: v.jsonLd.spaces, item: abs('/spaces') },
          { '@type': 'ListItem', position: 3, name: d.jsonLd.breadcrumb, item: abs('/spaces/duplex-osmoz') },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: d.jsonLd.faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
    ],
  };

  const autre = (o: { title: string; location: string; surface: string; capacity: string }, link: string) => ({ title: o.title, infos: `${o.location} · ${o.surface} · ${o.capacity}`, link });
  const data: VenueData = {
    id: 'duplex',
    booking: '/reservation?space=duplex',
    name: d.name,
    location: d.location,
    pills: d.pills,
    hero: { name: 'dx-salon-1', alt: d.heroAlt },
    intro: { ...d.intro, photo: 'dx-ambiance', alt: d.gallery[6].alt },
    photos: GALERIE.map((x) => ({ name: x.name, label: d.rooms[x.room], alt: x.n ? `${d.rooms[x.room]} ${d.view} ${x.n}` : d.rooms[x.room] })),
    configurations: d.configurations.map((c, i) => ({
      ...c,
      ...CONFIGURATIONS[i],
      alt: `${d.configurationAltBefore}${c.label}${d.configurationAltAfter}`,
    })),
    facts: d.stats,
    amenities: d.amenities,
    onDemand: d.amenitiesOnDemand,
    amenitiesPhoto: { name: 'dx-cuisine-2', ...d.gallery[1] },
    kickers: { configurations: d.configurationsKicker, amenities: d.amenitiesKicker },
    plans: {
      ...d.plan,
      items: [
        { name: 'plan-duplex-rdc', label: d.plan.floors[0], alt: `${d.plan.alt} – ${d.plan.floors[0]}` },
        { name: 'plan-duplex-etage', label: d.plan.floors[1], alt: `${d.plan.alt} – ${d.plan.floors[1]}` },
      ],
      url3d: 'https://claude.ai/artifact/BbogfnojDCtpwvpK3qoFf4#duplex',
    },
    brochure: '/plaquettes/duplex-osmoz.pdf',
    price: d.price,
    tarifs: d.tarifs,
    pricingNote: d.pricingNote,
    platforms: [
      { name: 'Kactus', url: 'https://www.kactus.com/fr/lieux/duplex-osmoz' },
      { name: 'Officeriders', url: 'https://www.officeriders.com/fr/salles/duplex-osmoz' },
      { name: 'ABC Salles', url: 'https://www.abcsalles.com/lieu/duplex-osmoz' },
      { name: 'Naboo', url: 'https://www.naboo.app/explorer/houses/duplex-osmoz' },
      { name: 'Rejolt', url: 'https://www.rejolt.com' },
    ],
    access: {
      street: d.access.street,
      city: d.access.city,
      mapTitle: d.access.mapTitle,
      transit: d.access.transit.map((x) => ({ badge: 'M', station: x.station, detail: `(${d.access.lineLabel} ${x.line}) — ${x.time}` })),
      map: 'https://maps.google.com/maps?q=146+rue+Montmartre+75002+Paris&output=embed',
    },
    next: { ...autre(d.otherSpaces.loft, '/spaces/loft-osmoz'), photo: 'suite-loft' },
    others: [
      autre(d.otherSpaces.penthouse, '/spaces/penthouse-osmoz'),
      autre(d.otherSpaces.laPlace, '/spaces/la-place-osmoz'),
      autre(d.otherSpaces.bonneNouvelle, '/spaces/bonne-nouvelle-osmoz'),
    ],
  };

  return (
    <>
      <SEO route="duplex" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(duplexBreadcrumbFaqLd)}</script>
      </Helmet>
      <VenuePage d={data} />
    </>
  );
}
