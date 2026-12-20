import { Helmet } from 'react-helmet-async';
import SEO from '../components/SEO';
import { useLocale } from '../i18n/context';
import type { LieuPhoto } from './lieux/photos';
import { VenuePage, type VenueData } from './lieux/VenuePage';

// Galerie : les 14 images de la page d'origine, dans le même ordre que t.loft.gallery.
const GALERIE: readonly LieuPhoto[] = [
  'lf-g01', 'lf-g02', 'lf-g03', 'lf-g04', 'lf-g05', 'lf-g06', 'lf-g07',
  'lf-g08', 'lf-g09', 'lf-g10', 'lf-g11', 'lf-g12', 'lf-g13', 'lf-g14',
];

// Même ordre que t.loft.configurations ; `image` : rang dans la galerie.
const CONFIGURATIONS: readonly { capacity: number; image: number }[] = [
  { capacity: 14, image: 1 },
  { capacity: 20, image: 7 },
  { capacity: 25, image: 4 },
  { capacity: 25, image: 9 },
];

export default function Loft() {
  const { t, p } = useLocale();
  const l = t.loft;
  const v = t.venue;
  const abs = (frPath: string) => `https://osmoz-space.com${p(frPath)}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'Le Loft OSMOZ',
    description: l.jsonLd.description,
    url: abs('/spaces/loft-osmoz'),
    image: 'https://osmoz-space.com/images/Loft/2%20Salon%20pleiniere%202.jpg',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '10 rue Roger Verlomme',
      addressLocality: 'Paris',
      postalCode: '75003',
      addressRegion: 'Île-de-France',
      addressCountry: 'FR',
    },
    geo: { '@type': 'GeoCoordinates', latitude: 48.8566, longitude: 2.3630 },
    maximumAttendeeCapacity: 25,
    amenityFeature: l.jsonLd.amenities.map((name) => ({ '@type': 'LocationFeatureSpecification', name, value: true })),
    offers: [
      { '@type': 'Offer', ...l.jsonLd.offers[0], price: '649', priceCurrency: 'EUR' },
      { '@type': 'Offer', ...l.jsonLd.offers[1], price: '999', priceCurrency: 'EUR' },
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

  const loftBreadcrumbFaqLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: v.jsonLd.home, item: abs('/') },
          { '@type': 'ListItem', position: 2, name: v.jsonLd.spaces, item: abs('/spaces') },
          { '@type': 'ListItem', position: 3, name: l.jsonLd.breadcrumb, item: abs('/spaces/loft-osmoz') },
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

  const autre = (o: { title: string; location: string; surface: string; capacity: string }, link: string) => ({ title: o.title, infos: `${o.location} · ${o.surface} · ${o.capacity}`, link });
  const data: VenueData = {
    id: 'loft',
    booking: '/reservation?space=loft',
    name: l.name,
    location: l.location,
    pills: l.pills,
    hero: { name: 'lf-g01', alt: l.heroAlt },
    intro: { ...l.intro, photo: 'lf-g02', alt: l.gallery[1].alt },
    photos: GALERIE.map((name, i) => ({ name, ...l.gallery[i] })),
    configurations: l.configurations.map((c, i) => ({
      ...c,
      capacity: CONFIGURATIONS[i].capacity,
      photo: GALERIE[CONFIGURATIONS[i].image],
      alt: `${l.configurationAlt} – ${v.configurations.altPrefix} ${c.label}`,
    })),
    facts: l.stats,
    amenities: l.amenities,
    onDemand: l.amenitiesOnDemand,
    amenitiesPhoto: { name: 'lf-g04', ...l.gallery[3] },
    plans: {
      ...l.plan,
      items: [{ name: 'plan-loft', label: '', alt: l.plan.alt }],
      url3d: 'https://claude.ai/artifact/BbogfnojDCtpwvpK3qoFf4#loft',
    },
    brochure: '/plaquettes/loft-osmoz.pdf',
    price: l.price,
    tarifs: l.tarifs,
    platforms: [
      { name: 'Kactus', url: 'https://www.kactus.com/fr/lieux/loft-osmoz-place-des-vosges' },
      { name: 'Officeriders', url: 'https://www.officeriders.com/fr/salles/loft-lumineux-moderne-industriel?category=meeting' },
      { name: 'ABC Salles', url: 'https://www.abcsalles.com/lieu/loft-osmoz' },
      { name: 'Naboo', url: 'https://www.naboo.app/explorer/houses/loft-osmoz' },
      { name: 'Giggster', url: 'https://giggster.com/listing-preview/loft-osmoz-meeting-room-and-showroom-in-marais' },
      { name: 'Peerspace', url: 'https://www.peerspace.com/fr/pages/listings/67223aec8687373c1c672007' },
    ],
    access: {
      ...l.access,
      transit: l.access.transit.map((x) => ({ badge: 'M', ...x })),
      map: 'https://maps.google.com/maps?q=10+rue+Roger+Verlomme+75003+Paris&output=embed',
    },
    next: { ...autre(l.otherSpaces.penthouse, '/spaces/penthouse-osmoz'), photo: 'suite-penthouse' },
    others: [
      autre(l.otherSpaces.laPlace, '/spaces/la-place-osmoz'),
      autre(l.otherSpaces.bonneNouvelle, '/spaces/bonne-nouvelle-osmoz'),
      autre(l.otherSpaces.duplex, '/spaces/duplex-osmoz'),
    ],
  };

  return (
    <>
      <SEO route="loft" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(loftBreadcrumbFaqLd)}</script>
      </Helmet>
      <VenuePage d={data} />
    </>
  );
}
