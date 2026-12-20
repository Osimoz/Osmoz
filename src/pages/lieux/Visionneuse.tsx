import { useEffect, useRef, useState } from 'react';
import { useLocale } from '../../i18n/context';
import { Arrow } from '../home/Photo';
import type { LieuPhoto } from './photos';
import { Pic } from './Pic';

export interface Vue { name: LieuPhoto; label: string; alt: string }

/**
 * Photos en grand : flèches, clavier, ou doigt. Un plan (zoom) s'agrandit
 * encore d'un appui et se parcourt librement.
 */
export function Visionneuse({ vues, start, zoom = false, onClose }: { vues: readonly Vue[]; start: number; zoom?: boolean; onClose: () => void }) {
  const { t } = useLocale();
  const g = t.shared.gallery;
  const box = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [i, setI] = useState(start);
  const [big, setBig] = useState(false);
  const n = vues.length;
  const go = (d: number) => setI((v) => (v + d + n) % n);

  useEffect(() => {
    const el = box.current;
    const { body } = document;
    const overflow = body.style.overflow;
    el?.showModal();
    body.style.overflow = 'hidden';
    return () => {
      body.style.overflow = overflow;
      el?.close();
    };
  }, []);

  const vue = vues[i];
  return (
    <dialog
      ref={box}
      className="vis"
      aria-label={vue.alt}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => {
        if (n > 1 && e.key === 'ArrowLeft') go(-1);
        if (n > 1 && e.key === 'ArrowRight') go(1);
      }}
    >
      <div
        className={`scn${zoom ? ' zm' : ''}${big ? ' big' : ''}`}
        onClick={(e) => e.target === e.currentTarget && onClose()}
        onTouchStart={(e) => {
          touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
        }}
        onTouchEnd={(e) => {
          const a = touch.current;
          touch.current = null;
          if (!a || n < 2 || zoom || (window.visualViewport?.scale ?? 1) > 1.05) return;
          const x = e.changedTouches[0].clientX - a.x;
          const y = e.changedTouches[0].clientY - a.y;
          if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.3) go(x < 0 ? 1 : -1);
        }}
      >
        <Pic key={vue.name} name={vue.name} sizes={big ? '250vw' : '100vw'} alt={vue.alt} onClick={(e) => {
          if (!zoom) return;
          // Le point touché reste au centre de l'écran une fois le plan agrandi.
          const img = e.currentTarget;
          const r = img.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width;
          const y = (e.clientY - r.top) / r.height;
          setBig((v) => !v);
          requestAnimationFrame(() => {
            const s = img.parentElement;
            s?.scrollTo(x * img.offsetWidth - s.clientWidth / 2, y * img.offsetHeight - s.clientHeight / 2);
          });
        }} />
      </div>
      <p className="leg"><span>{vue.label}</span>{n > 1 && <span>{i + 1} / {n}</span>}</p>
      {n > 1 && (
        <>
          <button type="button" className="fl g" aria-label={g.previous} onClick={() => go(-1)}><Arrow /></button>
          <button type="button" className="fl d" aria-label={g.next} onClick={() => go(1)}><Arrow /></button>
        </>
      )}
      <button type="button" className="x" aria-label={g.close} onClick={onClose}>
        <svg viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M1 1l12 12M13 1 1 13" /></svg>
      </button>
    </dialog>
  );
}
