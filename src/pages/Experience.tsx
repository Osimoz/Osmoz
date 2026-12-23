import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { useLocale } from '../i18n/context';
import { HomeNewsletterPopup } from './home/HomeNewsletter';
import { Arrow, Photo } from './home/Photo';
import './home/home.css';
import './lieux/lieux.css';
import './experience.css';
import { BookButton } from './lieux/BookButton';
import type { LieuPhoto } from './lieux/photos';
import { Pic } from './lieux/Pic';
import { usePage } from './lieux/usePage';

const FLOU = 'https://www.flou-contact.com/traiteur';
const DOLANOR = 'https://dolanor.fr/#about';

// Même ordre que t.experience.flou.formats, .moments et .workshops.
const FORMATS: readonly LieuPhoto[] = ['xp-flou-2', 'xp-flou-4', 'xp-flou-3'];
const MOMENTS: readonly LieuPhoto[] = ['xp-petit-dej', 'xp-dejeuner', 'xp-pause', 'xp-diner'];
const WORKSHOPS: readonly { photos: readonly LieuPhoto[]; url?: string }[] = [
  { photos: ['xp-dolanor-1', 'xp-dolanor-2'], url: DOLANOR },
  { photos: ['xp-flou-5'] },
];

// Le bouton fixe ne recouvre jamais un texte ou un lien de la page.
const GUARD = '.ho.exp :is(h1,h2,h3,p,li,.pill,.vol>button), .ho-pied :is(a,p)';

/**
 * La phrase qui se compose au défilement : la scène reste à l'écran, chaque
 * ligne arrive de son côté et s'éclaire à son tour. Le défilement n'est que lu.
 */
function usePhrase(ref: React.RefObject<HTMLElement>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const lines = [...el.querySelectorAll<HTMLElement>('.ln')];
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const phone = window.matchMedia('(max-width:760px)');
    let raf = 0;
    const paint = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const H = window.innerHeight;
      if (r.bottom < -H || r.top > 2 * H) return;
      // 0 : la scène arrive en bas de l'écran ; 1 : elle a fini de défiler.
      const q = Math.max(0, Math.min(1, (H * 0.75 - r.top) / (r.height - H * 0.55)));
      lines.forEach((ln, i) => {
        const a = Math.max(0, Math.min(1, (q - i * 0.2) / 0.36));
        const e = 1 - (1 - a) ** 3;
        ln.style.opacity = (0.14 + 0.86 * e).toFixed(3);
        ln.style.transform = `translate3d(${((1 - e) * Number(ln.dataset.de) * (phone.matches ? 1.5 : 1)).toFixed(3)}vw,0,0)`;
      });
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
  }, [ref]);
}

