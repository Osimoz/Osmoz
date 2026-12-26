import { useEffect, type RefObject } from 'react';

/**
 * La mosaïque d'un projet : la scène reste à l'écran pendant que ses images
 * montent, chacune à sa vitesse ([data-v]), et que le titre apparaît puis
 * s'efface. Le défilement n'est que lu, jamais piloté.
 */
export function useScenes(root: RefObject<HTMLElement>, key: string) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scenes = [...el.querySelectorAll<HTMLElement>('.prj')].map((box) => ({
      box,
      title: box.querySelector<HTMLElement>('.ptitle'),
      tiles: [...box.querySelectorAll<HTMLElement>('[data-v]')].map((t) => ({ t, v: Number(t.dataset.v) })),
    }));
    let raf = 0;
    const paint = () => {
      raf = 0;
      const H = window.innerHeight;
      for (const s of scenes) {
        const r = s.box.getBoundingClientRect();
        const d = -r.top;
        if (d < -H || d > r.height) continue;
        if (!still) for (const { t, v } of s.tiles) t.style.transform = `translate3d(0,${(-d * v).toFixed(1)}px,0)`;
        if (s.title && s.tiles.length) {
          const q = d / Math.max(1, r.height - H);
          s.title.style.opacity = String(Math.max(0, Math.min(1, (q + 0.08) / 0.12, (1.02 - q) / 0.12)));
        }
      }
    };
    const ask = () => {
      raf ||= requestAnimationFrame(paint);
    };
    paint();
    const stop = new AbortController();
    window.addEventListener('scroll', ask, { passive: true, signal: stop.signal });
    window.addEventListener('resize', ask, { signal: stop.signal });
    return () => {
      cancelAnimationFrame(raf);
      stop.abort();
    };
  }, [root, key]);
}
