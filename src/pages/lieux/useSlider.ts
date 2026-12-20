import { useCallback, useEffect, useState, type RefObject } from 'react';

/**
 * Rangée qui défile à l'horizontale. Au doigt et au pavé tactile, c'est le
 * défilement natif, sans point d'arrêt. À la souris, on fait glisser la rangée
 * (avec un peu d'élan) ; les flèches avancent d'un élément.
 */
export function useSlider(track: RefObject<HTMLElement>, count: number) {
  const [index, setIndex] = useState(0);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    let glide = 0;
    const read = () => {
      raf = 0;
      const max = el.scrollWidth - el.clientWidth;
      const x = el.scrollLeft;
      setIndex(max > 1 ? Math.round((x / max) * (count - 1)) : 0);
      setEdge((e) => {
        const start = x < 2;
        const end = x > max - 2;
        return e.start === start && e.end === end ? e : { start, end };
      });
    };
    const ask = () => {
      raf ||= requestAnimationFrame(read);
    };
    read();

    let from = 0;
    let left = 0;
    let moved = false;
    let down = false;
    let last = 0;
    let time = 0;
    let speed = 0;
    const stopGlide = () => cancelAnimationFrame(glide);
    const onDown = (e: PointerEvent) => {
      stopGlide();
      moved = false;
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true;
      from = last = e.clientX;
      left = el.scrollLeft;
      time = e.timeStamp;
      speed = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - from;
      if (!moved && Math.abs(dx) < 5) return;
      if (!moved) {
        moved = true;
        el.classList.add('drag');
      }
      const dt = Math.max(1, e.timeStamp - time);
      speed = 0.7 * speed + 0.3 * ((last - e.clientX) / dt);
      last = e.clientX;
      time = e.timeStamp;
      el.scrollLeft = left - dx;
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      el.classList.remove('drag');
      if (!moved || e.timeStamp - time > 80) return;
      let v = speed * 16;
      const run = () => {
        v *= 0.95;
        el.scrollLeft += v;
        if (Math.abs(v) > 0.4) glide = requestAnimationFrame(run);
      };
      glide = requestAnimationFrame(run);
    };
    // Un glissement n'est pas un clic : le lien ou la photo ne s'ouvre pas.
    const onClick = (e: MouseEvent) => {
      if (!moved) return;
      moved = false;
      e.preventDefault();
      e.stopPropagation();
    };
    el.addEventListener('scroll', ask, { passive: true });
    el.addEventListener('wheel', stopGlide, { passive: true });
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    el.addEventListener('click', onClick, true);
    const size = new ResizeObserver(ask);
    size.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      stopGlide();
      size.disconnect();
      el.removeEventListener('scroll', ask);
      el.removeEventListener('wheel', stopGlide);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      el.removeEventListener('click', onClick, true);
    };
  }, [track, count]);

  const go = useCallback((dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const first = el.firstElementChild as HTMLElement | null;
    const pad = first?.offsetLeft ?? 0;
    const stops = [...el.children].map((c) => (c as HTMLElement).offsetLeft - pad);
    const x = el.scrollLeft;
    const to = dir > 0 ? stops.find((s) => s > x + 8) ?? el.scrollWidth : [...stops].reverse().find((s) => s < x - 8) ?? 0;
    el.scrollTo({ left: to, behavior: 'smooth' });
  }, [track]);

  return { index, edge, go };
}