export default function Experience() {
  const { lang, t, p } = useLocale();
  const e = t.experience;
  const h = t.home;
  const page = useRef<HTMLDivElement>(null);
  const phrase = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(-1);
  usePage(page, lang);
  usePhrase(phrase);

  const Accordion = ({ i, num, title, sub, children }: { i: number; num: string; title: string; sub?: string; children: React.ReactNode }) => (
    <li className={`vol${open === i ? ' on' : ''}`}>
      <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
        <span className="n">{num}</span>
        <span className="ti"><span className="t">{title}</span>{sub && <span className="so">{sub}</span>}</span>
        <span className="pm" aria-hidden="true" />
      </button>
      <div className="pan"><div><div className="in">{children}</div></div></div>
    </li>
  );

  return (
    <>
      <SEO route="experience" />
      <div className="ho exp" ref={page}>
        {/* ── Ouverture : les deux fondatrices de flou. en cuisine ── */}
        <section className="ouv dsec">
          <Pic name="xp-flou-1" sizes="max(100vw, 67vh)" alt={e.hero.heroAlt} loading="eager" fetchPriority="high" />
          <div className="tt">
            <p className="k">{e.hero.kicker}</p>
            <h1 className="t">{e.hero.titleLine1}<br />{e.hero.titleEm} {e.hero.titleLine3}</h1>
            <p className="ou">{e.hero.text}</p>
            <div className="liens">
              <a className="pill w" href="#flou">{e.hero.ctaDiscover}<Arrow /></a>
              <Link className="pill w" to={p('/reservation')}>{e.hero.ctaRequest}<Arrow /></Link>
            </div>
          </div>
        </section>

        {/* ── Notre approche ── */}
        <section className="xin">
          <p className="k">{e.intro.kicker}</p>
          <div>
            <h2 className="t rv">{e.intro.titleBefore}{e.intro.titleEm}</h2>
            <p className="txt2">{e.intro.body}</p>
          </div>
        </section>

        {/* ── La cuisine : flou. ── */}
        <section className="xfl" id="flou">
          <p className="k">{e.flou.kicker}</p>
          <h2 className="t rv">{e.flou.title}</h2>
          <p className="gd">{e.flou.text}</p>
          <a className="pill" href={FLOU} target="_blank" rel="noopener noreferrer">{e.flou.link}<Arrow /></a>
        </section>

        {/* ── La phrase, composée au défilement ── */}
        <section className="phr dsec" ref={phrase}>
          <h2 className="t">
            <span className="ln" data-de="-14">{e.immersive.titleBefore.trim()}</span>{' '}
            <span className="ln" data-de="14">{e.immersive.titleEm.trim()}</span>{' '}
            <span className="ln" data-de="-14">{e.immersive.titleAfter.trim()}</span>
          </h2>
        </section>

        {/* ── Les trois formats de flou. ── */}
        <section className="xfo">
          <ul>
            {e.flou.formats.map((f, i) => (
              <li key={f.title} className="rv">
                <Pic name={FORMATS[i]} sizes="(max-width:760px) 90vw, 30vw" alt={f.alt} loading="lazy" />
                <h3 className="t">{f.title}</h3>
                <p className="txt2">{f.text}</p>
              </li>
            ))}
          </ul>
          <Link className="pill" to={p('/contact')}>{e.flou.quote}<Arrow /></Link>
        </section>

        {/* ── La cheffe Fleur : un encart ── */}
        <section className="xfe">
          <div className="carte">
            <Pic name="xp-fleur" sizes="(max-width:760px) 90vw, 300px" alt={`Fleur – ${e.fleur.kicker}`} loading="lazy" />
            <div>
              <p className="k">{e.fleur.kicker}</p>
              <h2 className="t">{e.fleur.titleLine1} {e.fleur.titleEm}</h2>
              <p>{e.fleur.p1}</p>
              <p>{e.fleur.p2}</p>
              <p>{e.fleur.p3Before}{e.fleur.p3Em1}{e.fleur.p3Mid1}{e.fleur.p3Em2}{e.fleur.p3Mid2}{e.fleur.p3Em3}{e.fleur.p3After}</p>
            </div>
          </div>
        </section>

        {/* ── La journée ── */}
        <section className="xmo">
          <div className="hd3">
            <p className="k">{e.momentsSection.kicker}</p>
            <h2 className="t rv">{e.momentsSection.title}</h2>
          </div>
          <ul>
            {e.moments.map((m, i) => (
              <li key={m.temps}>
                <Pic name={MOMENTS[i]} sizes="(max-width:760px) 70vw, 22vw" alt={m.alt} loading="lazy" />
                <h3 className="t">{m.temps}</h3>
                <p className="tgs">{m.tags.join(' · ')}</p>
                <p className="txt2">{m.desc}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Team buildings ── */}
        <section className="xac">
          <div className="hd3">
            <p className="k">{e.activitiesSection.kicker}</p>
            <h2 className="t rv">{e.activitiesSection.title}</h2>
            <p className="txt2">{e.activitiesSection.text}</p>
          </div>
          <ul>
            {e.activities.map((c, i) => (
              <Accordion key={c.num} i={i} num={c.num} title={c.titre} sub={c.soustitre}>
                <p className="txt2">{c.intro}</p>
                <ul className="its">
                  {c.items.map((x) => (
                    <li key={x.nom}><h4>{x.nom}</h4><span className="du">{x.duree}</span><p>{x.desc}</p></li>
                  ))}
                </ul>
              </Accordion>
            ))}
            {e.workshops.map((c, i) => (
              <Accordion key={c.num} i={e.activities.length + i} num={c.num} title={c.titre}>
                <div className="atl">
                  <div>
                    <p className="txt2">{c.intro}</p>
                    {WORKSHOPS[i].url && c.link && <a className="pill" href={WORKSHOPS[i].url} target="_blank" rel="noopener noreferrer">{c.link}<Arrow /></a>}
                  </div>
                  <div className={`phs n${WORKSHOPS[i].photos.length}`}>
                    {WORKSHOPS[i].photos.map((name, k) => <Pic key={name} name={name} sizes="(max-width:760px) 44vw, 22vw" alt={c.alts[k]} loading="lazy" />)}
                  </div>
                </div>
              </Accordion>
            ))}
          </ul>
        </section>

        {/* ── Notre promesse ── */}
        <section className="xpr dsec">
          <p className="k">{e.promise.kicker}</p>
          <h2 className="t rv">{e.promise.titleBefore}{e.promise.titleEm}</h2>
          <ul>
            {e.reassurances.map((r, i) => (
              <li key={r.titre}><span className="n">0{i + 1}</span><h3 className="t">{r.titre}</h3><p>{r.desc}</p></li>
            ))}
          </ul>
        </section>

        {/* ── Prêt à sortir du bureau ? (la fin de l'accueil) ── */}
        <section className="fn dsec">
          <p className="k">{h.finalCta.kicker}</p>
          <h2 className="t rv">{h.finalCta.title}</h2>
          <Link className="pill w" to={p('/reservation')}>{h.finalCta.cta}<Arrow /></Link>
          <div className="fr">
            <Photo name="jardin-penthouse" sizes="(max-width:760px) max(100vw, 117vh), max(100vw, 155vh)" loading="lazy" alt={h.photos.garden} />
          </div>
        </section>
        <div className="tband" />

        <BookButton to="/reservation" guard={GUARD} always />
        <HomeNewsletterPopup />
      </div>
    </>
  );
}
