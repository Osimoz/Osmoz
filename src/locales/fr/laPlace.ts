// Page /spaces/la-place-osmoz (src/pages/LaPlace.tsx). Textes repris tels quels
// de la plaquette « La Place OSMOZ – Séminaires ». Ce que la plaquette ne dit
// pas (tarifs, stations de métro, capacité par format) n'est pas affiché.
export const laPlace = {
  name: 'La Place',
  location: 'Le Marais · Paris 4e',
  heroAlt: 'La Place OSMOZ – la salle sous verrière, place des Vosges',
  pills: ['155 m²', '60 personnes assises', '80 personnes en cocktail'],
  stats: { surface: '155 m²', people: '60 personnes assises · 80 personnes en cocktail', address: '3 place des Vosges, 75004 Paris' },
  intro: {
    quote: 'Lumineux. Modulable. Au cœur de Paris.',
    text: 'Située en plein cœur de Paris, sur la place des Vosges, La Place est un lieu unique de 155 m², baigné de lumière naturelle et entièrement privatisé pour la journée. Sa grande verrière zénithale et ses volumes généreux offrent un cadre à la fois professionnel et inspirant. Entièrement modulable, l’espace s’adapte à chacun de vos formats : plénière, réunion en U, ateliers en sous-groupes ou grande réunion. Une cuisine équipée, une sonorisation et un accueil café complètent le lieu pour des journées aussi efficaces que conviviales.',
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
  access: {
    street: '3 place des Vosges',
    city: '75004 Paris',
    note: 'Entrée sur cour',
    mapTitle: 'Localisation La Place OSMOZ',
  },
  otherSpaces: {
    bonneNouvelle: { title: 'Bonne Nouvelle', location: 'Bonne Nouvelle, Paris 9e', surface: '100 m²', capacity: '30 pers.' },
    duplex: { title: 'Le Duplex Haussmannien', location: 'Montmartre, Paris 2e', surface: '300 m²', capacity: '40 pers.' },
    loft: { title: 'Le Loft', location: 'Marais, Paris 3e', surface: '110 m²', capacity: '25 pers.' },
    penthouse: { title: 'Le Penthouse', location: 'La Défense, Puteaux', surface: '150 m²', capacity: '40 pers.' },
  },
  jsonLd: {
    description: 'Située en plein cœur de Paris, sur la place des Vosges, La Place est un lieu unique de 155 m², baigné de lumière naturelle et entièrement privatisé pour la journée.',
    amenities: ['Écran interactif', 'Écran de visioconférence', 'Vidéoprojecteur', 'Sonorisation', 'Paperboard', 'Cuisine équipée', 'Vestiaire'],
    breadcrumb: 'La Place',
  },
};

export type LaPlaceDictionary = typeof laPlace;
