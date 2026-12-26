// Page /realisations (src/pages/Realisations.tsx) : vitrine des projets accueillis dans nos lieux.
export const realisations = {
  kicker: 'Showroom et production',
  intro: 'Showrooms, shootings photo, tournages, campagnes, lookbooks… Nos espaces s’adaptent à chaque production, avec des décors prêts à tourner.',
  see: 'Voir le projet',
  film: 'Voir le film',
  reel: 'Voir le reel sur Instagram',
  image: 'image',
  // name : nom du projet ; where : lieu OSMOZ ; credit : crédit ; text : présentation (vide = rien n'est affiché).
  projects: {
    margiela: { name: 'Maison Margiela', where: 'Le Penthouse · Shooting', credit: '', text: '' },
    mcm: { name: 'MCM', where: 'Le Penthouse · Production de marque', credit: '« The MCM’s – Domestic Geometry », film de Lucio Castro, tourné au Penthouse OSMOZ.', text: '' },
    hube: { name: 'Hube Magazine', where: 'Le Penthouse · Shooting', credit: '', text: '' },
    paul: { name: '« Paul », série Prime Video', where: 'Le Duplex · Tournage', credit: '', text: '' },
  },
  venue: 'Voir le lieu',
  venues: 'Les lieux de ces projets',
  link: 'Voir les réalisations',
};

export type RealisationsDictionary = typeof realisations;
