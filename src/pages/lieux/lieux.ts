import type { LieuPhoto } from './photos';

export type Moment = 'work' | 'workshop' | 'meal' | 'shooting';
export type Area = '2' | '3' | '4' | '9' | 'defense';
export type LieuKey = 'bonneNouvelle' | 'duplex' | 'loft' | 'penthouse' | 'laPlace';

export interface Lieu {
  key: LieuKey;
  /** Absent : le lieu n'a pas encore sa page. */
  link?: string;
  booking?: string;
  photo: LieuPhoto;
  /** Capacité maximale, arrondissement et moments : ceux des fiches actuelles. */
  people: number;
  area: Area;
  moments: readonly Moment[];
  isNew?: boolean;
  shootingOnly?: boolean;
}

export const LISTE: readonly Lieu[] = [
  { key: 'bonneNouvelle', link: '/spaces/bonne-nouvelle-osmoz', booking: '/reservation?space=bonneNouvelle', photo: 'bn-salon-porte', people: 30, area: '9', moments: ['work', 'workshop', 'meal'], isNew: true },
  { key: 'duplex', link: '/spaces/duplex-osmoz', booking: '/reservation?space=duplex', photo: 'carte-duplex', people: 40, area: '2', moments: ['work', 'workshop', 'meal'] },
  { key: 'loft', link: '/spaces/loft-osmoz', booking: '/reservation?space=loft', photo: 'carte-loft', people: 25, area: '3', moments: ['work', 'workshop', 'meal', 'shooting'] },
  { key: 'penthouse', link: '/spaces/penthouse-osmoz', booking: '/reservation?space=penthouse', photo: 'carte-penthouse', people: 40, area: 'defense', moments: ['shooting'], shootingOnly: true },
  { key: 'laPlace', photo: 'carte-la-place', people: 80, area: '4', moments: ['work', 'workshop', 'meal', 'shooting'] },
];

const unique = <T,>(list: readonly T[]) => [...new Set(list)];
export const PEOPLE = unique(LISTE.map((l) => l.people)).sort((a, b) => a - b);
export const AREAS = unique(LISTE.map((l) => l.area)).sort();
export const MOMENTS: readonly Moment[] = ['work', 'workshop', 'meal', 'shooting'];

export interface Filters { people: string; area: string; moment: string }
export const NO_FILTER: Filters = { people: '', area: '', moment: '' };

export const matches = (l: Lieu, f: Filters) =>
  (!f.people || l.people >= Number(f.people)) && (!f.area || l.area === f.area) && (!f.moment || l.moments.includes(f.moment as Moment));
