import { useEffect, useRef, useSyncExternalStore } from 'react';
import { Link } from 'react-router';
import { useLocale } from '../../i18n/context';
import { Arrow } from '../home/Photo';
import { Lecture } from '../lieux/Film';
import { Pic } from '../lieux/Pic';
import { SECTIONS, media, projet, type Media, type VarianteProps } from './projets';

const useMedia = (query: string) => useSyncExternalStore(
  (cb) => {
    const q = window.matchMedia(query);
    q.addEventListener('change', cb);
    return () => q.removeEventListener('change', cb);
  },
  () => window.matchMedia(query).matches,
  () => false,
);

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
  if (still) return <Pic name={m.name} sizes={sizes} alt="" loading="lazy" />;
  return <video ref={ref} src={m.video} poster={`/images/lieux/${m.name}-${m.w}.webp`} width={m.w} height={m.h} loop muted playsInline preload="none" disablePictureInPicture />;
}

const VIGNETTES = '(max-width:760px) 48vw, (max-width:1100px) 32vw, min(24vw, 460px)';

/**
 * La page « Réalisations » d'après la maquette d'Emma.
 * 1. La grille des projets : une tuile par projet, son nom et son lieu écrits dessus ; au clic on descend à sa section.
 * 2. Une section par projet : en-tête (nom, lieu, crédit, lien vers le lieu) puis ses photos et vidéos en vignettes serrées.
 *    Les vignettes sont recadrées (jamais déformées) ; au clic l'image s'ouvre en grand, entière, et on passe à la suivante.
 */
export function Mur({ ouvrir }: VarianteProps) {
  const { t, p } = useLocale();
  const r = t.realisations;

  const aller = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById(`projet-${id}`);
    if (!el) return;
    const doux = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: doux ? 'smooth' : 'auto', block: 'start' });
    history.replaceState(null, '', `#projet-${id}`);
  };

  return (
    <>
      <nav className="rzg" aria-label={r.kicker}>
        {SECTIONS.map(({ id, une, cadre }, i) => {
          const x = r.projects[id];
          const m = media(une);
          return (
            <a className="rzt" key={id} href={`#projet-${id}`} data-p={id} onClick={aller(id)}>
              <span className="rzf">
                <Pic name={m.name} sizes={i === 0 ? '(max-width:760px) 100vw, 40vw' : '(max-width:760px) 50vw, 24vw'} alt="" loading="eager" style={{ objectPosition: cadre }} />
                <span className="rzn"><b>{x.name}</b><i>{x.where}</i></span>
              </span>
            </a>
          );
        })}
      </nav>

      {SECTIONS.map(({ id, tuiles }) => {
        const x = r.projects[id];
        const pr = projet(id);
        return (
          <section className="rzs" id={`projet-${id}`} key={id} aria-labelledby={`titre-${id}`}>
            <header className="rzh">
              <div>
                <h2 className="t" id={`titre-${id}`}>{x.name}</h2>
                <p className="ou">{x.where}</p>
                {x.credit && <p className="cr">{x.credit}</p>}
                {x.text && <p className="pr">{x.text}</p>}
              </div>
              <Link className="pill" to={p(pr.lien)}>{r.venue}<Arrow /></Link>
            </header>
            <ul className="rzq">
              {tuiles.map((tu, k) => {
                const m = media(tu);
                const label = [x.name, m.film || m.video ? r.film : `${r.image} ${k + 1}`].join(', ');
                return (
                  <li key={tu.k}>
                    <button type="button" className="rzv" aria-label={label} onClick={() => ouvrir(tu)}>
                      {m.video ? <Boucle m={m} sizes={VIGNETTES} /> : <Pic name={m.name} sizes={VIGNETTES} alt="" loading="lazy" />}
                      {(m.film || m.video) && <Lecture />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </>
  );
}
