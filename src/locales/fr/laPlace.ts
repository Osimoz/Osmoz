// Page /spaces/la-place-osmoz (src/pages/LaPlace.tsx). Textes repris tels quels
// de la plaquette « La Place OSMOZ – Séminaires ». Ce que la plaquette ne dit
// pas (capacité par format) n'est pas affiché. Les tarifs, la surface (160 m²)
// et les stations de métro sont ceux communiqués par OSMOZ.
export const laPlace = {
  name: 'La Place',
  location: 'Le Marais · Paris 4e',
  heroAlt: 'La Place OSMOZ – le salon, place des Vosges',
  pills: ['160 m²', '60 personnes assises', '80 personnes en cocktail', 'À partir de 1 000€ HT'],
  stats: { surface: '160 m²', people: '60 personnes assises · 80 personnes en cocktail', address: '3 place des Vosges, 75004 Paris' },
  price: '1 000€',
  intro: {
    quote: 'Lumineux. Modulable. Au cœur de Paris.',
    text: 'Située en plein cœur de Paris, sur la place des Vosges, La Place est un lieu unique de 160 m², baigné de lumière naturelle et entièrement privatisé pour la journée. Sa grande verrière zénithale et ses volumes généreux offrent un cadre à la fois professionnel et inspirant. Entièrement modulable, l’espace s’adapte à chacun de vos formats : plénière, réunion en U, ateliers en sous-groupes ou grande réunion. Une cuisine équipée, une sonorisation et un accueil café complètent le lieu pour des journées aussi efficaces que conviviales.',
    tags: ['Réunion', 'Plénière', 'Atelier', 'Cocktail'],
  },
  // Libellés des photos (mêmes mots que la plaquette).
  rooms: {
    verriere: 'La salle sous verrière',
    pleniere: 'Format plénière',
    u: 'Réunion en U',
    atelier: 'Format atelier',
    grande: 'Format grande réunion',
    salon: 'Le salon',
    cafe: 'L’accueil café',
    place: 'Place des Vosges',
  },
  altPrefix: 'La Place OSMOZ – ',
  configurations: [
    { label: 'Format plénière', description: 'Conférence, présentation, formation.' },
    { label: 'Réunion en U', description: 'Comités, réunions d’équipe, visioconférence.' },
    { label: 'Format atelier', description: 'Travail en sous-groupes, tables en îlots, workshop.' },
    { label: 'Format grande réunion', description: 'Grand U, séminaires, comités de direction.' },
  ],
  amenities: ['Écran interactif', 'Écran de visioconférence', 'Vidéoprojecteur', 'Sonorisation', 'Paperboard', 'Cuisine équipée', 'Vestiaire', '2 sanitaires'],
  amenitiesOnDemand: ['Traiteur', 'Décoration', 'Animation', 'Sécurité'],
  plan: {
    kicker: 'Plan',
    title: "Plan de l'espace",
    alt: 'Plan de La Place OSMOZ : la salle sous verrière, le salon, la cuisine et le vestiaire',
    enlarge: 'Agrandir le plan',
  },
  tour: 'Faire la visite virtuelle',
  site: 'Voir le site de La Place',
  tarifs: [
    { label: 'Demi-journée', hours: '08h30 - 12h  ou  14h - 18h', price: 'À partir de 1 000€' },
    { label: 'Journée', hours: '08h30 - 18h30', price: 'À partir de 1 800€' },
    { label: 'Afterwork', hours: '18h30 - 22h', price: 'À partir de 2 000€' },
  ],
  access: {
    street: '3 place des Vosges',
    city: '75004 Paris',
    note: 'Entrée sur cour',
    transit: [
      { station: 'Chemin Vert', detail: '(ligne 8)' },
      { station: 'Bastille', detail: '(lignes 1, 5, 8)' },
      { station: 'Saint-Paul', detail: '(ligne 1)' },
    ],
    mapTitle: 'Localisation La Place OSMOZ',
  },
  otherSpaces: {
    bonneNouvelle: { title: 'Bonne Nouvelle', location: 'Bonne Nouvelle, Paris 9e', surface: '100 m²', capacity: '30 pers.' },
    duplex: { title: 'Le Duplex Haussmannien', location: 'Montmartre, Paris 2e', surface: '300 m²', capacity: '40 pers.' },
    loft: { title: 'Le Loft', location: 'Marais, Paris 3e', surface: '110 m²', capacity: '25 pers.' },
    penthouse: { title: 'Le Penthouse', location: 'La Défense, Puteaux', surface: '150 m²', capacity: '40 pers.' },
  },
  jsonLd: {
    description: 'Située en plein cœur de Paris, sur la place des Vosges, La Place est un lieu unique de 160 m², baigné de lumière naturelle et entièrement privatisé pour la journée.',
    amenities: ['Écran interactif', 'Écran de visioconférence', 'Vidéoprojecteur', 'Sonorisation', 'Paperboard', 'Cuisine équipée', 'Vestiaire'],
    offers: [
      { name: 'Demi-journée', description: 'Privatisation demi-journée — 08h30-12h ou 14h-18h, à partir de 1 000 € HT selon le nombre de personnes' },
      { name: 'Journée complète', description: 'Privatisation journée complète — 08h30-18h30, à partir de 1 800 € HT selon le nombre de personnes' },
      { name: 'Afterwork', description: 'Privatisation afterwork — 18h30-22h, à partir de 2 000 € HT selon le nombre de personnes' },
    ],
    breadcrumb: 'La Place',
    faq: [
      { question: 'Combien de personnes peut accueillir La Place OSMOZ ?', answer: 'La Place OSMOZ accueille jusqu’à 60 personnes assises et 80 personnes en cocktail sur 160 m². Le lieu est entièrement privatisé pour la journée.' },
      { question: 'Où se trouve La Place OSMOZ ?', answer: 'La Place OSMOZ est située au 3 place des Vosges, 75004 Paris, dans le Marais. L’entrée se fait sur cour.' },
      { question: 'Quel est le tarif de location de La Place OSMOZ ?', answer: 'La Place OSMOZ est disponible à partir de 1 000€ HT la demi-journée, à partir de 1 800€ HT la journée complète et à partir de 2 000€ HT l’afterwork, selon le nombre de personnes. Devis personnalisé sous 24h.' },
    ],
  },
};

export type LaPlaceDictionary = typeof laPlace;
