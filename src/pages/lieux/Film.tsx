import { useEffect, useRef } from 'react';
import { useLocale } from '../../i18n/context';

export interface FilmData { src: string; poster: string; title: string; credit: string; link?: { label: string; url: string } }

/** Le symbole « lecture » posé sur un visuel qui ouvre un film. */
export const Lecture = () => (
  <span className="lect" aria-hidden="true"><svg viewBox="0 0 12 14" fill="currentColor"><path d="M1 0.6v12.8L11.4 7z" /></svg></span>
);

/**
 * Un film dans une fenêtre par-dessus la page. Rien n'est chargé avant
 * l'ouverture ; la lecture démarre alors, sans le son, et s'arrête à la fermeture.
 */
export function Film({ film, onClose }: { film: FilmData; onClose: () => void }) {
  const { t } = useLocale();
  const box = useRef<HTMLDialogElement>(null);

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

  return (
    <dialog
      ref={box}
      className="vis film"
      aria-label={film.title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="scn" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <video src={film.src} poster={film.poster} controls autoPlay muted playsInline preload="auto" />
      </div>
      <p className="leg"><span>{film.credit}</span>{film.link && <a href={film.link.url} target="_blank" rel="noopener noreferrer">{film.link.label}</a>}</p>
      <button type="button" className="x" aria-label={t.shared.gallery.close} onClick={onClose}>
        <svg viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M1 1l12 12M13 1 1 13" /></svg>
      </button>
    </dialog>
  );
}
