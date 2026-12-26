import { Helmet } from 'react-helmet-async';
import SEO from '../components/SEO';
import { useLocale } from '../i18n/context';
import type { LieuPhoto } from './lieux/photos';
import { VenuePage, type VenueData } from './lieux/VenuePage';
import { FILM_MCM } from './realisations/projets';

// Galerie : les photos de la page d'origine, rangées par espace (ceux de la plaquette),
// dans leur ordre d'origine à l'intérieur de chaque espace.
type Room = 'rooftop' | 'bureau' | 'sejour' | 'sejourReunion' | 'sejourConference' | 'escalier' | 'sdb';
type Group = 'sejour' | 'reunion' | 'jardin' | 'petitSalon' | 'annexes';
const P = (name: LieuPhoto, room: Room, n: string, group: Group) => ({ name, room, n, group });
const GALERIE = [
  P('pt-sejour-4', 'sejour', '4', 'sejour'), P('pt-sejour-5', 'sejour', '5', 'sejour'), P('pt-sejour-6', 'sejour', '6', 'sejour'), P('pt-sejour-7', 'sejour', '7', 'sejour'), P('pt-sejour-8', 'sejour', '8', 'sejour'), P('pt-sejour-9', 'sejour', '9', 'sejour'), P('pt-sejour-10', 'sejour', '10', 'sejour'), P('pt-sejour-11', 'sejour', '11', 'sejour'), P('pt-sejour-11b', 'sejour', '11 bis', 'sejour'), P('pt-sejour-12', 'sejour', '12', 'sejour'), P('pt-sejour-13', 'sejour', '13', 'sejour'), P('pt-sejour-14', 'sejour', '14', 'sejour'), P('pt-sejour-15', 'sejour', '15', 'sejour'), P('pt-sejour-16', 'sejour', '16', 'sejour'), P('pt-sejour-17', 'sejour', '17', 'sejour'),
  P('pt-reunion-18', 'sejourReunion', '18', 'sejour'), P('pt-reunion-18b', 'sejourReunion', '18 bis', 'sejour'),
  P('pt-conf-19', 'sejourConference', '19', 'sejour'), P('pt-conf-19b', 'sejourConference', '19 bis', 'sejour'),
  P('pt-sejour-20', 'sejour', '20', 'sejour'),
  P('pt-bureau-3', 'bureau', '3', 'reunion'), P('pt-bureau-21', 'bureau', '21', 'reunion'), P('pt-bureau-22', 'bureau', '22', 'reunion'), P('pt-bureau-23', 'bureau', '23', 'reunion'), P('pt-bureau-24', 'bureau', '24', 'reunion'), P('pt-bureau-24b', 'bureau', '24 bis', 'reunion'), P('pt-bureau-25', 'bureau', '25', 'reunion'), P('pt-bureau-26', 'bureau', '26', 'reunion'), P('pt-bureau-26b', 'bureau', '26 bis', 'reunion'), P('pt-bureau-27', 'bureau', '27', 'reunion'), P('pt-bureau-27b', 'bureau', '27 bis', 'reunion'), P('pt-bureau-28', 'bureau', '28', 'reunion'),
  P('pt-rooftop-1', 'rooftop', '1', 'jardin'), P('pt-rooftop-2', 'rooftop', '2', 'jardin'), P('pt-rooftop-30', 'rooftop', '30', 'jardin'), P('pt-rooftop-31', 'rooftop', '31', 'jardin'), P('pt-rooftop-32', 'rooftop', '32', 'jardin'), P('pt-rooftop-33', 'rooftop', '33', 'jardin'), P('pt-rooftop-34', 'rooftop', '34', 'jardin'), P('pt-rooftop-35', 'rooftop', '35', 'jardin'), P('pt-rooftop-36', 'rooftop', '36', 'jardin'), P('pt-rooftop-37', 'rooftop', '37', 'jardin'), P('pt-rooftop-38', 'rooftop', '38', 'jardin'), P('pt-rooftop-39', 'rooftop', '39', 'jardin'), P('pt-rooftop-40', 'rooftop', '40', 'jardin'), P('pt-rooftop-41', 'rooftop', '41', 'jardin'), P('pt-rooftop-42', 'rooftop', '42', 'jardin'), P('pt-rooftop-43', 'rooftop', '43', 'jardin'), P('pt-rooftop-44', 'rooftop', '44', 'jardin'), P('pt-rooftop-45', 'rooftop', '45', 'jardin'), P('pt-rooftop-46', 'rooftop', '46', 'jardin'), P('pt-rooftop-47', 'rooftop', '47', 'jardin'), P('pt-rooftop-48', 'rooftop', '48', 'jardin'), P('pt-rooftop-49', 'rooftop', '49', 'jardin'),
  P('pt-escalier-29', 'escalier', '29', 'annexes'),
  P('pt-sdb-50', 'sdb', '50', 'annexes'),
] as const;
// Photos de la plaquette, absentes de la page d'origine : à la fin de leur groupe.
const PETIT_SALON: readonly LieuPhoto[] = ['pt-petit-1', 'pt-petit-2'];
const REFS: readonly LieuPhoto[] = [
  'pt-ref-01', 'pt-ref-02', 'pt-ref-03', 'pt-ref-04', 'pt-ref-05', 'pt-ref-06', 'pt-ref-07', 'pt-ref-08',
  'pt-ref-09', 'pt-ref-10', 'pt-ref-11', 'pt-ref-12', 'pt-ref-13', 'pt-ref-14', 'pt-ref-15', 'pt-ref-16',
];

