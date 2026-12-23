// Page /experience (src/pages/Experience.tsx). Les images restent dans la page.
export const experience = {
  hero: {
    kicker: "L'expérience OSMOZ",
    titleLine1: 'Une journée qui compte,',
    titleEm: 'dans les moindres',
    titleLine3: 'détails.',
    text: 'De la première viennoiserie au dernier verre, chaque moment est pensé pour accompagner votre équipe tout au long de la journée.',
    ctaDiscover: "Découvrir l'expérience",
    ctaRequest: 'Faire une demande',
    scroll: 'Défiler',
    heroAlt: 'Deux invités, assiettes et fourchettes en main',
    foundersAlt: 'Les deux fondatrices de flou. en cuisine',
  },
  intro: {
    kicker: 'Notre approche',
    titleBefore: 'Un événement réussi se joue aussi ',
    titleEm: 'à table.',
    body: "Chez OSMOZ, l'expérience ne s'arrête pas à la porte de la salle. Nous avons sélectionné des partenaires culinaires qui partagent nos exigences : des produits de saison, une cuisine préparée sur place, un soin du détail qui se sent dans chaque assiette. Du petit déjeuner au dîner, chaque moment est pensé pour que votre équipe se sente vraiment accueillie.",
  },
  immersive: {
    alt: 'Cuisine de Fleur, OSMOZ',
    kicker: 'La cuisine de Fleur',
    titleBefore: 'Une cuisine maison, ',
    titleEm: 'de saison,',
    titleAfter: ' et en circuit court !',
    scroll: 'Défiler',
  },
  fleur: {
    also: 'Aussi à nos côtés',
    kicker: 'Cheffe privée',
    titleLine1: 'On vous présente',
    titleEm: 'notre Cheffe privée adorée !',
    p1: "Fleur a rejoint OSMOZ il y a quelques mois et on vous fait découvrir sa cuisine. Apparemment, la food et le wine la rendent heureuse. Nous, c'est sa cuisine !",
    p2: 'Tout est fait maison avec des produits de saison, en buffet, cocktails ou en plats à partager.',
    p3Before: 'Nos coups de cœur : son ',
    p3Em1: 'orzo crémeux aux crevettes',
    p3Mid1: ', ses ',
    p3Em2: 'polpettes al sugo',
    p3Mid2: ' ou encore le ',
    p3Em3: 'tiramisu',
    p3After: ", qui font l'unanimité à chaque fois !",
    tags: ['Cuisine sur place', 'Produits de saison', 'Maison & généreux'],
  },
  momentsSection: {
    kicker: 'La journée',
    title: 'Chaque moment, pensé pour vous.',
  },
  moments: [
    { temps: 'Petit déjeuner', tags: ["Brigat'", 'Terroir du Nil'], desc: 'Le ton est donné dès le matin. Viennoiseries et pains frais de nos boulangeries partenaires, pour un accueil à la hauteur de votre journée.', alt: 'Petit déjeuner OSMOZ, viennoiseries et pains frais' },
    { temps: 'Déjeuner', tags: ['Cheffe privée flou.', 'Adar', 'Les Cuistots Migrateurs', 'Cheffe Fleur', 'Karmama'], desc: 'Des prestataires engagés dans une cuisine de qualité, préparée sur place. Plats à partager, buffet ou lunchbox : trois formats selon le rythme de votre événement.', alt: 'Déjeuner OSMOZ, cuisine de qualité' },
    { temps: 'Pause gourmande', tags: ['Café & thé', 'Douceurs du moment'], desc: 'Une pause pensée pour recharger les esprits autant que les corps. Un moment de respiration dans votre journée, soigné dans ses moindres détails.', alt: 'Pause gourmande OSMOZ' },
    { temps: 'Dîner & cocktail', tags: ['Cheffe privée flou.', 'Cocktail dînatoire', 'Dîner assis'], desc: 'Pour terminer en beauté ou célébrer un moment fort. Nos espaces se transforment au fil de la journée, et la table avec eux.', alt: 'Dîner OSMOZ, soirée élégante' },
  ],
  activitiesSection: {
    kicker: 'Activités',
    title: 'Animations & expériences pour vos équipes.',
    text: 'En ice breaker, pour dynamiser une plénière ou clôturer une journée. Des activités sur-mesure pour rendre chaque événement mémorable.',
  },
  activities: [
    {
      num: '01',
      titre: 'Animations culinaires',
      soustitre: 'Atelier · Sur place',
      intro: 'Des ateliers animés par des professionnels pour créer un moment de convivialité autour de la cuisine. Idéal en ice breaker ou pour dynamiser une journée.',
      items: [
        { nom: 'Atelier Pizzaiolo', duree: '2h', desc: "Réalisation d'une pâte artisanale de A à Z. Ouverture, garniture, enfournement. Chaque participant repart avec sa pizza." },
        { nom: 'Atelier Pâtisserie : Œuf en Chocolat', duree: '2h', desc: "Animé par des intervenants professionnels. Moulage, assemblage et décoration d'un œuf en chocolat. Tout le matériel est fourni, chacun repart avec sa création." },
        { nom: "L'Effet Mer, Dégustation Huîtres", duree: 'Sur-mesure', desc: 'Un hôte ou une hôtesse circule parmi vos invités pour proposer une expérience fluide, élégante et chaleureuse autour des huîtres.' },
      ],
    },
    {
      num: '02',
      titre: 'Quiz & challenges',
      soustitre: '1h à 1h30 · Ice breaker ou plénière',
      intro: 'Des formats ludiques et sur-mesure pour dynamiser vos équipes, créer de la cohésion et rendre vos événements mémorables.',
      items: [
        { nom: 'Bagel Quiz', duree: '1h', desc: "Questions ludiques via une web application : nuggets, sel ou poivre, menus, l'addition. Personnalisable selon vos objectifs. Proposé en ice breaker ou pour dynamiser une plénière." },
        { nom: 'Blind Test', duree: '30 min à 1h30', desc: "Culture pop', chansons cultes, phrases de films mythiques. Option : chanteuse en live. Contenu développé sur mesure." },
        { nom: 'Meet & Win', duree: '1h à 1h30', desc: 'Créer de la valeur en équipe à partir de ressources limitées dans un temps imparti. Faible logistique, fort impact sur la cohésion.' },
      ],
    },
    {
      num: '03',
      titre: 'Créativité & immersion',
      soustitre: '2h à 3h · Cohésion & RSE',
      intro: 'Des expériences immersives qui mobilisent la créativité, la collaboration et la gestion de projet, avec ou sans réalité virtuelle.',
      items: [
        { nom: 'Atelier Doublage', duree: '2h à 2h30', desc: 'Les équipes réécrivent et doublent un extrait de film en y intégrant leurs propres codes et créativité. Présentation en direct devant le groupe.' },
        { nom: 'Green City, RSE', duree: '2h à 3h', desc: 'Construction en équipe de la maquette de la ville idéale de demain. Développe la créativité, la gestion de projet et sensibilise aux enjeux RSE.' },
        { nom: 'Réalité Virtuelle, Démineur', duree: 'Sur-mesure', desc: 'Coopérer en ayant différentes visions du monde. Communication rapide et efficace pour désamorcer une bombe virtuelle.' },
        { nom: 'Réalité Virtuelle, Minotaure', duree: 'Sur-mesure', desc: 'Plongée dans un univers inconnu pour révéler les modes de décision et réflexes sous pression. Débrief individuel avec coach inclus.' },
      ],
    },
  ],
  // Les trois temps de la page, annoncés par le sommaire de l'ouverture.
  chapters: ['La cuisine', 'Les team buildings', 'Sur mesure'],
  catalogue: { previous: 'Activité précédente', next: 'Activité suivante' },
  flou: {
    kicker: 'La cuisine',
    title: 'flou.',
    text: "Pour vos déjeuners et dîners, OSMOZ s'associe à flou., un concept imaginé par deux fondatrices, dont une cheffe privée. Une cuisine maison, de saison et en circuit court, pensée pour être partagée.",
    link: 'Découvrir flou.',
    quote: 'Demander un devis',
    formats: [
      { title: 'Cocktail flou', text: 'Un cocktail déjeunatoire ou dînatoire de 18 pièces, salées et sucrées, pour circuler et échanger.', alt: 'flou., buffet aux œufs mimosa' },
      { title: 'Table flou', text: 'Des plats à partager, posés au centre de la table, pour un repas assis et convivial.', alt: 'flou., plats à partager au centre de la table' },
      { title: 'Buffet flou', text: 'Un format plus informel, où chacun se sert à son rythme.', alt: 'flou., assiettes servies debout' },
    ],
  },
  // Deux ateliers ajoutés à la suite des activités, au même format.
  workshops: [
    {
      num: '04',
      titre: 'Atelier peinture avec Dolanor',
      intro: "Dolanor est le nom d'artiste d'Emma Orlando, peintre figurative installée à Paris. Ses toiles solaires racontent des scènes de voyage et d'été. Elle anime chez OSMOZ des ateliers peinture pour vos équipes : un team building qui sort de l'ordinaire, et l'occasion de découvrir un talent caché parmi vos collègues.",
      link: 'Découvrir Dolanor',
      alts: ['Dolanor dans son atelier', 'Peinture de Dolanor : un hamac face à la mer'],
    },
    {
      num: '05',
      titre: 'Atelier mixologie avec flou.',
      intro: 'Shaker en main, vos équipes composent leurs propres cocktails, guidées par flou. : jus frais, sirops maison et agrumes.',
      link: '',
      alts: ['Atelier mixologie avec flou.'],
    },
  ],
  promise: {
    kicker: 'Notre promesse',
    titleBefore: "Ce qu'on fait pour que vous ",
    titleEm: "n'ayez pas à y penser.",
  },
  reassurances: [
    { titre: 'Rien de préconfiguré', desc: 'Vous nous dites ce que vous voulez, on adapte. Format, équipe, contraintes horaires, régimes alimentaires : chaque prestation est construite pour vous, pas pour un groupe générique.' },
    { titre: "On s'occupe de tout en amont", desc: "Vaisselle, mise en place, service, Cheffe privée. Vous n'avez pas à vous en préoccuper. Moins de logistique dans votre tête, plus d'attention pour vos équipes. Une fois dans le lieu, vous êtes comme chez vous à la maison !" },
    { titre: "Des partenaires qu'on a choisis", desc: "On ne travaille pas avec n'importe qui. Nos prestataires cuisinent de saison, préparent sur place, et partagent notre obsession du détail. Vous sentez la différence dans l'assiette." },
  ],
  cta: {
    kicker: 'Organiser votre journée',
    titleBefore: 'Une journée pensée ',
    titleEm: 'dans les moindres détails.',
    text: "Dites-nous ce que vous souhaitez. On s'occupe de tout.",
    request: 'Faire une demande',
    contact: 'Nous contacter →',
  },
};

export type ExperienceDictionary = typeof experience;
