import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { LISTE, matches, type Filters, type Lieu } from './lieux';

const FADE = 240;

/**
 * Lieux affichés pour les filtres choisis. Ceux qui partent s'effacent, puis
 * les autres glissent de leur ancienne place à la nouvelle.
 * Chaque élément porte data-lieu={key}.
 */
export function useFiltered(box: RefObject<HTMLElement>, filters: Filters) {
  const [shown, setShown] = useState<readonly Lieu[]>(LISTE);
  const before = useRef<Map<string, DOMRect> | null>(null);
  const items = () => [...(box.current?.querySelectorAll<HTMLElement>('[data-lieu]') ?? [])];
  const wanted = LISTE.filter((l) => matches(l, filters));
  const signature = wanted.map((l) => l.key).join();

  useEffect(() => {
    if (signature === shown.map((l) => l.key).join()) {
      items().forEach((el) => el.classList.remove('out'));
      return;
    }
    const keep = signature.split(',');
    items().forEach((el) => el.classList.toggle('out', !keep.includes(el.dataset.lieu!)));
    const timer = window.setTimeout(() => {
      before.current = new Map(items().map((el) => [el.dataset.lieu!, el.getBoundingClientRect()]));
      setShown(wanted);
    }, shown.length ? FADE : 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, shown]);

  useLayoutEffect(() => {
    const old = before.current;
    before.current = null;
    if (!old || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ease = 'cubic-bezier(.2,.7,.2,1)';
    items().forEach((el) => {
      const a = old.get(el.dataset.lieu!);
      if (!a) return void el.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: ease });
      const b = el.getBoundingClientRect();
      const x = a.left - b.left;
      const y = a.top - b.top;
      if (x || y) el.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 800, easing: ease });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown]);

  return shown;
}
