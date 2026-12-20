import { useEffect, type RefObject } from 'react';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

/**
 * Vie d'une page « Espaces » ou lieu, comme sur l'accueil :
 * - couleur de la barre du haut sur les fonds sombres (.dsec) ;
 * - apparition douce des blocs (.rv) ;
 * - lignes de texte qui glissent en sens contraire ([data-mx], en vw) ;
 * - photo de fin qui s'ouvre en largeur (.fn .fr), photo compensée ;
 * - photos qui défilent un peu moins vite que la page ([data-par]).
 * Le défilement n'est jamais modifié, seulement lu.
 */
export function usePage(page: RefObject<HTMLElement>, key: string) {
  useEffect(() => {
    const root = page.current;
    const bar = document.getElementById('hd');
    if (!root || !bar) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dark = [...root.querySelectorAll('.dsec')];
    const phone = window.matchMedia('(max-width:760px)');
    const lines = still ? [] : [...root.querySelectorAll<HTMLElement>('[data-mx]')];
    const slow = still ? [] : [...root.querySelectorAll<HTMLElement>('[data-par]')];
    const end = still ? null : root.querySelector<HTMLElement>('.fn .fr');
    const endImg = end?.querySelector<HTMLElement>('img');
    let raf = 0;
    const paint = () => {
      raf = 0;
      const y = bar.offsetHeight / 2;
      const H = window.innerHeight;
      bar.classList.toggle('dark', dark.some((el) => {
        const r = el.getBoundingClientRect();
        return r.top < y && r.bottom > y;
      }));
      for (const el of lines) {
        const box = el.parentElement!.getBoundingClientRect();
        if (box.bottom < -H || box.top > 2 * H) continue;
        const f = (box.top + box.height / 2 - H / 2) / H; // 0 : la ligne est au milieu de l'écran
        el.style.transform = `translate3d(${(Number(el.dataset.mx) * (phone.matches ? 1.5 : 1) * f).toFixed(3)}vw,0,0)`;
      }
      for (const el of slow) {
        const box = el.parentElement!.getBoundingClientRect();
        if (box.bottom < 0 || box.top > H) continue;
        el.style.transform = `translate3d(0,${(-box.top * Number(el.dataset.par)).toFixed(1)}px,0)`;
      }
      if (end && endImg) {
        const box = end.getBoundingClientRect();
        if (box.top < 1.2 * H && box.bottom > -0.2 * H) {
          const q = (window.innerWidth <= 760 ? 0.72 : 0.44) + (1 - (window.innerWidth <= 760 ? 0.72 : 0.44)) * smooth((H - box.top) / (H * 1.05));
          end.style.transform = `scaleX(${q.toFixed(4)})`;
          endImg.style.transform = `scaleX(${(1 / q).toFixed(4)})`;
        }
      }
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
