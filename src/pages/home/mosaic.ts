import { PHOTOS, type PhotoName } from './photos';

// Toutes les photos de la mosaïque ont le même cadre vertical, en trois tailles.
export const FRAME = 0.77;
export type Size = 'L' | 'M' | 'S';

// Cadrage des photos horizontales dans ce cadre.
const POSITION: Partial<Record<PhotoName, string>> = { 'place-des-vosges': '65% 50%', rooftop: '70% 50%' };
export const framing = (name: PhotoName) => POSITION[name];

/** Largeur réelle à demander pour remplir un cadre de `width` vw (une photo horizontale y est recadrée). */
export const frameSizes = (name: PhotoName, width: number) =>
  `${Math.ceil(width * Math.max(1, PHOTOS[name].w / PHOTOS[name].h / FRAME))}vw`;
