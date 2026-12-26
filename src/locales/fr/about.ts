// Page « Qui sommes-nous ? ». Les paragraphes sont affichés tels quels ; les
// noms des lieux y deviennent automatiquement des liens vers leurs fiches.
export const about = {
  kicker: 'À propos',
  title: 'Qui sommes-nous ?',
  caption: 'Edouard, fondateur d’OSMOZ',
  photosLabel: 'Les lieux et les équipes OSMOZ',
  alts: [
    'Deux collaboratrices sur un canapé du Duplex Haussmannien',
    'Une équipe au travail autour d’une grande table',
    'Trois personnes devant un ordinateur, au Duplex Haussmannien',
    'Table dressée pour un dîner au Duplex Haussmannien',
    'La cuisine de Bonne Nouvelle',
    'Le salon du Penthouse',
  ],
  edouardAlt: 'Edouard, fondateur d’OSMOZ, assis dans le salon du Duplex Haussmannien',
  // TEXTE EN ATTENTE : à remplacer par le texte d'Emma, mot pour mot.
  paragraphs: [
    '[Texte à venir : premier paragraphe du texte « Qui sommes-nous ? ».]',
    '[Texte à venir : deuxième paragraphe.]',
    '[Texte à venir : troisième paragraphe, par exemple avec les noms des lieux : Le Loft, Le Duplex Haussmannien, Le Penthouse, Bonne Nouvelle, La Place.]',
  ],
  closing: ['Sortir du bureau pour mieux se retrouver.', 'C’est tout l’esprit d’OSMOZ.'],
  cta: 'Découvrir les espaces',
};

export type AboutDictionary = typeof about;
