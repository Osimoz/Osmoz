// Dictionnaire français = référence de structure. `en` est typé `Dictionary`,
// donc une clé manquante ou en trop en anglais est une erreur `tsc -b`.
// Un objet par composant / page ; les pages viennent s'ajouter ici au fur et
// à mesure de leur extraction.
import { home } from './home';
import { shared } from './shared';
import { spaces } from './spaces';
import { contact } from './contact';
import { reservation } from './reservation';
import { faq } from './faq';
import { rse } from './rse';
import { legal, privacy } from './legal';
import { venue } from './venue';
import { loft } from './loft';
import { duplex } from './duplex';
import { penthouse } from './penthouse';
import { bonneNouvelle } from './bonneNouvelle';
import { laPlace } from './laPlace';
import { realisations } from './realisations';
import { about } from './about';
import { experience } from './experience';
import { bonneNouvellePresentation } from './bonneNouvellePresentation';

export const fr = {
  home,
  shared,
  spaces,
  contact,
  reservation,
  faq,
  rse,
  legal,
  privacy,
  venue,
  loft,
  duplex,
  penthouse,
  bonneNouvelle,
  laPlace,
  realisations,
  about,
  experience,
  bonneNouvellePresentation,
  // Signature de marque : en anglais dans les deux langues, à deux endroits
  // seulement (hero de la home, pied de page).
  brand: {
    motto: 'Out of office. Into OSMOZ.',
  },
  lang: {
    fr: 'FR',
    en: 'EN',
    // Intitulé du sélecteur de langue, lu par les lecteurs d'écran.
    label: 'Langue du site',
    // Ce qui suit présente le français à ceux qui ne sont pas sur la version
    // française : nom de la langue dans les liens (pilule, pied de page) et
    // bandeau affiché sur les pages anglaises. D'où le français ici, et
    // l'anglais dans le dictionnaire anglais.
    name: 'Français',
    banner: {
      text: 'Ce site est aussi disponible en français.',
      cta: 'Passer en français',
      close: 'Fermer',
    },
  },
  nav: {
    home: 'Accueil',
    spaces: 'Espaces',
    experience: 'Expérience',
    realisations: 'Réalisations',
    articles: 'Articles',
    about: 'À propos',
    whoWeAre: 'Qui sommes-nous ?',
    commitments: 'Nos engagements',
    faq: 'FAQ',
    contact: 'Contact',
    book: 'Réserver',
    bookSpace: 'Réserver un espace',
    openMenu: 'Ouvrir le menu',
    closeMenu: 'Fermer le menu',
  },
  footer: {
    rights: 'Tous droits réservés.',
    spaces: 'Nos espaces',
    contact: 'Contact',
    faq: 'FAQ',
    csr: 'RSE',
    legal: 'Mentions légales',
    privacy: 'Politique de confidentialité',
  },
  errorBoundary: {
    title: 'Une erreur est survenue',
    text: 'Nous nous excusons pour la gêne occasionnée. Veuillez réessayer ou contacter le support si le problème persiste.',
    home: "Retour à l'accueil",
  },
  notFound: {
    metaTitle: 'Page introuvable | OSMOZ',
    kicker: 'Erreur 404',
    title: "Cette page n'existe pas ou n'est plus disponible.",
    home: "Retour à l'accueil",
    spaces: 'Voir nos espaces',
  },
};

export type Dictionary = typeof fr;
