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

/** L'ordre des projets dans la page, et celui de leurs images (les vidéos MCM sont glissées parmi les photos). */
const ORDRE: readonly (readonly [ProjetId, readonly number[]])[] = [
  ['margiela', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]],
  ['mcm', [1, 10, 2, 3, 4, 11, 5, 6, 7, 8, 9]],
  ['paul', [1, 2]],
  ['hube', [1, 2, 3]],
];
const haut = (t: Tuile) => projet(t.p).medias[t.k].h / projet(t.p).medias[t.k].w;
/** Range des images dans n colonnes, chacune dans la colonne la moins haute : les colonnes restent équilibrées. */
function repartir(tuiles: readonly Tuile[], n: number): Bande {
  const cols: Tuile[][] = Array.from({ length: n }, () => []);
  const h = cols.map(() => 0);
  for (const t of tuiles) {
    const i = h.indexOf(Math.min(...h));
    cols[i].push(t);
    h[i] += haut(t);
  }
  return cols;
}
const blocs = ORDRE.map(([p, ks]) => ks.map((k): Tuile => ({ p, k: k - 1 })));

/** Un bloc par projet, jamais mélangé avec un autre : chaque image vient du dossier de son projet. */
export const MUR: { large: readonly Bande[]; etroit: readonly Bande[] } = {
  // Ordinateur : jusqu'à trois colonnes par projet.
  large: blocs.map((b) => repartir(b, Math.min(3, b.length))),
  // Téléphone (maquette d'Emma) : une grande image sur toute la largeur, puis les autres deux par deux.
  etroit: blocs.flatMap(([une, ...reste]) => [[[une]], ...(reste.length > 1 ? [repartir(reste, 2)] : reste.map((x): Bande => [[x]]))]),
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
