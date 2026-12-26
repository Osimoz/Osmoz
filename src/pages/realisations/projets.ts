import { LIEUX, type LieuPhoto } from '../lieux/photos';

/**
 * Les projets accueillis dans nos lieux, dans l'ordre de la page.
 * Les noms, lieux et crédits sont dans les textes (t.realisations.projects[id]).
 * Chaque image garde ses dimensions réelles : elle n'est jamais affichée plus large.
 */
export type ProjetId = 'margiela' | 'mcm' | 'hube' | 'paul' | 'judor';

/** Une image (name) ; `video` : courte boucle muette dont `name` est l'image fixe ; `film` : l'image ouvre le film du projet. */
export interface Media { name: LieuPhoto; w: number; h: number; video?: string; film?: true }

export interface Projet {
  id: ProjetId;
  lieu: 'penthouse' | 'duplex';
  /** Page du lieu (à passer dans p()). */
  lien: string;
  /** Film du projet, ouvert dans une fenêtre. */
  film?: { src: string; poster: string; reel?: string };
  /** Projet prévu mais pas encore montré : rien n'est affiché ni chargé. */
  masque?: true;
  medias: readonly Media[];
}

export const FILM_MCM = {
  src: '/videos/mcm-domestic-geometry.mp4',
  poster: '/videos/mcm-domestic-geometry.jpg',
  reel: 'https://www.instagram.com/reel/DZm-y7Kk1AC/',
};

const m = (name: LieuPhoto, plus: Pick<Media, 'video' | 'film'> = {}): Media => ({ name, w: LIEUX[name].w, h: LIEUX[name].h, ...plus });
const serie = (base: string, n: number) => Array.from({ length: n }, (_, i) => m(`${base}-${String(i + 1).padStart(2, '0')}` as LieuPhoto));

export const PROJETS: readonly Projet[] = [
  // 1 à 5 : images finales ; 6 à 11 : coulisses.
  { id: 'margiela', lieu: 'penthouse', lien: '/spaces/penthouse-osmoz', medias: serie('rz-mg', 11) },
  // 1 à 20 : photos (captures de 586 px de large) ; 21 : l'image qui ouvre le film.
  { id: 'mcm', lieu: 'penthouse', lien: '/spaces/penthouse-osmoz', film: FILM_MCM, medias: [...serie('rz-mcm', 20), m('rz-mcm-film', { film: true })] },
  // En attente des photos originales.
  { id: 'hube', lieu: 'penthouse', lien: '/spaces/penthouse-osmoz', masque: true, medias: [] },
  { id: 'paul', lieu: 'duplex', lien: '/spaces/duplex-osmoz', medias: [m('rz-paul')] },
  { id: 'judor', lieu: 'duplex', lien: '/spaces/duplex-osmoz', medias: [m('rz-judor', { video: '/videos/judor-duplex.mp4' })] },
];

/** Les projets montrés (sans les projets masqués). */
export const VISIBLES = PROJETS.filter((x) => !x.masque);
export const projet = (id: ProjetId) => PROJETS.find((x) => x.id === id)!;

/* ── Variante A : le mur d'images ──
   Le mur est une suite de bandes. Une bande est faite de colonnes collées ; la largeur de chaque
   colonne est calculée pour que toutes finissent à la même hauteur : aucune image n'est recadrée. */
export interface Tuile { p: ProjetId; k: number }
export type Bande = readonly (readonly Tuile[])[];

const mg = (n: number): Tuile => ({ p: 'margiela', k: n - 1 });
const mc = (n: number): Tuile => ({ p: 'mcm', k: n - 1 });
const film: Tuile = { p: 'mcm', k: 20 };
const paul: Tuile = { p: 'paul', k: 0 };
const judor: Tuile = { p: 'judor', k: 0 };

export const MUR: { large: readonly Bande[]; etroit: readonly Bande[] } = {
  // Ordinateur : trois colonnes, la grande change de côté d'une bande à l'autre.
  // Les photos MCM (586 px) et la boucle (600 px) restent dans les colonnes étroites.
  large: [
    [
      [mg(1), film, mg(3)],
      [mc(1), mg(6), mc(2), mc(6), mg(4), mc(7), mg(9)],
      [mg(2), mc(3), mc(4), mg(8), mc(5), mc(9)],
    ],
    [
      [mc(14), mc(15), judor, mc(16), mg(11), mc(17), mc(18)],
      [mg(5), paul, mg(10)],
      [mc(8), mc(10), mc(11), mc(12), mc(13), mc(19), mc(20)],
    ],
  ],
  // Téléphone : deux colonnes, et quelques images sur toute la largeur.
  etroit: [
    [[mg(1)]],
    [
      [mc(1), mg(6), mc(2), mc(6), mg(3), mc(5), mc(7)],
      [mg(2), mc(3), mc(4), mg(9), mc(9), mg(4), mg(8)],
    ],
    [[film]],
    [
      [mg(5), mc(8), mc(10), mg(11), mc(14), mc(18), mc(20)],
      [mc(11), mc(12), mg(10), mc(13), mc(15), mc(16), mc(17), mc(19)],
    ],
    [[paul]],
    [[judor]],
  ],
};

export const media = (t: Tuile) => projet(t.p).medias[t.k];

/**
 * Largeur de chaque colonne d'une bande : `a` (part de la largeur du mur) et `b` (en nombre de
 * gouttières), à écrire `calc(a * 100% + b * gouttière)`. Toutes les colonnes ont alors la même hauteur.
 */
export function largeurs(bande: Bande): { a: number; b: number }[] {
  const s = bande.map((col) => col.reduce((v, t) => v + media(t).h / media(t).w, 0));
  const somme = s.reduce((v, x) => v + 1 / x, 0);
  const trous = bande.reduce((v, col, i) => v + (col.length - 1) / s[i], 0) - (bande.length - 1);
  return bande.map((col, i) => {
    const a = 1 / s[i] / somme;
    return { a, b: a * trous - (col.length - 1) / s[i] };
  });
}

/** Ce que reçoit chaque variante : `ouvrir` montre l'image en grand (galerie du projet), le film ou la boucle. */
export interface VarianteProps { ouvrir: (t: Tuile) => void }
