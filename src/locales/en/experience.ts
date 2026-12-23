import type { ExperienceDictionary } from '../fr/experience';

export const experience: ExperienceDictionary = {
  hero: {
    kicker: 'The OSMOZ experience',
    titleLine1: 'A day that counts,',
    titleEm: 'down to the',
    titleLine3: 'last detail.',
    text: 'From the first pastry to the last glass, every moment is designed to look after your team throughout the day.',
    ctaDiscover: 'Discover the experience',
    ctaRequest: 'Make a request',
    scroll: 'Scroll',
    heroAlt: 'Two guests, plates and forks in hand',
    foundersAlt: 'The two founders of flou. in the kitchen',
  },
  intro: {
    kicker: 'Our approach',
    titleBefore: 'A successful event is also decided ',
    titleEm: 'at the table.',
    body: 'At OSMOZ, the experience doesn’t stop at the meeting-room door. We’ve chosen catering partners who share our standards: seasonal produce, food cooked on site, an attention to detail you can taste in every plate. From breakfast to dinner, every moment is designed so your team feels genuinely welcome.',
  },
  immersive: {
    alt: 'Fleur’s cooking, OSMOZ',
    kicker: 'Fleur’s cooking',
    titleBefore: 'Home-made, ',
    titleEm: 'seasonal,',
    titleAfter: ' locally sourced cooking!',
    scroll: 'Scroll',
  },
  fleur: {
    also: 'Also by our side',
    alt: 'Fleur, private chef',
    title: 'Meet Fleur, our private chef!',
    p1: 'Fleur joined the OSMOZ adventure a few months ago, and it was high time we introduced you to her cooking. What makes her happy? Good food and big tables. For us, it’s her cooking!',
    p2: 'Homemade food, seasonal produce and generous cooking, served as buffets, cocktails or large sharing dishes.',
    p3: 'Our favourites? Her creamy prawn orzo, her polpette al sugo and her unmissable tiramisu, which win everyone over every time!',
  },
  momentsSection: {
    kicker: 'The day',
    title: 'Every moment, designed for you.',
  },
  moments: [
    { temps: 'Breakfast', tags: ["Brigat'", 'Terroir du Nil'], desc: 'The tone is set from the morning. Pastries and fresh bread from our partner bakeries, for a welcome that matches your day.', alt: 'OSMOZ breakfast, pastries and fresh bread' },
    { temps: 'Lunch', tags: ['Private chef flou.', 'Adar', 'Les Cuistots Migrateurs', 'Chef Fleur', 'Karmama'], desc: 'Partners committed to quality cooking, prepared on site. Sharing dishes, buffet or lunchbox: three formats to suit the rhythm of your event.', alt: 'OSMOZ lunch, quality cooking' },
    { temps: 'Sweet break', tags: ['Coffee & tea', 'Treats of the moment'], desc: 'A break designed to recharge minds as much as bodies. A breather in your day, cared for down to the smallest detail.', alt: 'OSMOZ sweet break' },
    { temps: 'Dinner & cocktail', tags: ['Private chef flou.', 'Cocktail dinner', 'Seated dinner'], desc: 'To end on a high or celebrate a milestone. Our spaces transform as the day goes on, and the table with them.', alt: 'OSMOZ dinner, an elegant evening' },
  ],
  activitiesSection: {
    kicker: 'Activities',
    title: 'Activities & experiences for your team.',
    text: 'As an ice-breaker, to energise a plenary or to close a day. Tailored activities to make every event memorable.',
  },
  activities: [
    {
      num: '01',
      titre: 'Food workshops',
      soustitre: 'Workshop · On site',
      intro: 'Workshops led by professionals to create a convivial moment around food. Ideal as an ice-breaker or to liven up a day.',
      items: [
        { nom: 'Pizza-making workshop', duree: '2h', desc: 'Making an artisan dough from A to Z. Stretching, topping, baking. Everyone leaves with their own pizza.' },
        { nom: 'Pastry workshop: chocolate egg', duree: '2h', desc: 'Led by professional instructors. Moulding, assembling and decorating a chocolate egg. All equipment provided; everyone leaves with their creation.' },
        { nom: 'L’Effet Mer, oyster tasting', duree: 'Tailored', desc: 'A host moves among your guests to offer a smooth, elegant and warm experience around oysters.' },
      ],
    },
    {
      num: '02',
      titre: 'Quizzes & challenges',
      soustitre: '1h to 1h30 · Ice-breaker or plenary',
      intro: 'Playful, tailored formats to energise your teams, build cohesion and make your events memorable.',
      items: [
        { nom: 'Bagel Quiz', duree: '1h', desc: 'Fun questions through a web app: nuggets, salt or pepper, menus, the bill. Customisable to your goals. Offered as an ice-breaker or to liven up a plenary.' },
        { nom: 'Blind Test', duree: '30 min to 1h30', desc: 'Pop culture, cult songs, legendary film lines. Option: live singer. Content built to order.' },
        { nom: 'Meet & Win', duree: '1h to 1h30', desc: 'Create value as a team from limited resources in a set time. Low logistics, high impact on cohesion.' },
      ],
    },
    {
      num: '03',
      titre: 'Creativity & immersion',
      soustitre: '2h to 3h · Cohesion & CSR',
      intro: 'Immersive experiences that draw on creativity, collaboration and project management, with or without virtual reality.',
      items: [
        { nom: 'Dubbing workshop', duree: '2h to 2h30', desc: 'Teams rewrite and dub a film clip, weaving in their own codes and creativity. Live presentation to the group.' },
        { nom: 'Green City, CSR', duree: '2h to 3h', desc: 'Building, as a team, a model of tomorrow’s ideal city. Develops creativity and project management, and raises awareness of CSR issues.' },
        { nom: 'Virtual reality, Bomb squad', duree: 'Tailored', desc: 'Cooperate while seeing the world differently. Fast, effective communication to defuse a virtual bomb.' },
        { nom: 'Virtual reality, Minotaur', duree: 'Tailored', desc: 'A dive into an unknown world to reveal decision-making styles and reflexes under pressure. Individual coach debrief included.' },
      ],
    },
  ],
  // Les trois temps de la page, annoncés par le sommaire de l'ouverture.
  chapters: ['The food', 'Team building', 'Tailor-made'],
  catalogue: { previous: 'Previous activity', next: 'Next activity' },
  flou: {
    kicker: 'The food',
    title: 'flou.',
    text: 'For your lunches and dinners, OSMOZ teams up with flou., a concept created by two founders, one of them a private chef. Homemade, seasonal, locally sourced food, made to be shared.',
    link: 'Discover flou.',
    quote: 'Request a quote',
    formats: [
      { title: 'Cocktail flou', text: 'A lunch or evening cocktail of 18 pieces, savoury and sweet, to mingle and talk.', alt: 'flou., buffet with devilled eggs' },
      { title: 'Table flou', text: 'Sharing dishes, set in the middle of the table, for a relaxed sit-down meal.', alt: 'flou., sharing dishes in the middle of the table' },
      { title: 'Buffet flou', text: 'A more informal format, where everyone helps themselves at their own pace.', alt: 'flou., plates served standing' },
    ],
  },
  // Two workshops added after the activities, in the same format.
  workshops: [
    {
      num: '04',
      titre: 'Painting workshop with Dolanor',
      intro: 'Dolanor is the artist name of Emma Orlando, a figurative painter based in Paris. Her sun-filled canvases tell stories of travel and summer. At OSMOZ she runs painting workshops for your teams: a team-building session out of the ordinary, and a chance to discover a hidden talent among your colleagues.',
      link: 'Discover Dolanor',
      alts: ['Dolanor in her studio', 'Painting by Dolanor: a hammock facing the sea'],
    },
    {
      num: '05',
      titre: 'Mixology workshop with flou.',
      intro: 'Shaker in hand, your teams create their own cocktails, guided by flou.: fresh juices, homemade syrups and citrus.',
      link: '',
      alts: ['Mixology workshop with flou.'],
    },
  ],
  promise: {
    kicker: 'Our promise',
    titleBefore: 'What we do so you ',
    titleEm: 'don’t have to think about it.',
  },
  reassurances: [
    { titre: 'Nothing pre-packaged', desc: 'You tell us what you want, we adapt. Format, team, timing constraints, dietary needs: every service is built for you, not for a generic group.' },
    { titre: 'We handle everything upfront', desc: 'Tableware, set-up, service, private chef. None of it is your concern. Less logistics in your head, more attention for your team. Once you’re in the space, you’re at home!' },
    { titre: 'Partners we chose', desc: 'We don’t work with just anyone. Our providers cook seasonally, prepare on site and share our obsession with detail. You taste the difference on the plate.' },
  ],
  cta: {
    kicker: 'Plan your day',
    titleBefore: 'A day designed ',
    titleEm: 'down to the last detail.',
    text: 'Tell us what you’d like. We’ll take care of everything.',
    request: 'Make a request',
    contact: 'Contact us →',
  },
};