export default function Penthouse() {
  const { t, p } = useLocale();
  const h = t.penthouse;
  const v = t.venue;
  const abs = (frPath: string) => `https://osmoz-space.com${p(frPath)}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'Le Penthouse OSMOZ',
    description: h.jsonLd.description,
    url: abs('/spaces/penthouse-osmoz'),
    image: 'https://osmoz-space.com/images/Penthouse/2%20-%20Salon.jpg',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '6-8 rue Jean Jaurès, Tour Cofonca',
      addressLocality: 'Puteaux',
      postalCode: '92800',
      addressRegion: 'Île-de-France',
      addressCountry: 'FR',
    },
    geo: { '@type': 'GeoCoordinates', latitude: 48.8924, longitude: 2.2384 },
    maximumAttendeeCapacity: 40,
    amenityFeature: h.jsonLd.amenities.map((name) => ({ '@type': 'LocationFeatureSpecification', name, value: true })),
    offers: ['1499', '2499', '1999', '2999'].map((price, i) => ({ '@type': 'Offer', ...h.jsonLd.offers[i], price, priceCurrency: 'EUR' })),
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

  const penthouseBreadcrumbFaqLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: v.jsonLd.home, item: abs('/') },
          { '@type': 'ListItem', position: 2, name: v.jsonLd.spaces, item: abs('/spaces') },
          { '@type': 'ListItem', position: 3, name: h.jsonLd.breadcrumb, item: abs('/spaces/penthouse-osmoz') },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: h.jsonLd.faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
    ],
  };

  const x = h.production;
  const vue = (o: (typeof GALERIE)[number]) => ({ name: o.name, label: x.groups[o.group], alt: `${h.lightboxPrefix}${h.rooms[o.room]} ${o.n}` });
  const groupe = (g: Group) => GALERIE.filter((o) => o.group === g).map(vue);
  const autre = (o: { title: string; location: string; surface: string; capacity: string }, link: string) => ({ title: o.title, infos: `${o.location} · ${o.surface} · ${o.capacity}`, link });
  const data: VenueData = {
    id: 'penthouse',
    booking: '/contact',
    contact: true,
    contactLabel: v.quote,
    name: h.name,
    badge: t.spaces.shootingOnly,
    location: h.location,
    pills: x.pills,
    hero: { name: 'pt-sejour-4', alt: h.heroAlt },
    intro: { quote: x.vision.title, text: x.vision.text, tags: x.usages, photo: 'pt-rooftop-1', alt: `${h.lightboxPrefix}${h.rooms.rooftop} 1` },
    photos: [
      ...groupe('sejour'),
      ...groupe('reunion'),
      ...groupe('jardin'),
      ...PETIT_SALON.map((name) => ({ name, label: x.groups.petitSalon, alt: `${h.lightboxPrefix}${x.groups.petitSalon}` })),
      ...groupe('annexes'),
    ],
    configurations: [],
    facts: x.facts,
    amenities: x.assets.items,
    amenitiesTitle: x.assets.title,
    onDemand: [],
    amenitiesPhoto: { name: 'pt-bureau-24', label: x.groups.reunion, alt: `${h.lightboxPrefix}${h.rooms.bureau} 24` },
    production: {
      refs: {
        title: x.refs.title,
        photos: REFS.map((name) => ({ name, label: '', alt: x.refs.alt })),
        film: { ...FILM_MCM, on: 'pt-ref-16', title: `${t.realisations.projects.mcm.name} – ${t.realisations.film}`, credit: t.realisations.projects.mcm.credit, link: { label: t.realisations.reel, url: FILM_MCM.reel } },
        link: { label: t.realisations.link, to: '/realisations' },
      },
      about: { ...x.about, photo: { name: 'pt-sejour-5', label: x.groups.sejour, alt: `${h.lightboxPrefix}${h.rooms.sejour} 5` } },
      extra: { title: x.extra.title, items: x.extra.items, photo: { name: 'pt-sous-sol', label: '', alt: x.extra.alt } },
    },
    plans: {
      kicker: x.plan.kicker,
      title: x.plan.title,
      enlarge: x.plan.enlarge,
      items: [
        { name: 'plan-penthouse', label: '', alt: x.plan.alt },
        { name: 'plan-ascenseurs', label: x.plan.lifts, alt: x.plan.liftsAlt },
      ],
      url3d: 'https://claude.ai/artifact/BbogfnojDCtpwvpK3qoFf4#penthouse',
    },
    brochure: '/plaquettes/penthouse-osmoz-production.pdf',
    tarifs: x.pricing.tarifs,
    pricingTitle: x.pricing.title,
    pricingNote: x.pricing.note,
    options: { title: x.pricing.optionsTitle, items: x.pricing.options },
    access: {
      ...h.access,
      map: 'https://maps.google.com/maps?q=Tour+Cofonca+6+rue+Jean+Jaures+92800+Puteaux&output=embed',
    },
    next: { ...autre(h.otherSpaces.laPlace, '/spaces/la-place-osmoz'), photo: 'lp-s10' },
    others: [
      autre(h.otherSpaces.bonneNouvelle, '/spaces/bonne-nouvelle-osmoz'),
      autre(h.otherSpaces.duplex, '/spaces/duplex-osmoz'),
      autre(h.otherSpaces.loft, '/spaces/loft-osmoz'),
    ],
  };

  return (
    <>
      <SEO route="penthouse" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(penthouseBreadcrumbFaqLd)}</script>
      </Helmet>
      <VenuePage d={data} />
    </>
  );
}
