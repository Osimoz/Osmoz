import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useLocale } from '../../i18n/context';
import { Lecture } from '../lieux/Film';
import { Pic } from '../lieux/Pic';
import { MUR, VISIBLES, largeurs, media, type Media, type ProjetId, type VarianteProps } from './projets';

const useMedia = (query: string) => useSyncExternalStore(
  (cb) => {
    const q = window.matchMedia(query);
    q.addEventListener('change', cb);
    return () => q.removeEventListener('change', cb);
  },
  () => window.matchMedia(query).matches,
  () => false,
);

/** Largeur maximale du mur : au-delà, une photo MCM dépasserait sa taille réelle. */
const MAX = 1880;
/** Vitesse de chaque colonne par rapport à la page (part du défilement). */
const VITESSES = [0.07, -0.06, 0.025];

/** Courte boucle muette : elle ne joue que lorsqu'elle est à l'écran. */
function Boucle({ m, sizes }: { m: Media; sizes: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const still = useMedia('(prefers-reduced-motion: reduce)');
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.2 });
    seen.observe(v);
    return () => seen.disconnect();
  }, [still]);
  if (still) return <Pic name={m.name} sizes={sizes} alt="" loading="lazy" style={{ aspectRatio: `${m.w}/${m.h}` }} />;
  return <video ref={ref} src={m.video} poster={`/images/lieux/${m.name}-${m.w}.webp`} width={m.w} height={m.h} style={{ aspectRatio: `${m.w}/${m.h}` }} loop muted playsInline preload="none" disablePictureInPicture />;
}

/**
 * Variante A : le mur d'images. Des colonnes collées, dont les largeurs sont calculées pour que
 * chaque bande soit un rectangle parfait sans recadrer aucune image. Les colonnes glissent à des
 * vitesses légèrement différentes au milieu de chaque bande et se réalignent à ses deux bouts :
 * les gouttières ne bougent jamais à l'écran. Le défilement est seulement lu.
 */
export function Mur({ ouvrir }: VarianteProps) {
  const { t } = useLocale();
  const r = t.realisations;
  const etroit = useMedia('(max-width:760px)');
  const bandes = etroit ? MUR.etroit : MUR.large;
  const mur = useRef<HTMLDivElement>(null);
  const [vise, setVise] = useState<ProjetId | null>(null);

  useEffect(() => {
    const root = mur.current;
    if (!root) return;
    // Apparition douce de chaque image à son entrée à l'écran.
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('on');
      seen.unobserve(e.target);
    }), { threshold: 0.06 });
    root.querySelectorAll('.rzt').forEach((el) => seen.observe(el));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => seen.disconnect();
    const rows = [...root.querySelectorAll<HTMLElement>('.rzb')].map((el) => ({ el, cols: [...el.children] as HTMLElement[] })).filter((x) => x.cols.length > 1);
    let raf = 0;
    const paint = () => {
      raf = 0;
      const H = window.innerHeight;
      for (const { el, cols } of rows) {
        const box = el.getBoundingClientRect();
        if (box.bottom < -H || box.top > 2 * H) continue;
        // Nul tant qu'un bout de la bande est à l'écran : le décalage n'est jamais visible aux jonctions.
        const d = Math.min(Math.max(0, -box.top), Math.max(0, box.bottom - H));
        for (const c of cols) c.style.transform = `translate3d(0,${(d * Number(c.dataset.v)).toFixed(1)}px,0)`;
      }
    };
    const ask = () => {
      raf ||= requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
    };
  }, [etroit]);

  const premier = (id: ProjetId) => {
    for (const b of bandes) for (const c of b) for (const tu of c) if (tu.p === id && !media(tu).film) return tu;
    return { p: id, k: 0 };
  };

  return (
    <>
      {/* Les projets : nom, lieu, crédit. Le survol met en avant leurs images, le clic les ouvre. */}
      <ul className="rzi">
        {VISIBLES.map(({ id }) => {
          const x = r.projects[id];
          return (
            <li key={id}>
              <button
                type="button"
                onMouseEnter={() => setVise(id)}
                onMouseLeave={() => setVise(null)}
                onFocus={() => setVise(id)}
                onBlur={() => setVise(null)}
                onClick={() => ouvrir(premier(id))}
              >
                {x.name && <b className="t">{x.name}</b>}
                <span>{x.where}</span>
                {x.credit && <i>{x.credit}</i>}
              </button>
              {x.text && <p>{x.text}</p>}
            </li>
          );
        })}
      </ul>

      <div className="rzm" ref={mur} data-vise={vise ?? undefined} key={etroit ? 'e' : 'l'}>
        {bandes.map((bande, bi) => {
          const vus = new Set<ProjetId>();
          const ws = largeurs(bande);
          return (
            <div className="rzb" key={bi}>
              {bande.map((col, ci) => {
                const { a, b } = ws[ci];
                const sizes = `(max-width:760px) ${Math.ceil(a * 100)}vw, min(${Math.ceil(a * 100)}vw, ${Math.ceil(a * MAX)}px)`;
                return (
                  <div className="rzc" key={ci} data-v={VITESSES[(ci + bi) % 3]} style={{ width: `calc(${(a * 100).toFixed(4)}% + ${b.toFixed(4)} * var(--g))` }}>
                    {col.map((tu, ti) => {
                      const m = media(tu);
                      const x = r.projects[tu.p];
                      // Sans survol (téléphone), le nom s'affiche sur la première image du projet dans la bande.
                      const tete = ti === 0 && !vus.has(tu.p);
                      if (ti === 0) vus.add(tu.p);
                      const label = [x.name, x.where, m.film ? r.film : `${r.image} ${tu.k + 1}`].filter(Boolean).join(', ');
                      return (
                        <button type="button" className="rzt" key={`${tu.p}${tu.k}`} data-p={tu.p} aria-label={label} onClick={() => ouvrir(tu)}>
                          <span className="rzf">
                            {m.video ? <Boucle m={m} sizes={sizes} /> : <Pic name={m.name} sizes={sizes} alt="" loading={bi === 0 && ti === 0 ? 'eager' : 'lazy'} style={{ aspectRatio: `${m.w}/${m.h}` }} />}
                            {m.film && <Lecture />}
                            <span className={`rzn${tete ? ' vu' : ''}`}>{x.name && <b>{x.name}</b>}<i>{x.where}</i></span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </>
  );
}
