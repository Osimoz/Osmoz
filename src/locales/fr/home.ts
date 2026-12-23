// Page d'accueil (src/pages/HomeV2.tsx). Les images, liens et icônes restent
// dans la page ; ici uniquement le texte.
export const home = {
  menu: {
    open: 'Menu',
    close: 'Fermer',
  },
  photos: {
    newsletter: 'Une personne lit le journal « Actualité OSMOZ »',
    garden: 'Le jardin du Penthouse et la vue sur Paris',
  },
  logos: {
    kicker: 'Ils nous font confiance',
  },
  hero: {
    title: 'Vos lieux. Votre journée.',
    cta: 'Voir les disponibilités',
    book: 'Réserver votre journée',
  },
  spacesSection: {
    kicker: 'Nos espaces',
    subtitle: 'Privatisation exclusive à la journée pour vos équipes.',
    view: "Voir l'espace",
    newBadge: 'Nouveau',
    discover: 'Découvrir les espaces',
    discoverAll: 'Découvrir tous les espaces',
  },
  spaces: {
    duplex: {
      tag: 'Montmartre · Paris 2e',
      title: 'Le Duplex',
      stats: '300 m² · 40 personnes',
      pills: ['Réunion', 'Conférence', 'Cocktail', 'Séminaire'],
      alt: 'Le Duplex Haussmannien OSMOZ – salon moulures parquet Paris 2e',
    },
    bonneNouvelle: {
      tag: 'Bonne Nouvelle · Paris',
      title: 'Bonne Nouvelle',
      stats: '100 m² · 30 personnes',
      pills: ['Réunion', 'Workshop', 'Cocktail'],
      alt: 'Salon principal de l’espace Bonne Nouvelle OSMOZ',
    },
    laPlace: {
      tag: 'Le Marais · Paris 4e',
      title: 'La Place',
      stats: '160 m² · 60 personnes assises',
      pills: ['Réunion', 'Plénière', 'Atelier', 'Cocktail'],
      alt: 'La Place OSMOZ – le salon, place des Vosges',
    },
  },
  moments: {
    kicker: 'Pour quels moments',
    items: [
      {
        title: 'Journées de travail & séminaires',
        text: 'Sortir du bureau pour mieux se retrouver. Des lieux vivants et chaleureux, entièrement équipés, pour travailler autrement et faire émerger de nouvelles idées.',
      },
      {
        title: 'Ateliers & workshops',
        text: "Des espaces qui s'adaptent à vos façons de travailler, de créer et de collaborer. Chaque configuration est pensée en amont, selon vos besoins.",
      },
      {
        title: 'Déjeuners, dîners & cocktails',
        text: "L'art de recevoir, comme à la maison. Des chefs privés et des traiteurs soigneusement sélectionnés pour des moments de partage autour de grandes tables ou en format buffet.",
      },
      {
        title: 'Showrooms & productions',
        text: 'Des lieux modulables pour vos présentations de collections, shootings photo et tournages publicitaires. Des intérieurs singuliers qui offrent un véritable décor à vos projets créatifs.',
      },
    ],
  },
  ctaBand: {
    // Deux lignes qui glissent l'une sur l'autre au défilement.
    title: ['Votre prochaine journée', "d'équipe commence ici."],
    subtitle: 'Disponibilités, devis et confirmation en moins de 24h.',
    cta: 'Voir les disponibilités',
  },
  how: {
    kicker: 'Simple & rapide',
    title: 'Comment ça marche ?',
  },
  steps: [
    {
      number: '01',
      title: 'Choisissez votre espace',
      description: 'Parcourez nos lieux à Paris et trouvez celui qui correspond à votre équipe et à votre format.',
    },
    {
      number: '02',
      title: 'Envoyez votre demande',
      description: 'Quelques lignes suffisent. Nous revenons vers vous sous quelques heures avec les disponibilités et un devis.',
    },
    {
      number: '03',
      title: 'Profitez de votre journée',
      description: 'Vous arrivez, on a tout préparé. Échangez, créez, formez-vous, célébrez.',
    },
  ],
  finalCta: {
    kicker: 'OSMOZ',
    title: 'Prêt à sortir du bureau ?',
    cta: 'Réserver un espace',
  },
  // Données structurées (LocalBusiness + FAQPage) : même langue que la page.
  jsonLd: {
    description: "OSMOZ propose des espaces privatisables à Paris et La Défense pour les entreprises : Le Loft, Le Duplex Haussmannien, Le Penthouse, Bonne Nouvelle, appartement haussmannien de 100 m² pouvant accueillir jusqu'à 30 personnes, et La Place, 160 m² sous verrière sur la place des Vosges, jusqu'à 80 personnes.",
    paymentAccepted: 'Virement bancaire, Carte bancaire',
    offers: {
      loft: "Espace privatif 110m², Place des Vosges, Paris 3e. Jusqu'à 25 personnes.",
      duplex: "Appartement haussmannien 300m², Paris 2e. Jusqu'à 40 personnes.",
      penthouse: "Penthouse 150m² + jardin 150m², La Défense. Jusqu'à 40 personnes.",
      bonneNouvelle: 'Appartement haussmannien de 100 m² au 20 boulevard Poissonnière, Paris 9e. Jusqu’à 30 personnes.',
      laPlace: 'Lieu de 160 m² sous verrière au 3 place des Vosges, Paris 4e. Jusqu’à 60 personnes assises, 80 en cocktail.',
    },
    faq: [
      {
        question: "Qu'est-ce qu'OSMOZ ?",
        answer: "OSMOZ est une société parisienne spécialisée dans la location d'espaces privatifs authentiques exclusivement pour les entreprises. Nos lieux : Le Loft au Marais, Le Duplex Haussmannien, le Penthouse à La Défense, Bonne Nouvelle, appartement haussmannien de 100 m² au 20 boulevard Poissonnière, Paris 9e, jusqu'à 30 personnes, et La Place, 160 m² sous verrière au 3 place des Vosges, Paris 4e, jusqu'à 80 personnes.",
      },
      {
        question: 'OSMOZ est-il ouvert aux particuliers ?',
        answer: "Non, OSMOZ loue ses espaces exclusivement aux entreprises. Nos lieux accueillent des séminaires, réunions de direction, workshops, cocktails et journées d'équipe.",
      },
      {
        question: 'Comment réserver un espace OSMOZ ?',
        answer: 'Envoyez-nous votre demande via le formulaire de contact sur osmoz-space.com. Nous revenons vers vous sous 24h avec les disponibilités et un devis personnalisé.',
      },
    ],
  },
};

export type HomeDictionary = typeof home;
