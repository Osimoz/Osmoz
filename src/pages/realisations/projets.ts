import type { LieuPhoto } from '../lieux/photos';

/** Une image posée dans la mosaïque : rang dans `photos`, place (vw, vh), largeur (vw) et vitesse de défilement. */
export interface Tuile { k: number; left: number; top: number; width: number; v: number }
export interface Projet { photos: readonly LieuPhoto[]; tuiles: readonly Tuile[] }

export const MARGIELA: Projet = {
  photos: ['rz-mg-01', 'rz-mg-02', 'rz-mg-03', 'rz-mg-04', 'rz-mg-05', 'rz-mg-06', 'rz-mg-07', 'rz-mg-08', 'rz-mg-09', 'rz-mg-10', 'rz-mg-11'],
  tuiles: [
    { k: 0, left: 4, top: 14, width: 25, v: 1 },
    { k: 5, left: 70, top: 20, width: 16, v: 0.82 },
    { k: 3, left: 22, top: 92, width: 9, v: 0.68 },
    { k: 9, left: 77, top: 116, width: 25, v: 1 },
    { k: 1, left: 52, top: 126, width: 9, v: 0.68 },
    { k: 6, left: 30, top: 168, width: 25, v: 1 },
    { k: 2, left: 88, top: 198, width: 9, v: 0.68 },
    { k: 8, left: 60, top: 234, width: 16, v: 0.82 },
    { k: 7, left: 40, top: 258, width: 9, v: 0.68 },
    { k: 10, left: 76, top: 292, width: 16, v: 0.82 },
  ],
};

export const MCM: Projet = {
  photos: ['rz-mcm-01', 'rz-mcm-02', 'rz-mcm-03', 'rz-mcm-04', 'rz-mcm-05', 'rz-mcm-06', 'rz-mcm-07', 'rz-mcm-08', 'rz-mcm-09', 'rz-mcm-10', 'rz-mcm-11', 'rz-mcm-12', 'rz-mcm-13', 'rz-mcm-14', 'rz-mcm-15', 'rz-mcm-16', 'rz-mcm-17', 'rz-mcm-18', 'rz-mcm-19', 'rz-mcm-20'],
  tuiles: [
    { k: 1, left: 4, top: 14, width: 25, v: 1 },
    { k: 4, left: 38, top: 58, width: 16, v: 0.82 },
    { k: 6, left: 70, top: 20, width: 16, v: 0.82 },
    { k: 9, left: 22, top: 92, width: 9, v: 0.68 },
    { k: 10, left: 87, top: 70, width: 9, v: 0.68 },
    { k: 13, left: 77, top: 116, width: 25, v: 1 },
    { k: 2, left: 2, top: 138, width: 16, v: 0.82 },
    { k: 8, left: 52, top: 126, width: 9, v: 0.68 },
    { k: 17, left: 30, top: 168, width: 25, v: 1 },
    { k: 15, left: 64, top: 188, width: 9, v: 0.68 },
    { k: 19, left: 88, top: 198, width: 9, v: 0.68 },
    { k: 0, left: 8, top: 220, width: 16, v: 0.82 },
    { k: 16, left: 60, top: 234, width: 16, v: 0.82 },
    { k: 11, left: 40, top: 258, width: 9, v: 0.68 },
    { k: 3, left: 18, top: 276, width: 9, v: 0.68 },
    { k: 14, left: 76, top: 292, width: 16, v: 0.82 },
  ],
};

export const FILM_MCM = {
  src: '/videos/mcm-domestic-geometry.mp4',
  poster: '/videos/mcm-domestic-geometry.jpg',
  reel: 'https://www.instagram.com/reel/DZm-y7Kk1AC/',
};
