import { useEffect, type RefObject } from 'react';

/**
 * Taille des fiches du catalogue (posée en --l et --h sur la rangée).
 * Un nombre entier de fiches remplit la largeur : aucune n'est coupée au
 * repos, la suivante s'annonce dans la marge. La photo, verticale (3:4), est
 * ajustée si le nom de la fiche tombait sous le bouton « Réserver votre
 * journée » à l'arrivée sur la page.
 * Téléphone : la fiche la plus proche du centre porte .mid.
 * Rien ne pilote le défilement.
 */
export function useCards(track: RefObject<HTMLElement>, count: number) {
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const phone = window.matchMedia('(max-width:760px)');
    let raf = 0;
    let width = 0;
    const size = () => {
      // Téléphone : la hauteur de la fenêtre bouge avec les barres du navigateur, on ne s'y fie qu'une fois.
      if (phone.matches && width === window.innerWidth) return;
      width = window.innerWidth;
      const cs = getComputedStyle(el);
      const gap = parseFloat(cs.columnGap) || 0;
      const room = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const n = phone.matches ? 0 : Math.max(2, Math.ceil((room + gap) / (560 + gap)));
      const w = n ? Math.floor(((room - (n - 1) * gap) / n) * 100) / 100 : window.innerWidth * 0.76;
      const card = el.querySelector<HTMLElement>('[data-lieu]');
      const text = card ? card.offsetHeight - (card.firstElementChild as HTMLElement).offsetHeight : 130;
      const top = el.getBoundingClientRect().top + window.scrollY + parseFloat(cs.paddingTop);
      const view = window.innerHeight;
      const low = view - Math.max(view * 0.026, 18) + 8; // bas du bouton fixe
      const high = low - (phone.matches ? 49 : 45) - 16;
      let h = (w * 4) / 3;
      if (top + h < low && top + h + text > high) {
        // Le nom tomberait sous le bouton : la photo descend jusqu'en bas de l'écran,
        // ou, sur un très grand écran, raccourcit pour que tout tienne au-dessus.
        if (low - top <= w * 1.75) h = low - top;
        else if (high - top - text >= w * 1.2) h = high - top - text;
      }
      if (n) el.style.setProperty('--l', `${w}px`);
      else el.style.removeProperty('--l');
      el.style.setProperty('--h', `${Math.round(h)}px`);
    };
    const middle = () => {
      raf = 0;
      const cards = [...el.querySelectorAll<HTMLElement>('[data-lieu]')];
      if (!phone.matches) return cards.forEach((c) => c.classList.remove('mid'));
      const x = window.innerWidth / 2;
      const near = (c: HTMLElement) => {
        const r = c.getBoundingClientRect();
        return Math.abs(r.left + r.width / 2 - x);
      };
      const best = cards.reduce<HTMLElement | null>((a, c) => (!a || near(c) < near(a) ? c : a), null);
      cards.forEach((c) => c.classList.toggle('mid', c === best));
    };
    const ask = () => {
      raf ||= requestAnimationFrame(middle);
    };
    const both = () => {
      size();
      ask();
    };
    both();
    el.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', both);
    document.fonts?.ready.then(() => {
      width = 0;
      both();
    });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('scroll', ask);
      window.removeEventListener('resize', both);
    };
  }, [track, count]);
}
