import { Helmet } from 'react-helmet-async';
import SEO from '../components/SEO';
import { useLocale } from '../i18n/context';
import type { LaPlaceDictionary } from '../locales/fr/laPlace';
import type { LieuPhoto } from './lieux/photos';
import { VenuePage, type VenueData } from './lieux/VenuePage';

type Room = keyof LaPlaceDictionary['rooms'];

// Les photos du lieu, avec la pièce ou le format qu'elles montrent. D'abord le
// lieu installé et vivant, la salle vide à la fin. Les « lp-g » viennent du
// dossier « Format grande réunion + Café d'accueil ».
const GALERIE: readonly (readonly [LieuPhoto, Room])[] = [
  ['lp-s10', 'salon'], ['lp-s05', 'salon'], ['lp-s11', 'salon'], ['lp-g09', 'salon'],
  ['lp-13', 'pleniere'], ['lp-14', 'pleniere'], ['lp-11', 'pleniere'], ['lp-12', 'pleniere'],
  ['lp-08', 'u'], ['lp-09', 'u'], ['lp-10', 'u'],
  ['lp-03', 'atelier'], ['lp-04', 'atelier'], ['lp-05', 'atelier'],
  ['lp-g05', 'grande'], ['lp-g04', 'grande'], ['lp-g11', 'grande'], ['lp-g12', 'grande'], ['lp-g14', 'grande'], ['lp-g06', 'grande'], ['lp-15', 'grande'], ['lp-16', 'grande'],
  ['lp-s15', 'verriere'], ['lp-s20', 'verriere'], ['lp-s29', 'verriere'],
  ['lp-g13', 'cafe'], ['lp-g07', 'cafe'], ['lp-g02', 'cafe'], ['lp-g03', 'cafe'], ['lp-g08', 'cafe'], ['lp-g10', 'cafe'], ['lp-g01', 'cafe'], ['lp-17', 'cafe'],
  ['lp-01', 'place'], ['lp-02', 'place'],
];

// Même ordre que t.laPlace.configurations.
const CONFIGURATIONS: readonly LieuPhoto[] = ['lp-13', 'lp-08', 'lp-03', 'lp-g05'];

export default function LaPlace() {
  const { t, p } = useLocale();
  const l = t.laPlace;
  const v = t.venue;
  const abs = (frPath: string) => `https://osmoz-space.com${p(frPath)}`;
  const vue = (name: LieuPhoto, room: Room) => ({ name, label: l.rooms[room], alt: l.altPrefix + l.rooms[room] });

  // ── structured data JSON-LD ──
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'La Place OSMOZ',
    description: l.jsonLd.description,
    url: abs('/spaces/la-place-osmoz'),
    image: 'https://osmoz-space.com/images/lieux/lp-s10-1600.webp',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '3 place des Vosges',
      addressLocality: 'Paris',
      postalCode: '75004',
      addressRegion: 'Île-de-France',
      addressCountry: 'FR',
    },
    maximumAttendeeCapacity: 80,
    amenityFeature: l.jsonLd.amenities.map((name) => ({ '@type': 'LocationFeatureSpecification', name, value: true })),
    offers: [
      { '@type': 'Offer', ...l.jsonLd.offers[0], price: '1000', priceCurrency: 'EUR' },
      { '@type': 'Offer', ...l.jsonLd.offers[1], price: '1800', priceCurrency: 'EUR' },
      { '@type': 'Offer', ...l.jsonLd.offers[2], price: '2000', priceCurrency: 'EUR' },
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
          { '@type': 'ListItem', position: 3, name: l.jsonLd.breadcrumb, item: abs('/spaces/la-place-osmoz') },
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

  const autre = (key: 'bonneNouvelle' | 'duplex' | 'loft' | 'penthouse') => {
    const o = l.otherSpaces[key];
    return { title: o.title, infos: `${o.location} · ${o.surface} · ${o.capacity}`, link: key === 'bonneNouvelle' ? '/spaces/bonne-nouvelle-osmoz' : `/spaces/${key}-osmoz` };
  };
  const d: VenueData = {
    id: 'laPlace',
    booking: '/reservation?space=laPlace',
    name: l.name,
    location: l.location,
    pills: l.pills,
    hero: { name: 'lp-s10', alt: l.heroAlt },
    intro: { ...l.intro, photo: 'lp-02', alt: l.altPrefix + l.rooms.place },
    photos: GALERIE.map(([name, room]) => vue(name, room)),
    configurations: l.configurations.map((c, i) => ({ ...c, photo: CONFIGURATIONS[i], alt: l.altPrefix + c.label })),
    facts: l.stats,
    amenities: l.amenities,
    onDemand: l.amenitiesOnDemand,
    amenitiesPhoto: vue('lp-g13', 'cafe'),
    plans: {
      ...l.plan,
      items: [{ name: 'plan-la-place', label: '', alt: l.plan.alt }],
      url3d: 'https://claude.ai/artifact/BbogfnojDCtpwvpK3qoFf4#la-place',
      tour: { label: l.tour, url: 'https://www.laplaceparis.com/visite-virtuelle' },
      site: { label: l.site, url: 'https://www.laplaceparis.com/' },
    },
    brochure: '/plaquettes/la-place-osmoz.pdf',
    price: l.price,
    tarifs: l.tarifs,
    access: {
      ...l.access,
      transit: l.access.transit.map((x) => ({ badge: 'M', ...x })),
      map: 'https://maps.google.com/maps?q=3+place+des+Vosges+75004+Paris&output=embed',
    },
    next: { ...autre('bonneNouvelle'), photo: 'suite-bonne-nouvelle' },
    others: [autre('duplex'), autre('loft'), autre('penthouse')],
  };

  return (
    <>
      <SEO route="laPlace" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbFaqLd)}</script>
      </Helmet>
      <VenuePage d={d} />
    </>
  );
}
