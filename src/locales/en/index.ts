import type { Dictionary } from '../fr';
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

export const en: Dictionary = {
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
  brand: {
    motto: 'Out of office. Into OSMOZ.',
  },
  lang: {
    fr: 'FR',
    en: 'EN',
    label: 'Site language',
    // Shown on the French pages, to visitors who may prefer English.
    name: 'English',
    banner: {
      text: 'This website is also available in English.',
      cta: 'Switch to English',
      close: 'Close',
    },
  },
  nav: {
    home: 'Home',
    spaces: 'Spaces',
    experience: 'Experience',
    realisations: 'Projects',
    articles: 'Articles',
    about: 'About',
    whoWeAre: 'About us',
    commitments: 'Our commitments',
    faq: 'FAQ',
    contact: 'Contact',
    book: 'Book',
    bookSpace: 'Book a space',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
  },
  footer: {
    rights: 'All rights reserved.',
    spaces: 'Our spaces',
    contact: 'Contact',
    faq: 'FAQ',
    csr: 'CSR',
    legal: 'Legal notice',
    privacy: 'Privacy policy',
  },
  errorBoundary: {
    title: 'Something went wrong',
    text: 'We’re sorry for the inconvenience. Please try again, or contact support if the problem persists.',
    home: 'Back to home',
  },
  notFound: {
    metaTitle: 'Page not found | OSMOZ',
    kicker: 'Error 404',
    title: 'This page does not exist or is no longer available.',
    home: 'Back to home',
    spaces: 'See our spaces',
  },
};
