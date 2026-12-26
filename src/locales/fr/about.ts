// Page « Qui sommes-nous ? ». Les noms des lieux, dans les paragraphes, deviennent
// automatiquement des liens vers leurs fiches.
export const about = {
  kicker: "À propos",
  title: "Qui sommes-nous ?",
  caption: "Edouard, fondateur d'OSMOZ",
  photosLabel: "Les lieux et les équipes OSMOZ",
  // Une description par photo de la colonne, dans l'ordre de PHOTOS (QuiSommesNous.tsx).
  alts: [
    "Deux collaboratrices sur un canapé du Duplex Haussmannien",
    "Le salon et la cuisine du Loft",
    "La cuisine de Bonne Nouvelle",
    "Une équipe au travail autour d'une grande table",
    "La Place, sous ses poutres anciennes",
    "Table dressée pour un dîner au Duplex Haussmannien",
    "Trois personnes devant un ordinateur, au Duplex Haussmannien",
    "Le salon du Duplex Haussmannien et son escalier",
    "Le salon du Penthouse",
    "Le salon de Bonne Nouvelle, vu depuis la porte",
  ],
  edouardAlt: "Edouard, fondateur d'OSMOZ, assis dans le salon du Duplex Haussmannien",
  // Le texte d'Emma, mot pour mot (2026-12-26) : ne pas le réécrire.
  paragraphs: [
    "OSMOZ, c'est d'abord l'idée d'Edouard, née d'une conviction simple et d'une observation du quotidien : les liens que l'on tisse entre collègues au bureau ne sont pas les mêmes que ceux que l'on crée en dehors.",
    "L'environnement de travail, son rythme et la pression qui l'accompagne parfois (ou souvent) façonnent nos échanges, jusqu'à finir par les formater. C'est de cette réflexion qu'est née l'envie d'imaginer des lieux singuliers, propices à une autre manière de se retrouver.",
    "Après quatre années en tant que CFO chez OfficeRiders, durant lesquelles il observe les entreprises délaisser progressivement les salles de réunion traditionnelles au profit de lieux plus inspirants et conviviaux, Edouard décide de se lancer.",
    "En juin 2024, il ouvre son premier espace, Le Loft, au cœur du Marais. Il le pense, le rénove et l'aménage presque entièrement lui-même. Le 17 juin, lorsqu'il accueille ses premiers clients, il vient tout juste de terminer de monter le dernier meuble, après y avoir passé la nuit. Une anecdote qui en dit long sur son implication et sa manière d'entreprendre : lorsqu'il s'agit de ses clients, Edouard ne compte ni ses heures ni son énergie.",
    "En septembre 2025, l'aventure se poursuit avec l'ouverture du Duplex, rue Montmartre, rapidement suivie de celle du Penthouse, avec sa vue imprenable sur Paris. Fin 2026, Bonne Nouvelle vient à son tour rejoindre la collection OSMOZ.",
    "Quatre lieux, quatre identités, mais une même philosophie. Des espaces qui, à première vue, n'ont pas grand-chose à voir avec des bureaux. Des intérieurs chaleureux, authentiques et vivants, dans lesquels on se sent naturellement bien. Pensés pour accueillir les entreprises autrement, ils se prêtent aux séminaires, workshops, journées de travail, réunions confidentielles et moments de convivialité, le temps d'une matinée, d'une journée ou d'une soirée.",
    "L'idée n'est pas de fuir le travail, mais de changer de cadre pour donner une autre dimension aux échanges. De créer les conditions pour que les conversations soient plus spontanées, les idées plus libres et que les équipes puissent se découvrir autrement que derrière un écran ou autour d'une table de réunion trop formelle.",
  ],
  closing: ["Sortir du bureau pour mieux se retrouver.", "C'est tout l'esprit d'OSMOZ."],
  cta: "Découvrir les espaces",
};

export type AboutDictionary = typeof about;
