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

export interface Tuile { p: ProjetId; k: number }

/**
 * La page, d'après la maquette d'Emma : en haut une tuile par projet (sa plus belle photo), puis une section par projet.
 * `une` : la photo de la tuile et son cadrage (object-position) ; `ordre` : ses images dans la galerie, chacune une seule
 * fois (les vidéos sont glissées parmi les photos). Jamais d'image d'un autre projet.
 */
export interface Section { id: ProjetId; une: Tuile; cadre: string; tuiles: readonly Tuile[] }
const section = (id: ProjetId, une: number, cadre: string, ordre: readonly number[]): Section => ({
  id, cadre, une: { p: id, k: une - 1 }, tuiles: ordre.map((k) => ({ p: id, k: k - 1 })),
});
export const SECTIONS: readonly Section[] = [
  section('margiela', 1, '50% 22%', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]),
  section('mcm', 1, '50% 55%', [1, 10, 2, 3, 4, 11, 5, 6, 7, 8, 9]),
  section('paul', 1, '50% 50%', [1, 2]),
  section('hube', 1, '50% 30%', [1, 2, 3]),
];

export const media = (t: Tuile) => projet(t.p).medias[t.k];

/** Ce que reçoit chaque variante : `ouvrir` montre l'image en grand (galerie du projet), le film ou la boucle. */
export interface VarianteProps { ouvrir: (t: Tuile) => void }
