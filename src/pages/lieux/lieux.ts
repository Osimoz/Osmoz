import type { LieuPhoto } from './photos';

export type Moment = 'work' | 'workshop' | 'meal' | 'shooting';
export type Area = '2' | '3' | '4' | '9' | 'defense';
export type LieuKey = 'bonneNouvelle' | 'duplex' | 'loft' | 'penthouse' | 'laPlace';

export interface Lieu {
  key: LieuKey;
  link: string;
  photo: LieuPhoto;
  /** Capacité maximale et arrondissement : ceux des fiches et des plaquettes. */
  people: number;
  area: Area;
  moments: readonly Moment[];
  isNew?: boolean;
  shootingOnly?: boolean;
}

// Tous les lieux accueillent showrooms, shootings et tournages. Le Penthouse
// n'accueille plus que cela : ni journée de travail, ni séminaire.
const ALL: readonly Moment[] = ['work', 'workshop', 'meal', 'shooting'];

export const LISTE: readonly Lieu[] = [
  { key: 'bonneNouvelle', link: '/spaces/bonne-nouvelle-osmoz', photo: 'bn-salon-porte', people: 30, area: '9', moments: ALL, isNew: true },
  { key: 'duplex', link: '/spaces/duplex-osmoz', photo: 'carte-duplex', people: 40, area: '2', moments: ALL },
  { key: 'loft', link: '/spaces/loft-osmoz', photo: 'carte-loft', people: 25, area: '3', moments: ALL },
  { key: 'penthouse', link: '/spaces/penthouse-osmoz', photo: 'carte-penthouse', people: 40, area: 'defense', moments: ['shooting'], shootingOnly: true },
  { key: 'laPlace', link: '/spaces/la-place-osmoz', photo: 'carte-la-place', people: 80, area: '4', moments: ALL },
];

const unique = <T,>(list: readonly T[]) => [...new Set(list)];
export const PEOPLE = unique(LISTE.map((l) => l.people)).sort((a, b) => a - b);
export const AREAS = unique(LISTE.map((l) => l.area)).sort();
export const MOMENTS: readonly Moment[] = ALL;

export interface Filters { people: string; area: string; moment: string }
export const NO_FILTER: Filters = { people: '', area: '', moment: '' };

export const matches = (l: Lieu, f: Filters) =>
  (!f.people || l.people >= Number(f.people)) && (!f.area || l.area === f.area) && (!f.moment || l.moments.includes(f.moment as Moment));
