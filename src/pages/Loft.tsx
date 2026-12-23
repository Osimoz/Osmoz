import { Helmet } from 'react-helmet-async';
import SEO from '../components/SEO';
import { useLocale } from '../i18n/context';
import type { LieuPhoto } from './lieux/photos';
import { VenuePage, type VenueData } from './lieux/VenuePage';

// Galerie : les photos de l'annonce Kactus, dans l'ordre de leur numéro (lf-<numéro>) ;
// la pièce vient du nom du fichier. Les n° 01, 33 et 34 restent à fournir.
type Room = 'salon' | 'seminaire' | 'salleAManger' | 'cuisine' | 'accueil' | 'salonConference' | 'reunion' | 'salleDeBain';
const GALERIE: readonly (readonly [LieuPhoto, Room])[] = [
  ['lf-02', 'seminaire'], ['lf-03', 'salleAManger'], ['lf-04', 'cuisine'], ['lf-05', 'accueil'], ['lf-06', 'salonConference'], ['lf-07', 'salleAManger'],
  ['lf-08', 'salleAManger'], ['lf-09', 'salleAManger'], ['lf-10', 'salleAManger'], ['lf-11', 'salleAManger'], ['lf-12', 'salleAManger'], ['lf-13', 'salleAManger'],
  ['lf-14', 'seminaire'], ['lf-15', 'seminaire'], ['lf-16', 'seminaire'], ['lf-17', 'seminaire'], ['lf-18', 'seminaire'], ['lf-19', 'reunion'],
  ['lf-20', 'salon'], ['lf-21', 'salon'], ['lf-22', 'salon'], ['lf-23', 'cuisine'], ['lf-24', 'cuisine'], ['lf-25', 'cuisine'],
  ['lf-26', 'cuisine'], ['lf-27', 'cuisine'], ['lf-28', 'cuisine'], ['lf-29', 'salonConference'], ['lf-30', 'salonConference'], ['lf-31', 'salonConference'],
  ['lf-32', 'salonConference'], ['lf-35', 'salleDeBain'], ['lf-36', 'salleDeBain'], ['lf-37', 'salleDeBain'],
];

// Même ordre que t.loft.configurations.
const CONFIGURATIONS: readonly { capacity: number; photo: LieuPhoto }[] = [
  { capacity: 14, photo: 'lf-19' },
  { capacity: 20, photo: 'lf-14' },
  { capacity: 25, photo: 'lf-30' },
  { capacity: 25, photo: 'lf-20' },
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
  const vue = (name: LieuPhoto, room: Room) => ({ name, label: l.rooms[room], alt: `${l.configurationAlt} – ${l.rooms[room]}` });
  const data: VenueData = {
    id: 'loft',
    booking: '/reservation?space=loft',
    name: l.name,
    location: l.location,
    pills: l.pills,
    hero: { name: 'lf-21', alt: l.heroAlt },
    intro: { ...l.intro, photo: 'lf-02', alt: vue('lf-02', 'seminaire').alt },
    photos: GALERIE.map(([name, room]) => vue(name, room)),
    configurations: l.configurations.map((c, i) => ({
      ...c,
      capacity: CONFIGURATIONS[i].capacity,
      photo: CONFIGURATIONS[i].photo,
      alt: `${l.configurationAlt} – ${v.configurations.altPrefix} ${c.label}`,
    })),
    facts: l.stats,
    amenities: l.amenities,
    onDemand: l.amenitiesOnDemand,
    amenitiesPhoto: vue('lf-04', 'cuisine'),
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
