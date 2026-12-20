import { useEffect, type RefObject } from 'react';

/**
 * Vie d'une page « Espaces » ou lieu : couleur de la barre du haut sur les
 * fonds sombres (.dsec), et apparition douce des blocs (.rv). Le défilement
 * n'est jamais modifié, seulement lu.
 */
export function usePage(page: RefObject<HTMLElement>, key: string) {
  useEffect(() => {
    const root = page.current;
    const bar = document.getElementById('hd');
    if (!root || !bar) return;
    const dark = [...root.querySelectorAll('.dsec')];
    let raf = 0;
    const paint = () => {
      raf = 0;
      const y = bar.offsetHeight / 2;
      bar.classList.toggle('dark', dark.some((el) => {
        const r = el.getBoundingClientRect();
        return r.top < y && r.bottom > y;
      }));
    };
    const ask = () => {
      raf ||= requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('on');
      seen.unobserve(e.target);
    }), { threshold: 0.08 });
    root.querySelectorAll('.rv').forEach((el) => seen.observe(el));
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      seen.disconnect();
      bar.classList.remove('dark');
    };
  }, [page, key]);
}
