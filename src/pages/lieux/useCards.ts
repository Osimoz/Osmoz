import { useEffect, type RefObject } from 'react';

// Où se posent les photos à l'arrivée sur la page, autour du titre :
// centre (x, y en part de l'écran d'ouverture) et largeur (part de la largeur d'écran).
const DESKTOP = [[0.12, 0.36, 0.15], [0.29, 0.78, 0.11], [0.72, 0.23, 0.11], [0.875, 0.63, 0.13], [0.64, 0.8, 0.1]];
const PHONE = [[0.24, 0.21, 0.34], [0.76, 0.17, 0.26], [0.17, 0.75, 0.27], [0.51, 0.71, 0.23], [0.84, 0.76, 0.25]];

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Le catalogue en mouvement, sans jamais piloter le défilement (il est lu) :
 * - taille des fiches (--l, --h) : un nombre entier de fiches remplit la
 *   largeur, aucune n'est coupée au repos, la suivante s'annonce dans la marge ;
 * - ouverture : en haut de page les photos sont éparpillées autour du titre ;
 *   elles viennent se ranger en carrousel à mesure qu'on défile ;
 * - téléphone : `onMiddle` donne la fiche la plus proche du centre.
 */
export function useCards(track: RefObject<HTMLElement>, hero: RefObject<HTMLElement>, count: number, onMiddle: (key: string | null) => void) {
  useEffect(() => {
    const el = track.current;
    const top = hero.current;
    if (!el || !top) return;
    const section = el.closest<HTMLElement>('.cat')!;
    const phone = window.matchMedia('(max-width:760px)');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let width = 0;
    let spots: { ph: HTMLElement; x: number; y: number; s: number }[] = [];
    let span = 1;
    const cards = () => [...el.querySelectorAll<HTMLElement>('[data-lieu]')];
    // Une fois rangées, les fiches se posent sous la barre du haut et la ligne des filtres (qui reste en vue).
    // Hauteur prise en haut de l'écran une fois les fiches rangées : barre du haut et filtres collés dessous.
    const bar = () => { const o = section.querySelector<HTMLElement>('.outils'); return (document.getElementById('hd')?.offsetHeight ?? 52) + (o && getComputedStyle(o).position === 'sticky' ? o.offsetHeight : 0); };
    const above = () => (document.getElementById('hd')?.offsetHeight ?? 52) + (section.querySelector<HTMLElement>('.outils')?.offsetHeight ?? 0) + parseFloat(getComputedStyle(el.parentElement!).paddingTop) + parseFloat(getComputedStyle(el).paddingTop);

    const size = () => {
      // Téléphone : la hauteur de la fenêtre bouge avec les barres du navigateur, on ne s'y fie qu'une fois.
      if (!(phone.matches && width === window.innerWidth)) {
        width = window.innerWidth;
        const cs = getComputedStyle(el);
        const gap = parseFloat(cs.columnGap) || 0;
        const room = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        const card = el.querySelector<HTMLElement>('[data-lieu]');
        const text = card ? card.offsetHeight - (card.firstElementChild as HTMLElement).offsetHeight : 130;
        // Place pour la photo entre les filtres et le bouton fixe (la fiche active grossit un peu).
        const free = window.innerHeight - bar() - 16 - text - 118;
        let n = phone.matches ? 0 : Math.max(2, Math.ceil((room + gap) / (560 + gap)));
        const wide = (k: number) => Math.floor(((room - (k - 1) * gap) / k) * 100) / 100;
        // Écran peu haut : plutôt une fiche de plus, entière, qu'une photo écrasée ou un texte sous le bouton.
        while (n && n < 5 && free < wide(n) * 1.05) n++;
        const w = n ? wide(n) : window.innerWidth * 0.76;
        // Photo verticale 3:4, un peu moins haute si la fiche ne tenait pas dans l'écran.
        const h = Math.min((w * 4) / 3, Math.max(w * 1.05, free));
        if (n) el.style.setProperty('--l', `${w}px`);
        else el.style.removeProperty('--l');
        el.style.setProperty('--h', `${Math.round(h)}px`);
      }
      // Places de départ, en coordonnées de page (la rangée est alors à gauche, non défilée).
      const box = top.getBoundingClientRect();
      const tr = el.getBoundingClientRect();
      const slots = phone.matches ? PHONE : DESKTOP;
      const W = window.innerWidth;
      spots = cards().slice(0, slots.length).map((c, i) => {
        const ph = c.firstElementChild as HTMLElement;
        const [cx, cy, part] = slots[i];
        const s = (W * part) / ph.offsetWidth;
        return {
          ph,
          s,
          x: W * cx - (W * part) / 2 - (tr.left + c.offsetLeft),
          y: box.top + box.height * cy - (ph.offsetHeight * s) / 2 - (tr.top + c.offsetTop),
        };
      });
      span = Math.max(200, tr.top + window.scrollY + parseFloat(getComputedStyle(el).paddingTop) - above());
    };

    const draw = () => {
      raf = 0;
      const list = cards();
      // Téléphone : la fiche du centre.
      if (phone.matches) {
        const x = window.innerWidth / 2;
        const near = (c: HTMLElement) => {
          const r = c.getBoundingClientRect();
          return Math.abs(r.left + r.width / 2 - x);
        };
        const best = list.reduce<HTMLElement | null>((a, c) => (!a || near(c) < near(a) ? c : a), null);
        onMiddle(best?.dataset.lieu ?? null);
      } else onMiddle(null);
      // Ouverture : 0 = éparpillées, 1 = rangées. Une rangée déjà défilée de côté reste rangée.
      const raw = still || el.scrollLeft > 1 ? 1 : clamp(window.scrollY / span);
      const p = raw * raw * (3 - 2 * raw);
      const free = p < 1;
      el.classList.toggle('libre', free);
      section.style.setProperty('--o', `${clamp((raw - 0.8) / 0.2).toFixed(3)}`);
      section.classList.toggle('range', !free);
      section.classList.toggle('vu', raw > 0.9);
      const all = new Set(spots.map((sp) => sp.ph));
      for (const sp of spots) {
        sp.ph.style.transform = free ? `translate3d(${(sp.x * (1 - p)).toFixed(1)}px,${(sp.y * (1 - p)).toFixed(1)}px,0) scale(${(1 + (sp.s - 1) * (1 - p)).toFixed(4)})` : '';
      }
      for (const c of list) {
        const ph = c.firstElementChild as HTMLElement;
        if (!all.has(ph)) ph.style.transform = '';
      }
    };
    const ask = () => {
      raf ||= requestAnimationFrame(draw);
    };
    const both = () => {
      size();
      ask();
    };
    both();
    el.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', both);
    document.fonts?.ready.then(() => {
      width = 0;
      both();
    });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('scroll', ask);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', both);
    };
  }, [track, hero, count, onMiddle]);
}
