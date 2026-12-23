import type { LaPlaceDictionary } from '../fr/laPlace';

// Traduction fidèle de la plaquette française ; tarifs communiqués par OSMOZ.
export const laPlace: LaPlaceDictionary = {
  name: 'La Place',
  location: 'Le Marais · Paris 4th',
  heroAlt: 'La Place OSMOZ – the lounge, Place des Vosges',
  pills: ['160 m²', '60 people seated', '80 people for a cocktail party', 'From 1,000 € excl. VAT'],
  stats: { surface: '160 m²', people: '60 people seated · 80 people for a cocktail party', address: '3 place des Vosges, 75004 Paris' },
  price: '1,000 €',
  intro: {
    quote: 'Bright. Modular. In the heart of Paris.',
    text: 'In the very heart of Paris, on Place des Vosges, La Place is a unique 160 m² space, bathed in natural light and fully private for the day. Its large skylight and generous volumes make for a setting that is both professional and inspiring. Fully modular, the space adapts to each of your formats: plenary, U-shape meeting, breakout workshops or large meeting. A fitted kitchen, a sound system and a welcome coffee round off the space, for days that are as productive as they are convivial.',
    tags: ['Meeting', 'Plenary', 'Workshop', 'Cocktail party'],
  },
  rooms: {
    verriere: 'The skylight room',
    pleniere: 'Plenary layout',
    u: 'U-shape meeting',
    atelier: 'Workshop layout',
    grande: 'Large meeting layout',
    salon: 'The lounge',
    cafe: 'Welcome coffee',
    place: 'Place des Vosges',
  },
  altPrefix: 'La Place OSMOZ – ',
  configurations: [
    { label: 'Plenary layout', description: 'Conference, presentation, training.' },
    { label: 'U-shape meeting', description: 'Committees, team meetings, video conferences.' },
    { label: 'Workshop layout', description: 'Breakout groups, island tables, workshop.' },
    { label: 'Large meeting layout', description: 'Large U-shape, offsites, executive committees.' },
  ],
  amenities: ['Interactive screen', 'Video-conference screen', 'Video projector', 'Sound system', 'Flipchart', 'Fitted kitchen', 'Cloakroom', '2 toilets'],
  amenitiesOnDemand: ['Catering', 'Decoration', 'Entertainment', 'Security'],
  plan: {
    kicker: 'Floor plan',
    title: 'Floor plan of the space',
    alt: 'Floor plan of La Place OSMOZ: the skylight room, the lounge, the kitchen and the cloakroom',
    enlarge: 'Enlarge the floor plan',
  },
  tour: 'Take the virtual tour',
  site: 'Visit La Place’s website',
  tarifs: [
    { label: 'Half day', hours: '8:30am - 12pm  or  2pm - 6pm', price: 'From 1,000 €' },
    { label: 'Full day', hours: '8:30am - 6:30pm', price: 'From 1,800 €' },
    { label: 'After-work', hours: '6:30pm - 10pm', price: 'From 2,000 €' },
  ],
  access: {
    street: '3 place des Vosges',
    city: '75004 Paris',
    note: 'Entrance through the courtyard',
    transit: [
      { station: 'Chemin Vert', detail: '(line 8)' },
      { station: 'Bastille', detail: '(lines 1, 5, 8)' },
      { station: 'Saint-Paul', detail: '(line 1)' },
    ],
    mapTitle: 'Location of La Place OSMOZ',
  },
  otherSpaces: {
    bonneNouvelle: { title: 'Bonne Nouvelle', location: 'Bonne Nouvelle, Paris 9th', surface: '100 m²', capacity: '30 people' },
    duplex: { title: 'Le Duplex Haussmannien', location: 'Montmartre, Paris 2nd', surface: '300 m²', capacity: '40 people' },
    loft: { title: 'Le Loft', location: 'Marais, Paris 3rd', surface: '110 m²', capacity: '25 people' },
    penthouse: { title: 'Le Penthouse', location: 'La Défense, Puteaux', surface: '150 m²', capacity: '40 people' },
  },
  jsonLd: {
    description: 'In the very heart of Paris, on Place des Vosges, La Place is a unique 160 m² space, bathed in natural light and fully private for the day.',
    amenities: ['Interactive screen', 'Video-conference screen', 'Video projector', 'Sound system', 'Flipchart', 'Fitted kitchen', 'Cloakroom'],
    offers: [
      { name: 'Half day', description: 'Half-day private hire — 8:30am-12pm or 2pm-6pm, from 1,000 € excl. VAT depending on group size' },
      { name: 'Full day', description: 'Full-day private hire — 8:30am-6:30pm, from 1,800 € excl. VAT depending on group size' },
      { name: 'After-work', description: 'After-work private hire — 6:30pm-10pm, from 2,000 € excl. VAT depending on group size' },
    ],
    breadcrumb: 'La Place',
    faq: [
      { question: 'How many people can La Place OSMOZ host?', answer: 'La Place OSMOZ hosts up to 60 people seated and 80 people for a cocktail party over 160 m². The space is fully private for the day.' },
      { question: 'Where is La Place OSMOZ?', answer: 'La Place OSMOZ is at 3 place des Vosges, 75004 Paris, in Le Marais. The entrance is through the courtyard.' },
      { question: 'How much does it cost to hire La Place OSMOZ?', answer: 'La Place OSMOZ is available from 1,000 € excl. VAT for a half day, from 1,800 € excl. VAT for a full day and from 2,000 € excl. VAT for an after-work event, depending on group size. Tailored quote within 24 hours.' },
    ],
  },
};
