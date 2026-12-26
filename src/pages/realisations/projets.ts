import { LIEUX, type LieuPhoto } from '../lieux/photos';

/**
 * Les projets accueillis dans nos lieux, dans l'ordre de la page.
 * Les noms, lieux et crédits sont dans les textes (t.realisations.projects[id]).
 * Chaque image garde ses dimensions réelles : elle n'est jamais affichée plus large.
 */
export type ProjetId = 'margiela' | 'mcm' | 'hube' | 'paul';

/** Un film ouvert dans une fenêtre, au clic, sans le son au démarrage. */
export interface FilmSrc { src: string; poster: string; reel?: string }

/** Une image (name) ; `video` : courte boucle muette dont `name` est l'image fixe ; `film` : l'image ouvre ce film. */
export interface Media { name: LieuPhoto; w: number; h: number; video?: string; film?: FilmSrc }

export interface Projet {
  id: ProjetId;
  lieu: 'penthouse' | 'duplex';
  /** Page du lieu (à passer dans p()). */
  lien: string;
  /** Projet prévu mais pas encore montré : rien n'est affiché ni chargé. */
  masque?: true;
  medias: readonly Media[];
}

/** Le film MCM de la fiche du Penthouse (Penthouse.tsx). */
export const FILM_MCM = {
  src: '/videos/mcm-domestic-geometry.mp4',
  poster: '/videos/mcm-domestic-geometry.jpg',
  reel: 'https://www.instagram.com/reel/DZm-y7Kk1AC/',
};

const m = (name: LieuPhoto, plus: Pick<Media, 'video' | 'film'> = {}): Media => ({ name, w: LIEUX[name].w, h: LIEUX[name].h, ...plus });
const serie = (base: string, n: number) => Array.from({ length: n }, (_, i) => m(`${base}-${String(i + 1).padStart(2, '0')}` as LieuPhoto));
const film = (name: LieuPhoto, src: string, reel?: string): Media => m(name, { film: { src, poster: `/images/lieux/${name}-${LIEUX[name].w}.webp`, reel } });

// Source des images : le dossier « Shooting OSMOZ » d'Emma (2026-12-26).
export const PROJETS: readonly Projet[] = [
  // 1 à 5 : photos finales ; 6 à 14 : coulisses (une seule photo par scène).
  { id: 'margiela', lieu: 'penthouse', lien: '/spaces/penthouse-osmoz', medias: serie('rz-mg', 14) },
  // 1 à 9 : photos du shooting ; 10 : le film ; 11 : le générique.
  {
    id: 'mcm', lieu: 'penthouse', lien: '/spaces/penthouse-osmoz',
    medias: [...serie('rz-mcm', 9), film('rz-mcm-v2', '/videos/mcm-film.mp4', FILM_MCM.reel), film('rz-mcm-v1', '/videos/mcm-generique.mp4')],
  },
  // Petites images (voir leurs tailles dans photos.ts) : jamais affichées plus grandes.
  { id: 'hube', lieu: 'penthouse', lien: '/spaces/penthouse-osmoz', medias: [m('rz-hube-01'), m('pt-ref-08'), m('pt-ref-07')] },
  // La photo de la cuisine et la boucle avec Eric Judor : le même tournage.
  { id: 'paul', lieu: 'duplex', lien: '/spaces/duplex-osmoz', medias: [m('rz-paul'), m('rz-judor', { video: '/videos/judor-duplex.mp4' })] },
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
const hu = (n: number): Tuile => ({ p: 'hube', k: n - 1 });
const leFilm = mc(10);
const generique = mc(11);
const paul: Tuile = { p: 'paul', k: 0 };
const judor: Tuile = { p: 'paul', k: 1 };

export const MUR: { large: readonly Bande[]; etroit: readonly Bande[] } = {
  // Ordinateur : trois colonnes, la grande change de côté d'une bande à l'autre.
  // Les petites images (Hube, boucle, images des films) restent dans les colonnes étroites.
  large: [
    [
      [mg(1), mc(8), mg(3)],
      [mc(1), mg(6), leFilm, mg(4), mc(2), hu(2)],
      [mg(2), mc(3), hu(1), mg(11), mc(4)],
    ],
    [
      [mc(5), hu(3), mg(7), judor, mc(9), mg(14)],
      [mg(5), paul, mg(10)],
      [mc(6), mg(8), generique, mg(9), mc(7), mg(12), mg(13)],
    ],
  ],
  // Téléphone : deux colonnes, et quelques images sur toute la largeur.
  etroit: [
    [[mg(1)]],
    [
      [mc(1), mg(6), mc(8), mg(3), hu(2), mg(7)],
      [mg(2), mc(3), mg(4), hu(1), mc(9), mg(11)],
    ],
    [[leFilm]],
    [
      [mg(5), mc(5), mg(8), hu(3), mc(6), mg(12)],
      [mc(2), mg(10), mc(4), mg(9), generique, mc(7), mg(13)],
    ],
    [[paul]],
    [[judor]],
    [[mg(14)]],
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
