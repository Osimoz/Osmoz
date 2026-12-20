import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '../../i18n/context';

/**
 * Le bouton fixe « Réserver votre journée », le même que sur l'accueil.
 * Contour blanc sur les fonds sombres (.dsec). Il s'efface tant qu'un texte ou
 * un lien de `guard` passe dessous (toujours si `always`, sinon sur téléphone,
 * comme l'accueil). Le défilement n'est que lu.
 */
export function BookButton({ to, label, guard, always = false }: { to: string; label?: string; guard: string; always?: boolean }) {
  const { t, p } = useLocale();
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const phone = window.matchMedia('(max-width:760px)');
    let raf = 0;
    const read = () => {
      raf = 0;
      const b = el.getBoundingClientRect();
      const y = b.top + b.height / 2;
      el.classList.toggle('inv', [...document.querySelectorAll('.ho .dsec')].some((s) => {
        const r = s.getBoundingClientRect();
        return r.top < y && r.bottom > y;
      }));
      const hide = (always || phone.matches) && [...document.querySelectorAll<HTMLElement>(guard)].some((g) => {
        if (el.contains(g) || g.closest('dialog,.nlp')) return false;
        const r = g.getBoundingClientRect();
        return r.width > 0 && r.bottom > b.top - 8 && r.top < b.bottom + 8 && r.right > b.left - 10 && r.left < b.right + 10;
      });
      el.classList.toggle('away', hide);
    };
    const ask = () => {
      raf ||= requestAnimationFrame(read);
    };
    read();
    // Les photos qui arrivent et les filtres déplacent la page sans défilement.
    const moved = new ResizeObserver(ask);
    moved.observe(document.body);
    const stop = new AbortController();
    window.addEventListener('scroll', ask, { passive: true, capture: true, signal: stop.signal });
    window.addEventListener('resize', ask, { signal: stop.signal });
    document.addEventListener('transitionend', ask, { signal: stop.signal });
    return () => {
      cancelAnimationFrame(raf);
      moved.disconnect();
      stop.abort();
    };
  }, [guard, always]);

  return (
    <Link className="cta" ref={ref} to={p(to)}>
      {label ?? t.home.hero.book}
      <svg viewBox="0 0 10 10" stroke="currentColor" aria-hidden="true"><path d="M5 0v10M0 5h10" /></svg>
    </Link>
  );
}
