import type { RealisationsDictionary } from '../fr/realisations';

// Page /en/projects (src/pages/Realisations.tsx): a showcase of the projects hosted in our venues.
export const realisations: RealisationsDictionary = {
  kicker: 'Showroom and production',
  intro: 'Showrooms, photo shoots, filming, campaigns, lookbooks… Our spaces adapt to every production, with sets ready to shoot.',
  see: 'View the project',
  film: 'Watch the film',
  reel: 'Watch the reel on Instagram',
  image: 'image',
  // name : nom du projet ; where : lieu OSMOZ ; credit : crédit ; text : présentation (vide = rien n'est affiché).
  projects: {
    margiela: { name: 'Maison Margiela', where: 'Le Penthouse · Photo shoot', credit: '', text: '' },
    mcm: { name: 'MCM', where: 'Le Penthouse · Brand production', credit: '“The MCM’s – Domestic Geometry”, a film by Lucio Castro, shot at the OSMOZ Penthouse.', text: '' },
    hube: { name: 'Hube Magazine', where: 'Le Penthouse · Photo shoot', credit: '', text: '' },
    paul: { name: '“Paul”, a Prime Video series', where: 'Le Duplex · Filming', credit: '', text: '' },
  },
  venue: 'See the venue',
  venues: 'The venues behind these projects',
  link: 'See our projects',
};
