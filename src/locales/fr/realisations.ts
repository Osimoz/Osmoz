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
    // En attente des photos originales : le projet est prévu mais masqué (voir projets.ts).
    hube: { name: 'Hube Magazine', where: 'Le Penthouse', credit: '', text: '' },
    paul: { name: '« Paul », série Prime Video', where: 'Le Duplex · Tournage', credit: '', text: '' },
    // Le titre du projet sera donné plus tard : seuls le lieu et le crédit s'affichent.
    judor: { name: '', where: 'Le Duplex · Tournage', credit: '', text: '' },
  },
  venues: 'Les lieux de ces projets',
  link: 'Voir les réalisations',
};

export type RealisationsDictionary = typeof realisations;
